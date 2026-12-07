import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import test from 'node:test';
import {
  CALENDARS,
  alarmTriggersForEvent,
  buildSuperVolatilityEvents,
  eventDisplayDateTime,
  readEvents,
  readFixedEvents,
  renderEvent
} from '../scripts/risk-calendar/generate-risk-calendar.mjs';
import {
  buildDigest,
  normalizeBarkUrl,
  parseArgs,
  runDigest
} from '../scripts/risk-calendar/send-risk-digest.mjs';

const ROOT_DIR = process.cwd();
const GLOBAL_ICS_PATH = path.join(ROOT_DIR, 'public/calendar/GLOBAL_KEY.ics');
const CRITICAL_ICS_PATH = path.join(ROOT_DIR, 'public/calendar/CRITICAL_ONLY.ics');
const DIGEST_SCRIPT_PATH = path.join(ROOT_DIR, 'scripts/risk-calendar/send-risk-digest.mjs');

function parseVevents(icsContent) {
  return icsContent
    .split('BEGIN:VEVENT')
    .slice(1)
    .map((chunk) => `BEGIN:VEVENT${chunk.split('END:VEVENT')[0]}END:VEVENT`);
}

function getField(block, prefix) {
  const line = block.split(/\r?\n/).find((item) => item.startsWith(prefix));
  return line ? line.slice(prefix.length) : '';
}

test('P0-1：保留真实北京时间且 2026-12-10 FOMC 输出双节点 VALARM（-PT12H 与 -PT30M）', () => {
  const ics = fs.readFileSync(GLOBAL_ICS_PATH, 'utf8');
  const blocks = parseVevents(ics);

  const fomcDec10 = blocks.find(
    (block) =>
      block.includes('DTSTART;TZID=Asia/Shanghai:20261210T030000') &&
      block.includes('FOMC 利率决议：12月会议声明与发布会')
  );
  assert.ok(fomcDec10, 'GLOBAL_KEY.ics 应包含北京时间 2026-12-10 03:00 的 FOMC 事件');
  assert.ok(fomcDec10.includes('DTEND;TZID=Asia/Shanghai:20261210T040000'));
  assert.ok(fomcDec10.includes('LAST-MODIFIED:'));

  const alarms = fomcDec10.split('BEGIN:VALARM').slice(1).map((part) => part.split('END:VALARM')[0]);
  assert.equal(alarms.length, 2, 'critical 级别 FOMC 必须包含 2 个 VALARM');
  assert.ok(alarms[0].includes('TRIGGER;RELATED=START:-PT12H'));
  assert.ok(alarms[0].includes('会前决策预警'));
  assert.ok(alarms[1].includes('TRIGGER;RELATED=START:-PT30M'));
  assert.ok(alarms[1].includes('临门提醒'));

  const wronglyOverridden = blocks.filter(
    (block) =>
      /(FOMC 利率决议|FOMC 会议纪要|非农就业|CPI 发布|PPI 发布|PCE 发布|月度期权到期日)/.test(block) &&
      /DTSTART;TZID=Asia\/Shanghai:\d{8}T080000/.test(block)
  );
  assert.equal(wronglyOverridden.length, 0, '宏观与衍生品事件不应被强行覆写为 08:00');

  const allDayEvent = {
    start: '2027-05-01',
    end: '2027-05-01',
    allDay: true
  };
  assert.equal(eventDisplayDateTime(allDayEvent, '08:00'), '2027-05-01T08:00:00+08:00');
  assert.equal(eventDisplayDateTime(allDayEvent, '09:00'), '2027-05-01T09:00:00+08:00');

  assert.deepEqual(alarmTriggersForEvent({ level: 'critical', category: 'Macro / CPI' }), ['-PT12H', '-PT30M']);
  assert.deepEqual(alarmTriggersForEvent({ level: 'high', category: 'Macro / PPI' }), ['-PT30M']);
  assert.deepEqual(
    alarmTriggersForEvent({ level: 'high', category: 'Derivatives / CFFEX Position Watch' }),
    ['PT0S']
  );
});

