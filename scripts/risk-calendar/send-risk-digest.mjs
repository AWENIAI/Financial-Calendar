import { pathToFileURL } from 'node:url';
import * as calendarEngine from './generate-risk-calendar.mjs';

const SUBSCRIBE_PAGE_URL = 'https://aweniai.github.io/Financial-Calendar/';
const BEIJING_OFFSET_MS = 8 * 60 * 60 * 1000;
const HIGH_SUMMARY_LIMIT = 10;
const DEFAULT_HTTP_TIMEOUT_MS = 15_000;
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

const MARKET_TAGS = {
  US: '美股',
  CN: 'A股',
  HK: '港股',
  GLOBAL: '全球'
};

function isValidDateString(value) {
  if (!DATE_PATTERN.test(value)) return false;
  const [y, m, d] = value.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return (
    dt.getUTCFullYear() === y &&
    dt.getUTCMonth() === m - 1 &&
    dt.getUTCDate() === d
  );
}

export function getBeijingDateString(date = new Date()) {
  const dt = date instanceof Date ? date : new Date(date);
  if (Number.isNaN(dt.getTime())) {
    throw new Error(`Invalid date value: ${date}`);
  }
  const shifted = new Date(dt.getTime() + BEIJING_OFFSET_MS);
  const yyyy = shifted.getUTCFullYear();
  const mm = String(shifted.getUTCMonth() + 1).padStart(2, '0');
  const dd = String(shifted.getUTCDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

function addDaysBeijing(dateStr, days) {
  if (!isValidDateString(dateStr)) {
    throw new Error(`Invalid YYYY-MM-DD date: ${dateStr}`);
  }
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + days));
  const yyyy = dt.getUTCFullYear();
  const mm = String(dt.getUTCMonth() + 1).padStart(2, '0');
  const dd = String(dt.getUTCDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

function parseBeijingIsoToMs(isoString) {
  if (!isoString) return Number.NaN;
  const parsed = Date.parse(String(isoString));
  return Number.isNaN(parsed) ? Number.NaN : parsed;
}

function isAllDayEvent(event) {
  const rawStart = String(event?.start ?? '').trim();
  return Boolean(event?.allDay) || DATE_PATTERN.test(rawStart);
}

function formatBeijingShortTime(event) {
  const rawStart = String(event?.start ?? '').trim();
  if (isAllDayEvent(event)) {
    const dateStr = rawStart.slice(0, 10);
    if (isValidDateString(dateStr)) {
      return `${dateStr.slice(5)} 全天`;
    }
  }
  const match = rawStart.match(/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/);
  if (match) {
    return `${match[2]}-${match[3]} ${match[4]}:${match[5]}`;
  }
  if (event?.resonanceDate) {
    return `${event.resonanceDate.slice(5)} 全天`;
  }
  return '时间待定';
}

function marketTag(market) {
  return MARKET_TAGS[market] || market || '全球';
}

function formatEventSummary(event, summaryFn) {
  if (typeof summaryFn === 'function') {
    return summaryFn(event);
  }
  if (typeof calendarEngine.summary === 'function') {
    return calendarEngine.summary(event);
  }
  const emoji = event.isSuperVolatility
    ? '🚨'
    : event.category === 'Earnings / US Megacap'
      ? '📊'
      : event.level === 'critical'
        ? '🔴'
        : '🟠';
  return `${emoji} [${marketTag(event.market)}] ${event.title}`;
}

function eventSortKey(event) {
  const ms = parseBeijingIsoToMs(event?.start);
  if (!Number.isNaN(ms)) return ms;
  if (event?.resonanceDate && isValidDateString(event.resonanceDate)) {
    return Date.parse(`${event.resonanceDate}T00:00:00+08:00`);
  }
  return Number.MAX_SAFE_INTEGER;
}

function sortEventsChronologically(events) {
  return [...events].sort((a, b) => {
    const diff = eventSortKey(a) - eventSortKey(b);
    if (diff !== 0) return diff;
    return String(a?.title ?? '').localeCompare(String(b?.title ?? ''));
  });
}

function eventUniqueKey(event) {
  if (event?.isSuperVolatility) {
    return `super|${event.resonanceDate || String(event.start || '').slice(0, 10)}|${event.title || ''}`;
  }
  return `${event?.market || ''}|${event?.category || ''}|${event?.start || ''}|${event?.title || ''}`;
}

function dedupeList(events) {
  const seen = new Set();
  const result = [];
  for (const event of events) {
    const key = eventUniqueKey(event);
    if (!seen.has(key)) {
      seen.add(key);
      result.push(event);
    }
  }
  return result;
}

export function parseArgs(argv = process.argv.slice(2)) {
  let mode = 'daily';
  let date = '';
  let dryRun = false;

  for (let i = 0; i < argv.length; i += 1) {
    const arg = String(argv[i] ?? '');
    if (arg === '--dry-run') {
      dryRun = true;
    } else if (arg.startsWith('--dry-run=')) {
      const val = arg.slice('--dry-run='.length).trim().toLowerCase();
      dryRun = val === 'true' || val === '1' || val === 'yes';
    } else if (arg.startsWith('--mode=')) {
      mode = arg.slice('--mode='.length).trim().toLowerCase();
    } else if (arg === '--mode') {
      mode = String(argv[i + 1] ?? '').trim().toLowerCase();
      i += 1;
    } else if (arg.startsWith('--date=')) {
      date = arg.slice('--date='.length).trim();
    } else if (arg === '--date') {
      date = String(argv[i + 1] ?? '').trim();
      i += 1;
    }
  }

  if (mode !== 'daily' && mode !== 'weekly') {
    throw new Error(`Unsupported --mode "${mode}". Expected "daily" or "weekly".`);
  }

  const resolvedDate = date || getBeijingDateString();
  if (!isValidDateString(resolvedDate)) {
    throw new Error(`Invalid --date "${resolvedDate}". Expected YYYY-MM-DD.`);
  }

  return {
    mode,
    date: resolvedDate,
    dryRun
  };
}

function formatConstituentList(event, summaryFn) {
  const list = Array.isArray(event?.constituentEvents) ? event.constituentEvents : [];
  if (list.length === 0) return [];
  return list.map((item) => {
    if (typeof item === 'string') return `  - ${item}`;
    const timePart = item?.start ? `${formatBeijingShortTime(item)} ` : '';
    const normalizedItem = { level: 'critical', ...item };
    const titlePart = normalizedItem?.title ? formatEventSummary(normalizedItem, summaryFn) : String(item);
    return `  - ${timePart}${titlePart}`;
  });
}

export function buildDigest(events = [], options = {}) {
  const mode = options.mode || 'daily';
  if (mode !== 'daily' && mode !== 'weekly') {
    throw new Error(`Unsupported digest mode "${mode}". Expected "daily" or "weekly".`);
  }

  const baseDate = options.date || getBeijingDateString();
  if (!isValidDateString(baseDate)) {
    throw new Error(`Invalid digest date "${baseDate}". Expected YYYY-MM-DD.`);
  }

  const summaryFn = options.summaryFn;
  const nextDate = addDaysBeijing(baseDate, 1);
  const weekEndExclusiveDate = addDaysBeijing(baseDate, 7);
  const weekEndInclusiveDate = addDaysBeijing(baseDate, 6);

  const windowStartIso =
    mode === 'weekly'
      ? `${baseDate}T00:00:00+08:00`
      : `${baseDate}T06:00:00+08:00`;
  const windowEndIso =
    mode === 'weekly'
      ? `${weekEndExclusiveDate}T00:00:00+08:00`
      : `${nextDate}T06:00:00+08:00`;

  const windowStartMs = Date.parse(windowStartIso);
  const windowEndMs = Date.parse(windowEndIso);

  const inWindow = (event) => {
    if (isAllDayEvent(event)) {
      const eventDate = String(event?.start ?? '').trim().slice(0, 10);
      if (!isValidDateString(eventDate)) return false;
      if (mode === 'weekly') {
        return eventDate >= baseDate && eventDate < weekEndExclusiveDate;
      }
      return eventDate === baseDate;
    }
    const startMs = parseBeijingIsoToMs(event?.start);
    if (Number.isNaN(startMs)) return false;
    if (mode === 'weekly') {
      return startMs >= windowStartMs && startMs < windowEndMs;
    }
    return startMs > windowStartMs && startMs <= windowEndMs;
  };

  const criticalDatesInWindow = new Set();
  for (const event of events) {
    if (!event || event.isSuperVolatility || event.level !== 'critical') continue;
    if (!inWindow(event)) continue;
    const eventDate = String(event.start || '').trim().slice(0, 10);
    if (isValidDateString(eventDate)) {
      criticalDatesInWindow.add(eventDate);
    }
  }

  const matchedSuper = [];
  const matchedCritical = [];
  const matchedHigh = [];

  for (const event of events) {
    if (!event) continue;

    if (event.isSuperVolatility) {
      const explicitResonanceDate = String(event.resonanceDate || '').trim();
      const rDate = explicitResonanceDate || String(event.start || '').trim().slice(0, 10);
      const constituents = Array.isArray(event.constituentEvents) ? event.constituentEvents : [];
      const hasPendingConstituentInWindow =
        constituents.some(
          (item) =>
            item &&
            typeof item === 'object' &&
            (item.level ?? 'critical') === 'critical' &&
            inWindow(item)
        ) || (isValidDateString(rDate) && criticalDatesInWindow.has(rDate));

      const matchesDailyResonance =
        mode === 'daily' && (inWindow(event) || hasPendingConstituentInWindow);
      const matchesWeeklyResonance =
        mode === 'weekly' &&
        (isValidDateString(explicitResonanceDate)
          ? explicitResonanceDate >= baseDate && explicitResonanceDate < weekEndExclusiveDate
          : inWindow(event));

      if (matchesDailyResonance || matchesWeeklyResonance) {
        matchedSuper.push(event);
      }
      continue;
    }

    if (!inWindow(event)) continue;

    if (event.level === 'critical') {
      matchedCritical.push(event);
    } else if (mode === 'weekly' && event.level === 'high') {
      matchedHigh.push(event);
    }
  }

  const superVolatilityEvents = sortEventsChronologically(dedupeList(matchedSuper));
  const criticalEvents = sortEventsChronologically(dedupeList(matchedCritical));
  const highEvents = sortEventsChronologically(dedupeList(matchedHigh));

  const totalCount =
    superVolatilityEvents.length + criticalEvents.length + highEvents.length;

  if (mode === 'daily' && superVolatilityEvents.length === 0 && criticalEvents.length === 0) {
    return {
      mode,
      date: baseDate,
      windowStart: windowStartIso,
      windowEnd: windowEndIso,
      title: `🔴 红级交易风险预警（${baseDate}）`,
      body: `北京时间 ${baseDate} 06:00 ~ ${nextDate} 06:00 窗口内无红级事件与超级波动日预警。`,
      markdown: `北京时间 ${baseDate} 06:00 ~ ${nextDate} 06:00 窗口内无红级事件与超级波动日预警。`,
      totalCount: 0,
      superVolatilityCount: 0,
      criticalCount: 0,
      highCount: 0,
      superVolatilityEvents: [],
      criticalEvents: [],
      highEvents: [],
      skipped: true,
      reason: 'no-critical-events',
      theme: 'orange',
      url: SUBSCRIBE_PAGE_URL
    };
  }

  const isRedTheme = superVolatilityEvents.length > 0 || criticalEvents.length > 0;
  const title =
    mode === 'weekly'
      ? `📅 本周核弹日程总览（${baseDate} ~ ${weekEndInclusiveDate}）`
      : superVolatilityEvents.length > 0
        ? `🚨 超级波动日 & 红级风险预警（${baseDate}）`
        : `🔴 红级交易风险预警（${baseDate}）`;

  const lines = [];
  if (mode === 'weekly') {
    lines.push(`覆盖周期（北京时间）：${baseDate} ~ ${weekEndInclusiveDate}`);
  } else {
    lines.push(`覆盖窗口（北京时间）：${baseDate} 06:00 ~ ${nextDate} 06:00`);
  }

  if (superVolatilityEvents.length > 0) {
    lines.push('');
    lines.push(`🚨 超级波动日共振预警（${superVolatilityEvents.length} 项）`);
    for (const event of superVolatilityEvents) {
      const rDate = event.resonanceDate || String(event.start || '').slice(0, 10);
      lines.push(`- [${rDate}] ${formatEventSummary(event, summaryFn)}`);
      const constituents = formatConstituentList(event, summaryFn);
      if (constituents.length > 0) {
        lines.push(...constituents);
      }
    }
  }

  if (mode === 'weekly' || criticalEvents.length > 0) {
    lines.push('');
    lines.push(`🔴 红级核心事件（${criticalEvents.length} 项）`);
    if (criticalEvents.length === 0) {
      lines.push('- 本周期暂无红级核心事件。');
    } else {
      for (const event of criticalEvents) {
        const timeStr = formatBeijingShortTime(event);
        lines.push(`- ${timeStr} | ${formatEventSummary(event, summaryFn)}`);
      }
    }
  }

  if (mode === 'weekly') {
    lines.push('');
    const displayHigh = highEvents.slice(0, HIGH_SUMMARY_LIMIT);
    const highHeader =
      highEvents.length > HIGH_SUMMARY_LIMIT
        ? `🟠 橙级重点摘要（精选前 ${HIGH_SUMMARY_LIMIT} 项，共 ${highEvents.length} 项）`
        : `🟠 橙级重点摘要（${highEvents.length} 项）`;
    lines.push(highHeader);
    if (displayHigh.length === 0) {
      lines.push('- 本周期暂无橙级重点事件。');
    } else {
      for (const event of displayHigh) {
        const timeStr = formatBeijingShortTime(event);
        lines.push(`- ${timeStr} | ${formatEventSummary(event, summaryFn)}`);
      }
      if (highEvents.length > HIGH_SUMMARY_LIMIT) {
        lines.push(
          `- ……其余 ${highEvents.length - HIGH_SUMMARY_LIMIT} 项请前往日历订阅页查看完整列表。`
        );
      }
    }
  }

  const body = lines.join('\n');
  const markdownLines = lines.map((line) => {
    if (line.startsWith('🚨 ') || line.startsWith('🔴 ') || line.startsWith('🟠 ')) {
      return `**${line}**`;
    }
    return line;
  });

  return {
    mode,
    date: baseDate,
    windowStart: windowStartIso,
    windowEnd: windowEndIso,
    title,
    body,
    markdown: markdownLines.join('\n'),
    totalCount,
    superVolatilityCount: superVolatilityEvents.length,
    criticalCount: criticalEvents.length,
    highCount: highEvents.length,
    superVolatilityEvents,
    criticalEvents,
    highEvents,
    skipped: false,
    reason: null,
    theme: isRedTheme ? 'red' : 'orange',
    url: SUBSCRIBE_PAGE_URL
  };
}

export function buildFeishuPayload(digest) {
  const url = digest?.url || SUBSCRIBE_PAGE_URL;
  return {
    msg_type: 'interactive',
    card: {
      config: {
        wide_screen_mode: true
      },
      header: {
        template: digest?.theme === 'red' ? 'red' : 'orange',
        title: {
          tag: 'plain_text',
          content: digest?.title || '金融风险日历提醒'
        }
      },
      elements: [
        {
          tag: 'markdown',
          content: digest?.markdown || digest?.body || ''
        },
        {
          tag: 'hr'
        },
        {
          tag: 'markdown',
          content: `📅 [查看阿文金融风险日历完整订阅页](${url})`
        }
      ]
    }
  };
}

export function normalizeBarkUrl(rawUrl) {
  const trimmed = String(rawUrl ?? '').trim();
  if (!trimmed) return '';
  return trimmed.replace(/\/+$/, '');
}

export function buildBarkPayload(digest) {
  return {
    title: digest?.title || '金融风险日历提醒',
    body: digest?.body || '',
    group: 'FinancialCalendar',
    url: digest?.url || SUBSCRIBE_PAGE_URL
  };
}

function resolveTimeoutMs(timeoutMs) {
  if (timeoutMs === undefined || timeoutMs === null) return DEFAULT_HTTP_TIMEOUT_MS;
  const parsed = Number(timeoutMs);
  if (!Number.isFinite(parsed) || parsed <= 0) {
    throw new Error(`Invalid timeoutMs "${timeoutMs}". Expected a positive number.`);
  }
  return parsed;
}

function extractSensitiveTokens(rawUrl) {
  const trimmed = String(rawUrl ?? '').trim();
  if (!trimmed) return [];
  const tokens = [trimmed];
  const normalized = trimmed.replace(/\/+$/, '');
  if (normalized && normalized !== trimmed) {
    tokens.push(normalized);
  }
  try {
    const parsed = new URL(trimmed);
    const segments = parsed.pathname.split('/').filter(Boolean);
    const lastSegment = segments[segments.length - 1];
    if (lastSegment && lastSegment.length >= 6) {
      tokens.push(lastSegment);
    }
    if (parsed.search) {
      tokens.push(parsed.search);
    }
  } catch {
    // Ignore non-URL strings
  }
  return tokens;
}

function sanitizeErrorMessage(message, secretUrls = []) {
  let sanitized = String(message ?? '');
  const tokens = secretUrls
    .flatMap((url) => extractSensitiveTokens(url))
    .filter(Boolean)
    .sort((a, b) => b.length - a.length);

  for (const token of tokens) {
    sanitized = sanitized.split(token).join('[REDACTED]');
  }

  sanitized = sanitized
    .replace(
      /https?:\/\/open\.feishu\.cn\/open-apis\/bot\/v2\/hook\/[^\s'"`]+/gi,
      'https://open.feishu.cn/open-apis/bot/v2/hook/[REDACTED]'
    )
    .replace(/https?:\/\/api\.day\.app\/[^\s'"`]+/gi, 'https://api.day.app/[REDACTED]');

  return sanitized;
}

function isTimeoutError(err) {
  return err?.name === 'TimeoutError' || err?.name === 'AbortError';
}

export async function sendFeishu(webhookUrl, digest, fetchImpl = globalThis.fetch, options = {}) {
  let resolvedFetch = fetchImpl;
  let resolvedOptions = options;
  if (fetchImpl && typeof fetchImpl === 'object' && typeof fetchImpl !== 'function') {
    resolvedOptions = fetchImpl;
    resolvedFetch = resolvedOptions.fetchImpl ?? globalThis.fetch;
  }

  const trimmedUrl = String(webhookUrl ?? '').trim();
  if (!trimmedUrl) {
    throw new Error('Feishu webhook URL is empty.');
  }
  if (typeof resolvedFetch !== 'function') {
    throw new Error('No fetch implementation available for sendFeishu.');
  }

  const timeoutMs = resolveTimeoutMs(resolvedOptions?.timeoutMs);
  const payload = buildFeishuPayload(digest);
  let response;
  try {
    response = await resolvedFetch(trimmedUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(timeoutMs)
    });
  } catch (err) {
    if (isTimeoutError(err)) {
      throw new Error(`Feishu webhook request timed out after ${timeoutMs}ms.`);
    }
    throw new Error(
      `Feishu webhook request failed: ${sanitizeErrorMessage(err?.message || String(err), [trimmedUrl])}`
    );
  }

  if (!response.ok) {
    throw new Error(`Feishu webhook request failed with HTTP ${response.status}.`);
  }

  let data = null;
  try {
    data = await response.json();
  } catch {
    data = null;
  }

  if (data && typeof data === 'object') {
    const code = data.code ?? data.StatusCode;
    if (code !== undefined && code !== 0) {
      const detail = sanitizeErrorMessage(data.msg || data.StatusMessage || 'unknown error', [
        trimmedUrl
      ]);
      throw new Error(`Feishu webhook returned error code ${code}: ${detail}`);
    }
  }

  return {
    channel: 'feishu',
    ok: true,
    status: response.status
  };
}

export async function sendBark(barkUrl, digest, fetchImpl = globalThis.fetch, options = {}) {
  let resolvedFetch = fetchImpl;
  let resolvedOptions = options;
  if (fetchImpl && typeof fetchImpl === 'object' && typeof fetchImpl !== 'function') {
    resolvedOptions = fetchImpl;
    resolvedFetch = resolvedOptions.fetchImpl ?? globalThis.fetch;
  }

  const normalizedUrl = normalizeBarkUrl(barkUrl);
  if (!normalizedUrl) {
    throw new Error('Bark URL is empty.');
  }
  if (typeof resolvedFetch !== 'function') {
    throw new Error('No fetch implementation available for sendBark.');
  }

  const timeoutMs = resolveTimeoutMs(resolvedOptions?.timeoutMs);
  const payload = buildBarkPayload(digest);
  let response;
  try {
    response = await resolvedFetch(normalizedUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json; charset=utf-8'
      },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(timeoutMs)
    });
  } catch (err) {
    if (isTimeoutError(err)) {
      throw new Error(`Bark push request timed out after ${timeoutMs}ms.`);
    }
    throw new Error(
      `Bark push request failed: ${sanitizeErrorMessage(err?.message || String(err), [barkUrl, normalizedUrl])}`
    );
  }

  if (!response.ok) {
    throw new Error(`Bark push request failed with HTTP ${response.status}.`);
  }

  let data = null;
  try {
    data = await response.json();
  } catch {
    data = null;
  }

  if (data && typeof data === 'object' && data.code !== undefined && data.code !== 200) {
    const detail = sanitizeErrorMessage(data.message || 'unknown error', [barkUrl, normalizedUrl]);
    throw new Error(`Bark push returned error code ${data.code}: ${detail}`);
  }

  return {
    channel: 'bark',
    ok: true,
    status: response.status
  };
}

function channelStatusSummary(hasFeishu, hasBark) {
  return `飞书: ${hasFeishu ? '已配置(已脱敏)' : '未配置'} | Bark: ${hasBark ? '已配置(已脱敏)' : '未配置'}`;
}

export async function runDigest(options = {}) {
  const parsed = options.argv ? parseArgs(options.argv) : null;
  const mode = options.mode ?? parsed?.mode ?? 'daily';
  const date = options.date ?? parsed?.date ?? getBeijingDateString();
  const dryRun = options.dryRun ?? parsed?.dryRun ?? false;
  const env = options.env ?? process.env;
  const fetchImpl = options.fetchImpl ?? globalThis.fetch;
  const logger = options.logger ?? console;

  let events = options.events;
  if (!Array.isArray(events)) {
    if (typeof calendarEngine.readEvents !== 'function') {
      throw new Error(
        'calendarEngine.readEvents() is not exported by generate-risk-calendar.mjs. Ensure Wave 2 merge is complete or pass options.events.'
      );
    }
    events = calendarEngine.readEvents();
  }

  const digest = buildDigest(events, {
    mode,
    date,
    summaryFn: options.summaryFn
  });

  const feishuUrl = String(env?.FEISHU_WEBHOOK_URL ?? '').trim();
  const barkUrl = normalizeBarkUrl(env?.BARK_URL);
  const hasFeishu = Boolean(feishuUrl);
  const hasBark = Boolean(barkUrl);

  if (digest.skipped) {
    logger.log(`[risk-digest] ${date} (${mode}) 无红级事件，跳过推送。`);
    return {
      ok: true,
      skipped: true,
      dryRun,
      reason: digest.reason,
      digest,
      deliveries: [],
      exitCode: 0
    };
  }

  if (dryRun) {
    logger.log(`[risk-digest] [DRY-RUN] mode=${mode} date=${date}`);
    logger.log(
      `[risk-digest] 命中事件：共 ${digest.totalCount} 项（超级波动日 ${digest.superVolatilityCount} / 红级 ${digest.criticalCount} / 橙级 ${digest.highCount}）`
    );
    logger.log(`[risk-digest] 渠道状态：${channelStatusSummary(hasFeishu, hasBark)}`);
    logger.log(`[risk-digest] 标题：${digest.title}`);
    logger.log('--- 正文预览 ---');
    logger.log(digest.body);
    logger.log('----------------');
    return {
      ok: true,
      skipped: false,
      dryRun: true,
      reason: null,
      digest,
      deliveries: [],
      exitCode: 0
    };
  }

  if (!hasFeishu && !hasBark) {
    logger.log('[risk-digest] 未检测到任何推送渠道配置，已优雅跳过发送（退出码 0）。');
    logger.log(
      '[risk-digest] 配置指引：请在 GitHub 仓库 Settings -> Secrets and variables -> Actions -> New repository secret 中配置以下任一环境变量：'
    );
    logger.log('  - FEISHU_WEBHOOK_URL（飞书自定义机器人 Webhook URL）');
    logger.log('  - BARK_URL（Bark 推送基础 URL，例如 https://api.day.app/<YOUR_KEY>）');
    return {
      ok: true,
      skipped: true,
      dryRun: false,
      reason: 'no-channels-configured',
      digest,
      deliveries: [],
      exitCode: 0
    };
  }

  logger.log(
    `[risk-digest] 开始发送 mode=${mode} date=${date}（${channelStatusSummary(hasFeishu, hasBark)}）`
  );

  const sendOptions = options.timeoutMs !== undefined ? { timeoutMs: options.timeoutMs } : {};
  const secretUrls = [feishuUrl, env?.BARK_URL, barkUrl];
  const tasks = [];
  if (hasFeishu) {
    tasks.push(
      sendFeishu(feishuUrl, digest, fetchImpl, sendOptions).then(
        (res) => ({ ...res }),
        (err) => ({
          channel: 'feishu',
          ok: false,
          error: sanitizeErrorMessage(err?.message || String(err), secretUrls)
        })
      )
    );
  }
  if (hasBark) {
    tasks.push(
      sendBark(barkUrl, digest, fetchImpl, sendOptions).then(
        (res) => ({ ...res }),
        (err) => ({
          channel: 'bark',
          ok: false,
          error: sanitizeErrorMessage(err?.message || String(err), secretUrls)
        })
      )
    );
  }

  const deliveries = await Promise.all(tasks);
  const failed = deliveries.filter((item) => !item.ok);

  for (const item of deliveries) {
    if (item.ok) {
      logger.log(`[risk-digest] 渠道 ${item.channel} 推送成功（HTTP ${item.status}）。`);
    } else {
      logger.error(`[risk-digest] 渠道 ${item.channel} 推送失败：${item.error}`);
    }
  }

  return {
    ok: failed.length === 0,
    skipped: false,
    dryRun: false,
    reason: failed.length === 0 ? null : 'delivery-failed',
    digest,
    deliveries,
    exitCode: failed.length === 0 ? 0 : 1
  };
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const result = await runDigest(args);
  if (result.exitCode !== 0) {
    process.exitCode = result.exitCode;
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch((err) => {
    const safeMessage = sanitizeErrorMessage(err?.message || String(err), [
      process.env.FEISHU_WEBHOOK_URL,
      process.env.BARK_URL
    ]);
    console.error(`[risk-digest] 执行异常：${safeMessage}`);
    process.exitCode = 1;
  });
}