test('P0-2：自动按文件名扫描加载多年度 fixed-events-*.json 且完整覆盖 2027 核心事件', () => {
  const fixed2027Raw = JSON.parse(fs.readFileSync(path.join(ROOT_DIR, 'data/fixed-events-2027.json'), 'utf8'));
  assert.equal(fixed2027Raw.year, 2027);
  assert.ok(Array.isArray(fixed2027Raw.events) && fixed2027Raw.events.length >= 120);

  const countByKind = new Map();
  for (const item of fixed2027Raw.events) {
    countByKind.set(item.kind, (countByKind.get(item.kind) || 0) + 1);
  }
  assert.equal(countByKind.get('us-fomc'), 8, '2027 应包含 8 次 FOMC 会议');
  assert.ok((countByKind.get('us-fomc-minutes') || 0) >= 7, '2027 应包含 FOMC 纪要');
  assert.equal(countByKind.get('us-nfp'), 12, '2027 应包含 12 次非农');
  assert.equal(countByKind.get('us-cpi'), 12, '2027 应包含 12 次 CPI');
  assert.equal(countByKind.get('us-ppi'), 12, '2027 应包含 12 次 PPI');
  assert.equal(countByKind.get('us-pce'), 12, '2027 应包含 12 次 PCE');
  assert.equal(countByKind.get('us-opex'), 12, '2027 应包含 12 次美股月度 OPEX');
  assert.equal(countByKind.get('us-vix'), 12, '2027 应包含 12 次 VIX 到期');
  assert.equal(countByKind.get('cn-cffex'), 12, '2027 应包含 12 次中金所月度交割');
  assert.equal(countByKind.get('hk-index-expiry'), 12, '2027 应包含 12 次港股期指到期');
  assert.equal(countByKind.get('cn-earnings'), 3, '2027 应包含 3 次 A股定期报告披露窗口');

  const quadWitchingCount = fixed2027Raw.events.filter(
    (item) => item.kind === 'us-opex' && String(item.label).includes('四巫日')
  ).length;
  assert.equal(quadWitchingCount, 4, '2027 3/6/9/12 月 OPEX 应标明四巫日');

  const allFixed = readFixedEvents();
  const years = new Set(allFixed.map((event) => event.start.slice(0, 4)));
  assert.ok(years.has('2026'));
  assert.ok(years.has('2027'));

  // 验证任意未来年份文件可零改代码自动发现
  const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'fc-multi-year-'));
  try {
    fs.writeFileSync(
      path.join(tempDir, 'fixed-events-2028.json'),
      JSON.stringify({
        year: 2028,
        events: [
          {
            kind: 'us-fomc',
            label: '1月会议声明与发布会',
            date: '2028-01-27',
            startTime: '03:00',
            endTime: '04:00',
            timeStatus: 'confirmed'
          }
        ]
      })
    );
    const loaded2028 = readFixedEvents(tempDir);
    assert.equal(loaded2028.length, 1);
    assert.equal(loaded2028[0].start, '2028-01-27T03:00:00+08:00');
  } finally {
    fs.rmSync(tempDir, { recursive: true, force: true });
  }
});

test('P1-1：超级波动日共振聚合命中 2026-12-10（FOMC + CPI）且提醒严格落在爆发之前', () => {
  const events = readEvents();
  const dec10Resonance = events.find((event) => event.isSuperVolatility && event.resonanceDate === '2026-12-10');
  assert.ok(dec10Resonance, '应为 2026-12-10 生成超级波动日共振预警');
  assert.equal(dec10Resonance.level, 'critical');
  assert.match(dec10Resonance.title, /^🚨 \[共振预警\] 超级波动日：/);
  assert.ok(dec10Resonance.title.includes('FOMC 利率决议'));
  assert.ok(dec10Resonance.title.includes('CPI 发布'));
  assert.equal(dec10Resonance.start, '2026-12-09T20:00:00+08:00', '凌晨首事件应提前至前一日 20:00 美股盘前决策窗');

  const firstEventMs = Date.parse('2026-12-10T03:00:00+08:00');
  const alertStartMs = Date.parse(dec10Resonance.start);
  assert.ok(alertStartMs < firstEventMs, '共振预警时间必须严格早于首个红级事件');

  const rendered = renderEvent(dec10Resonance);
  assert.ok(rendered.includes('DTSTART;TZID=Asia/Shanghai:20261209T200000'));
  assert.ok(rendered.includes('SUMMARY:🚨 [共振预警] 超级波动日：FOMC 利率决议 + CPI 发布'));
  assert.ok(rendered.includes('TRIGGER;RELATED=START:-PT12H'));
  assert.ok(rendered.includes('TRIGGER;RELATED=START:-PT30M'));

  // 晚间共振（无凌晨事件）应安排在当日 09:00-09:30，且早于 20:30 数据发布
  const daytimeSuper = buildSuperVolatilityEvents([
    {
      market: 'US',
      level: 'critical',
      category: 'Macro / CPI',
      title: 'CPI 发布：测试通胀',
      start: '2027-08-15T20:30:00+08:00',
      end: '2027-08-15T21:00:00+08:00',
      assets: ['SPY']
    },
    {
      market: 'US',
      level: 'critical',
      category: 'Macro / PCE',
      title: 'PCE 发布：测试物价',
      start: '2027-08-15T21:30:00+08:00',
      end: '2027-08-15T22:00:00+08:00',
      assets: ['QQQ']
    }
  ]);
  assert.equal(daytimeSuper.length, 1);
  assert.equal(daytimeSuper[0].start, '2027-08-15T09:00:00+08:00');
  assert.ok(Date.parse(daytimeSuper[0].start) < Date.parse('2027-08-15T20:30:00+08:00'));
});

test('P1-2：双 ICS 文件产出正确且 CRITICAL_ONLY.ics 严格只保留红级事件与共振预警', () => {
  assert.ok(CALENDARS.some((c) => c.file === 'GLOBAL_KEY.ics'));
  assert.ok(CALENDARS.some((c) => c.file === 'CRITICAL_ONLY.ics'));
  assert.ok(fs.existsSync(GLOBAL_ICS_PATH), 'GLOBAL_KEY.ics 必须存在');
  assert.ok(fs.existsSync(CRITICAL_ICS_PATH), 'CRITICAL_ONLY.ics 必须存在');

  const globalIcs = fs.readFileSync(GLOBAL_ICS_PATH, 'utf8');
  const criticalIcs = fs.readFileSync(CRITICAL_ICS_PATH, 'utf8');

  assert.ok(globalIcs.includes('X-WR-TIMEZONE:Asia/Shanghai'));
  assert.ok(criticalIcs.includes('X-WR-CALNAME:阿文极简红级风险日历'));

  const globalBlocks = parseVevents(globalIcs);
  const criticalBlocks = parseVevents(criticalIcs);

  assert.ok(globalBlocks.length > criticalBlocks.length, '全量日历事件数应大于红级精选日历');
  assert.ok(criticalBlocks.length >= 60, '2026+2027 红级精选事件应包含全部 FOMC/NFP/CPI/PCE 及共振预警');

  for (const block of criticalBlocks) {
    assert.equal(
      getField(block, 'X-RISK-LEVEL:'),
      '极高',
      `CRITICAL_ONLY.ics 中不应混入非红级事件：${getField(block, 'SUMMARY:')}`
    );
  }

  assert.ok(
    criticalBlocks.some((block) => block.includes('DTSTART;TZID=Asia/Shanghai:20261210T030000') && block.includes('FOMC')),
    'CRITICAL_ONLY.ics 应包含 2026-12-10 03:00 FOMC'
  );
  assert.ok(
    criticalBlocks.some((block) => block.includes('🚨 [共振预警] 超级波动日：FOMC 利率决议 + CPI 发布')),
    'CRITICAL_ONLY.ics 应包含 2026-12-10 超级波动日共振预警'
  );
  assert.ok(
    criticalBlocks.some((block) => /DTSTART;TZID=Asia\/Shanghai:2027/.test(block)),
    'CRITICAL_ONLY.ics 应覆盖 2027 年事件'
  );
});

test('P0-3：send-risk-digest.mjs 支持 weekly/daily dry-run、无密钥优雅退出码 0 及本地 mock HTTP 推送', async () => {
  assert.deepEqual(parseArgs(['--mode=weekly', '--date=2026-12-07', '--dry-run']), {
    mode: 'weekly',
    date: '2026-12-07',
    dryRun: true
  });
  assert.equal(normalizeBarkUrl('https://api.day.app/demoKey///'), 'https://api.day.app/demoKey');
  assert.equal(normalizeBarkUrl('https://api.day.app/demoKey'), 'https://api.day.app/demoKey');

  const events = readEvents();
  const weeklyDigest = buildDigest(events, { mode: 'weekly', date: '2026-12-07' });
  assert.equal(weeklyDigest.superVolatilityEvents.length, 1);
  assert.ok(weeklyDigest.criticalEvents.length >= 2);
  assert.ok(weeklyDigest.body.includes('FOMC 利率决议'));
  assert.ok(weeklyDigest.body.includes('CPI 发布'));

  const dailyDec09 = buildDigest(events, { mode: 'daily', date: '2026-12-09' });
  assert.equal(dailyDec09.skipped, false);
  assert.ok(dailyDec09.body.includes('超级波动日'));
  assert.ok(dailyDec09.body.includes('12-10 03:00'));

  const quietDaily = buildDigest(events, { mode: 'daily', date: '2026-12-07' });
  assert.equal(quietDaily.skipped, true, '无红级事件日应跳过推送');
  assert.equal(quietDaily.reason, 'no-critical-events');

  // CLI 优雅降级：未配置任何环境变量且不传 --dry-run 时必须以退出码 0 退出并给出 Secrets 指引
  const cleanEnv = { ...process.env };
  delete cleanEnv.FEISHU_WEBHOOK_URL;
  delete cleanEnv.BARK_URL;
  const gracefulOutput = execFileSync(
    process.execPath,
    [DIGEST_SCRIPT_PATH, '--mode=daily', '--date=2026-12-10'],
    { env: cleanEnv, encoding: 'utf8' }
  );
  assert.match(gracefulOutput, /FEISHU_WEBHOOK_URL/);
  assert.match(gracefulOutput, /BARK_URL/);

  // 本地 Mock HTTP Server 验证飞书 & Bark 真实请求负载与零密钥泄露
  const received = [];
  const server = http.createServer((req, res) => {
    let rawBody = '';
    req.on('data', (chunk) => {
      rawBody += chunk;
    });
    req.on('end', () => {
      received.push({
        method: req.method,
        url: req.url,
        headers: req.headers,
        body: JSON.parse(rawBody || '{}')
      });
      res.writeHead(200, { 'Content-Type': 'application/json' });
      if (req.url?.startsWith('/bark/')) {
        res.end(JSON.stringify({ code: 200, message: 'success' }));
      } else {
        res.end(JSON.stringify({ code: 0, msg: 'ok' }));
      }
    });
  });

  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();
  const mockFeishuSecret = 'mock-feishu-secret-token-999999';
  const mockBarkSecret = 'mock-bark-device-key-888888';
  const logs = [];

  try {
    const result = await runDigest({
      mode: 'daily',
      date: '2026-12-10',
      dryRun: false,
      events,
      env: {
        FEISHU_WEBHOOK_URL: `http://127.0.0.1:${port}/feishu/${mockFeishuSecret}`,
        BARK_URL: `http://127.0.0.1:${port}/bark/${mockBarkSecret}/`
      },
      logger: {
        log: (msg) => logs.push(String(msg)),
        error: (msg) => logs.push(String(msg))
      }
    });

    assert.equal(result.exitCode, 0);
    assert.equal(received.length, 2, '应分别向飞书和 Bark Mock 服务各发 1 次 POST 请求');

    const feishuReq = received.find((r) => r.url.startsWith('/feishu/'));
    assert.ok(feishuReq);
    assert.equal(feishuReq.method, 'POST');
    assert.equal(feishuReq.body.msg_type, 'interactive');
    assert.ok(feishuReq.body.card?.header?.title?.content?.includes('2026-12-10'));

    const barkReq = received.find((r) => r.url.startsWith('/bark/'));
    assert.ok(barkReq);
    assert.equal(barkReq.method, 'POST');
    assert.equal(barkReq.url, `/bark/${mockBarkSecret}`, 'Bark URL 尾斜杠应被规范化去除');
    assert.equal(barkReq.body.group, 'FinancialCalendar');
    assert.ok(barkReq.body.title.includes('2026-12-10'));
    assert.ok(barkReq.body.body.includes('FOMC'));

    const joinedLogs = logs.join('\n');
    assert.ok(!joinedLogs.includes(mockFeishuSecret), '日志严禁泄露飞书 Webhook Token');
    assert.ok(!joinedLogs.includes(mockBarkSecret), '日志严禁泄露 Bark Device Key');
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});

test('安全防线：Public 仓库核心文件与工作流零硬编码 Webhook / Token / 密钥', () => {
  const targets = [
    'package.json',
    'README.md',
    'CHANGELOG.md',
    'public/index.html',
    'data/fixed-events-2027.json',
    'scripts/risk-calendar/generate-risk-calendar.mjs',
    'scripts/risk-calendar/send-risk-digest.mjs',
    '.github/workflows/push-risk-digest.yml',
    '.github/workflows/update-calendar-feed.yml'
  ];

  const secretPatterns = [
    /open\.feishu\.cn\/open-apis\/bot\/v2\/hook\/[0-9a-f-]{16,}/i,
    /api\.day\.app\/[A-Za-z0-9]{16,}/,
    /ghp_[A-Za-z0-9]{20,}/,
    /github_pat_[A-Za-z0-9_]{20,}/,
    /BEGIN (RSA|EC|OPENSSH) PRIVATE KEY/
  ];

  for (const relPath of targets) {
    const content = fs.readFileSync(path.join(ROOT_DIR, relPath), 'utf8');
    for (const pattern of secretPatterns) {
      assert.doesNotMatch(content, pattern, `${relPath} 不得包含硬编码凭据或真实 Webhook`);
    }
  }
});
