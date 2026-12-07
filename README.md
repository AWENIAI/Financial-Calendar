# Financial Calendar｜阿文风险提醒日历

A股、港股、美股交易风险事件的 ICS 订阅与主动推送日历（当前版本：`v1.1.0`，覆盖 2026–2027 全年）。

当前版本采用**双订阅分流方案**，同时支持 Apple Calendar / Google Calendar / Outlook 订阅，以及 GitHub Actions 驱动的飞书 / Bark 主动推送闭环。

## 双订阅链接

按需选择全量覆盖版或极简低噪音版（可单独订阅，也可同时订阅并分别设置颜色）：

1. **全量风险日历（`GLOBAL_KEY.ics`）** — 覆盖 A股、港股、美股全部关键宏观、衍生品、重点财报、中金所持仓与复盘事件（`🔴 极高` + `🟠 高`）：

```text
https://aweniai.github.io/Financial-Calendar/calendar/GLOBAL_KEY.ics
```

2. **低噪音红级精选（`CRITICAL_ONLY.ics`，推荐日常订阅）** — 仅保留 `🔴 critical` 红级事件与自动聚合的 `🚨 [共振预警] 超级波动日`，彻底告别日历刷屏：

```text
https://aweniai.github.io/Financial-Calendar/calendar/CRITICAL_ONLY.ics
```

站点首页（支持双订阅卡片展示与一键复制链接）：

```text
https://aweniai.github.io/Financial-Calendar/
```

| 文件 | 适用场景 | 包含内容 |
|---|---|---|
| `GLOBAL_KEY.ics` | 全局风险监控 | A股、港股、美股全部关键风险事件（`🔴 极高` + `🟠 高`）及共振预警 |
| `CRITICAL_ONLY.ics` | 极简低噪音日常关注 | 仅保留 `🔴 critical` 事件（FOMC、非农、CPI、PCE 等）与 `🚨 [共振预警] 超级波动日` |

## 事件等级与核心升级机制（v1.1.0）

日历标题使用 emoji 表示风险等级，等级名称全部用中文：

| 图标 | 等级 | 说明 |
|---|---|---|
| 🚨 | 共振预警 | 同一天出现 `>=2` 个 `🔴 critical` 事件自动生成的超级波动日置顶预警 |
| 🔴 | 极高 | 必须重点关注（如 FOMC、非农、CPI、PCE 等核心红级事件） |
| 🟠 | 高 | 高风险提醒（常规宏观、衍生品到期、持仓与复盘等） |

### 1. 真实北京时间与双节点 `VALARM` 提醒

- **保留真实北京时间**：不再将事件时间强行覆写为 `08:00`，消除凌晨/晚间美股宏观事件被错置造成的提醒倒挂，完整保留真实北京时间（`Asia/Shanghai`）。
- **`🔴 critical` 双节点提醒**：每条红级事件内置双 `VALARM`：
  - `-PT12H`（会前 12 小时风控决策预警）：例如周四凌晨 `03:00` 的 FOMC 利率决议，会在周三下午 `15:00` 提前触发降杠杆/仓位决策预警；
  - `-PT30M`（临门 30 分钟提醒）：数据或决议落地前的最后一次风险确认。
- **`🟠 high` 提前提醒**：内置 `-PT30M` 临门提醒，避免高频打扰。

### 2. 超级波动日共振聚合

- 当同一自然日内出现 `>=2` 个 `🔴 critical` 事件（例如 FOMC + CPI 或 FOMC + PCE 同日叠加）时，生成器自动聚合生成一条置顶的 **`🚨 [共振预警] 超级波动日`** 事件。
- 若共振事件包含凌晨释放的海外关键事件，共振预警时间自动前移至**前一日 `20:00` 美股盘前决策窗口**，确保在波动爆发前完成仓位应对。

每条提醒会写入这 3 个核心部分：

1. 市场反馈：当前市场已经怎么定价。
2. 历史反应：类似周期里通常怎么走。
3. 应对策略：我替你给出的具体处理方式。

## Apple Calendar 订阅方法

在 iPhone / iPad：

1. 打开“设置”。
2. 进入“日历” → “账户”。
3. 点击“添加账户” → “其他” → “添加已订阅的日历”。
4. 粘贴上方任一 `.ics` 订阅链接（`GLOBAL_KEY.ics` 或 `CRITICAL_ONLY.ics`）。
5. 保存后，在 Apple Calendar 中勾选该订阅日历。

在 macOS：

1. 打开“日历”应用。
2. 菜单栏选择“文件” → “新建日历订阅”。
3. 粘贴上方任一 `.ics` 订阅链接。
4. 设置自动刷新频率。
5. 点击“好”。

## Google Calendar 订阅方法

1. 打开 [Google Calendar](https://calendar.google.com/)。
2. 左侧找到“其他日历”。
3. 点击 “+”。
4. 选择“通过网址”。
5. 粘贴上方任一 `.ics` 订阅链接。
6. 点击“添加日历”。

注意：Google Calendar 对 URL 订阅日历的刷新频率不可控，可能不是实时刷新。如需稳定准时触达，建议结合下方「主动推送（飞书 / Bark）」使用。

## 当前内置提醒范围与多年度扩展

当前版本已内置 **2026 与 2027 全年**固定时间/规则型关键风险事件。生成器会自动扫描并合并所有符合 `data/fixed-events-*.json` 命名规则的年度数据文件，未来新增年份（如 `data/fixed-events-2028.json`）即可无缝扩展，无需修改代码逻辑。

包含：

1. 美股宏观与 Fed 事件：FOMC、非农、CPI、PCE、PPI、FOMC 纪要。
2. 美股衍生品事件：VIX 期权到期、SPX / 月度 OPEX 风险窗口。
3. 美股个股财报事件：35 个重点美股标的最新窗口财报；发布前进入阶段A预判，发布后进入阶段B复盘并归档留存。
4. A股制度性事件：股指期货/期权月度交割、定期报告披露截止窗口。
5. A股月末规则型事件：每月倒数第二个中国营业日。
6. A50 期货制度性事件：最后交易日。
7. 港股制度性事件：港股指数期货/期权月度到期。

每条事件包含：

- emoji 风险等级
- 中文风险等级
- 市场标签 `[A股] / [港股] / [美股]`
- 来源名称
- 来源链接
- 影响资产
- 市场反馈
- 历史反应
- 应对策略

## 主动推送（飞书 / Bark）GitHub Actions Secrets 一步配置指南

为突破日历客户端被动刷新延迟，本项目内置主动推送工作流，支持通过 **飞书自定义机器人 Webhook** 或 **Bark** 准时推送风险摘要。

### 1. 配置 Secrets（一步到位）

在你的 GitHub 仓库页面按以下路径配置：

```text
Settings -> Secrets and variables -> Actions -> New repository secret
```

按需添加以下任意一个或两个 Secret：

| Secret 名称 | 说明 | 示例格式（占位符） |
|---|---|---|
| `FEISHU_WEBHOOK_URL` | 飞书群自定义机器人 Webhook 地址 | `https://open.feishu.cn/open-apis/bot/v2/hook/<your-token>` |
| `BARK_URL` | Bark 推送基础地址（含设备 Key） | `https://api.day.app/<your-device-key>` |

> **安全与降级说明**：
> - 未配置 `FEISHU_WEBHOOK_URL` 和 `BARK_URL` 时，推送脚本会自动优雅降级并以退出码 `0` 结束，不会导致 GitHub Actions Workflow 报错。
> - 本仓为 Public 公开仓库，**严禁在代码、配置文件、文档或提交记录中硬编码任何真实 Webhook URL、Token 或设备 Key**。

### 2. 定时推送计划与手动触发

- **周度核弹总览**：每周一北京时间 `08:30` 自动触发，汇总当周全部核心风险事件与超级波动日。
- **日度红级预警**：每周一至周五北京时间 `19:30` 自动触发，聚焦当日晚间及次日凌晨的红级风险与共振预警。
- **手动演练（`workflow_dispatch`）**：可在 GitHub Actions 页面手动触发推送工作流，默认勾选 `dry_run: true`（仅打印预览报文不真实外发），确认无误后再按需关闭 `dry_run` 实发。

### 3. 本地演练命令

在本地无需配置任何真实 Webhook，即可运行干跑模式预览推送内容：

```bash
# 预览周度风险总览
npm run digest:weekly:dry-run

# 预览日度红级预警
npm run digest:daily:dry-run

# 指定日期预览日度预警（示例：2026-12-10）
node scripts/risk-calendar/send-risk-digest.mjs --mode=daily --date=2026-12-10 --dry-run
```

## 开发与更新方法

在项目根目录执行：

```bash
npm run generate
```

这个命令会自动读取并合并：

```text
data/risk-events.json
data/fixed-events-*.json   # 已内置 2026 与 2027 全年数据，支持未来年份自动扩展
data/us-megacap-earnings.json
data/cffex-position-watch.json
data/cffex-followup-review.json
```

然后同步生成双订阅文件：

```text
public/calendar/GLOBAL_KEY.ics
public/calendar/CRITICAL_ONLY.ics
```

### 自动更新

GitHub Actions 每个交易日北京时间 17:20 自动执行同一条链路：

1. 抓取中金所 IH / IF / IC / IM 当日成交持仓排名，生成中信期货和前20机构净多/净空跟踪事件；所有已发布交易日记录按日期永久保留，新交易日只追加，同一交易日重跑只更新当天且不产生重复；如果当天不是交易日、节假日或数据尚未发布，则不回填旧交易日、不改写持仓跟踪文件，避免重复推送旧数据。
2. 更新 35 个重点美股标的财报数据，并补抓当前时间前已经发布、但阶段B尚未完成的财报正文与复盘：先更新最近 30 天窗口内的新数据，再按官方来源搜索并抽取昨天及更早已发布财报的正文内容；已进入阶段B并生成分析的财报记录会归档锁定，后续自动更新不再覆盖或删除。
3. 重新生成双订阅文件（`GLOBAL_KEY.ics` 与 `CRITICAL_ONLY.ics`）。
4. 如果内容有变化，自动提交并 push 到 `main`。
5. 在同一个 workflow 里直接部署 GitHub Pages。
6. 同步把本次变化明细写入 README 更新日志，并把上一个 README 保存到 `README.backup.md`。

说明：中金所成交持仓排名属于收盘后数据。北京时间 5:00 只能拿到最近已发布交易日，不能代表当天收盘后的“本日数据”；因此自动任务放在交易日 17:20 执行。17:20 同时避开 GitHub Actions 整点高负载时段，并为中金所发布当日完整数据留出缓冲。GitHub cron 只能先限制为周一到周五，中国节假日由脚本通过“当天 IH/IF/IC/IM 数据是否完整发布”判断。

这样 Pages 订阅链接和 GitHub README 会一起保持最新。

如果是第一次启用，需要在 GitHub 仓库设置里确认：

```text
Settings → Pages → Build and deployment → Source → GitHub Actions
```

## 新增事件方法

编辑：

```text
data/risk-events.json
```

新增一条事件，示例：

```json
{
  "market": "US",
  "level": "critical",
  "category": "Macro / CPI",
  "title": "CPI 发布：美国通胀数据",
  "start": "2026-08-12T20:30:00+08:00",
  "end": "2026-08-12T21:00:00+08:00",
  "timezone": "Asia/Shanghai",
  "location": "美国",
  "assets": ["SPY", "QQQ", "ES", "NQ"],
  "timeStatus": "confirmed",
  "sourceName": "BLS",
  "sourceUrl": "https://www.bls.gov/schedule/news_release/cpi.htm",
  "reason": "CPI 会影响利率预期、美债收益率、美元指数和成长股估值。",
  "checklist": ["是否降低杠杆", "是否避免数据公布前追单", "止损是否过近"]
}
```

保存后执行：

```bash
npm run generate
```

## ICS 订阅方案说明

本项目采用「静态双 ICS 订阅 + 主动推送闭环」混合方案：

```text
多年度事件数据 → 生成双 .ics 文件 → 固定 URL 订阅（全量 / 红级低噪音）
               ↘ GitHub Actions 定时推送 → 飞书 / Bark 主动触达
```

优点：

1. 不需要 Google OAuth 或第三方授权。
2. Apple / Google / Outlook 均可直接订阅，并可按需切换全量或红级精选。
3. 订阅链接固定，数据更新后自动生效。
4. 叠加飞书 / Bark 主动推送后，可弥补日历客户端刷新延迟。

限制：

1. Google Calendar 对 URL 订阅日历的刷新频率不可控。
2. 公开仓库不适合存放私人持仓或敏感数据。
3. 静态 ICS 不能像 Google Calendar API 那样强制客户端秒级刷新。

## 更新日志

### 2026-12-05 15:16 自动更新记录

- 触发来源：schedule
- Action 记录：https://github.com/AWENIAI/Financial-Calendar/actions/runs/47493167337
- 订阅文件：`public/calendar/GLOBAL_KEY.ics`
- 当前事件数：328
- 文件变化统计：1 file changed, 1 insertion(+), 1 deletion(-)
- 变化文件：
  - 修改：`data/us-megacap-earnings.json`
- 最近未来事件：
  - 2026-12-10 08:00：🔴 [美股] FOMC 利率决议：12月会议声明与发布会
  - 2026-12-10 08:00：📊 [美股] 博通（Broadcom，AVGO）财报发布：2026年10月
  - 2026-12-10 08:00：🔴 [美股] CPI 发布：2026年11月美国通胀数据
  - 2026-12-10 21:30：🟠 [美股] 初请失业金人数：2026-12-10 当周
  - 2026-12-11 08:00：📊 [美股] 好市多（Costco，COST）财报发布：2026年11月

### 2026-12-05 02:38 自动更新记录

- 触发来源：schedule
- Action 记录：https://github.com/AWENIAI/Financial-Calendar/actions/runs/47399812193
- 订阅文件：`public/calendar/GLOBAL_KEY.ics`
- 当前事件数：328
- 文件变化统计：3 files changed, 17 insertions(+), 17 deletions(-)
- 变化文件：
  - 修改：`data/cffex-position-watch.json`
  - 修改：`data/us-megacap-earnings.json`
  - 修改：`public/calendar/GLOBAL_KEY.ics`
- 最近未来事件：
  - 2026-12-10 08:00：🔴 [美股] FOMC 利率决议：12月会议声明与发布会
  - 2026-12-10 08:00：📊 [美股] 博通（Broadcom，AVGO）财报发布：2026年10月
  - 2026-12-10 08:00：🔴 [美股] CPI 发布：2026年11月美国通胀数据
  - 2026-12-10 21:30：🟠 [美股] 初请失业金人数：2026-12-10 当周
  - 2026-12-11 08:00：📊 [美股] 好市多（Costco，COST）财报发布：2026年11月

### 2026-12-04 21:20 自动更新记录

- 触发来源：schedule
- Action 记录：https://github.com/AWENIAI/Financial-Calendar/actions/runs/47342678381
- 订阅文件：`public/calendar/GLOBAL_KEY.ics`
- 当前事件数：328
- 文件变化统计：2 files changed, 4 insertions(+), 4 deletions(-)
- 变化文件：
  - 修改：`data/us-megacap-earnings.json`
  - 修改：`public/calendar/GLOBAL_KEY.ics`
- 最近未来事件：
  - 2026-12-10 08:00：🔴 [美股] FOMC 利率决议：12月会议声明与发布会
  - 2026-12-10 08:00：📊 [美股] 博通（Broadcom，AVGO）财报发布：2026年10月
  - 2026-12-10 08:00：🔴 [美股] CPI 发布：2026年11月美国通胀数据
  - 2026-12-10 21:30：🟠 [美股] 初请失业金人数：2026-12-10 当周
  - 2026-12-11 08:00：📊 [美股] 好市多（Costco，COST）财报发布：2026年11月

### 2026-12-03 20:14 自动更新记录

- 触发来源：schedule
- Action 记录：https://github.com/AWENIAI/Financial-Calendar/actions/runs/47103503702
- 订阅文件：`public/calendar/GLOBAL_KEY.ics`
- 当前事件数：327
- 文件变化统计：3 files changed, 35 insertions(+), 8 deletions(-)
- 变化文件：
  - 修改：`data/cffex-position-watch.json`
  - 修改：`data/us-megacap-earnings.json`
  - 修改：`public/calendar/GLOBAL_KEY.ics`
- 最近未来事件：
  - 2026-12-03 21:30：🟠 [美股] 初请失业金人数：2026-12-03 当周
  - 2026-12-03 23:00：🟠 [美股] ISM 服务业 PMI：2026年11月
  - 2026-12-04 08:00：🔴 [美股] 非农就业：2026年11月 Employment Situation
  - 2026-12-10 08:00：🔴 [美股] FOMC 利率决议：12月会议声明与发布会
  - 2026-12-10 08:00：📊 [美股] 博通（Broadcom，AVGO）财报发布：2026年10月

### 2026-12-02 15:30 自动更新记录

- 触发来源：schedule
- Action 记录：https://github.com/AWENIAI/Financial-Calendar/actions/runs/46833070578
- 订阅文件：`public/calendar/GLOBAL_KEY.ics`
- 当前事件数：325
- 文件变化统计：3 files changed, 41 insertions(+), 14 deletions(-)
- 变化文件：
  - 修改：`data/cffex-position-watch.json`
  - 修改：`data/us-megacap-earnings.json`
  - 修改：`public/calendar/GLOBAL_KEY.ics`
- 最近未来事件：
  - 2026-12-02 21:15：🟠 [美股] ADP 小非农：2026年11月私营就业报告
  - 2026-12-03 21:30：🟠 [美股] 初请失业金人数：2026-12-03 当周
  - 2026-12-03 23:00：🟠 [美股] ISM 服务业 PMI：2026年11月
  - 2026-12-04 08:00：🔴 [美股] 非农就业：2026年11月 Employment Situation
  - 2026-12-10 08:00：🔴 [美股] FOMC 利率决议：12月会议声明与发布会

### 2026-12-01 07:04 自动更新记录

- 触发来源：schedule
- Action 记录：https://github.com/AWENIAI/Financial-Calendar/actions/runs/46533063139
- 订阅文件：`public/calendar/GLOBAL_KEY.ics`
- 当前事件数：324
- 文件变化统计：3 files changed, 11 insertions(+), 11 deletions(-)
- 变化文件：
  - 修改：`data/cffex-position-watch.json`
  - 修改：`data/us-megacap-earnings.json`
  - 修改：`public/calendar/GLOBAL_KEY.ics`
- 最近未来事件：
  - 2026-12-01 23:00：🟠 [美股] JOLTS 职位空缺：2026年10月
  - 2026-12-01 23:00：🟠 [美股] ISM 制造业 PMI：2026年11月
  - 2026-12-02 21:15：🟠 [美股] ADP 小非农：2026年11月私营就业报告
  - 2026-12-03 21:30：🟠 [美股] 初请失业金人数：2026-12-03 当周
  - 2026-12-03 23:00：🟠 [美股] ISM 服务业 PMI：2026年11月

### 2026-11-28 15:26 自动更新记录

- 触发来源：schedule
- Action 记录：https://github.com/AWENIAI/Financial-Calendar/actions/runs/46121159849
- 订阅文件：`public/calendar/GLOBAL_KEY.ics`
- 当前事件数：323
- 文件变化统计：1 file changed, 1 insertion(+), 1 deletion(-)
- 变化文件：
  - 修改：`data/us-megacap-earnings.json`
- 最近未来事件：
  - 2026-12-01 23:00：🟠 [美股] JOLTS 职位空缺：2026年10月
  - 2026-12-01 23:00：🟠 [美股] ISM 制造业 PMI：2026年11月
  - 2026-12-02 21:15：🟠 [美股] ADP 小非农：2026年11月私营就业报告
  - 2026-12-03 21:30：🟠 [美股] 初请失业金人数：2026-12-03 当周
  - 2026-12-03 23:00：🟠 [美股] ISM 服务业 PMI：2026年11月

### 2026-11-28 03:18 自动更新记录

- 触发来源：schedule
- Action 记录：https://github.com/AWENIAI/Financial-Calendar/actions/runs/46055700730
- 订阅文件：`public/calendar/GLOBAL_KEY.ics`
- 当前事件数：323
- 文件变化统计：3 files changed, 11 insertions(+), 11 deletions(-)
- 变化文件：
  - 修改：`data/cffex-position-watch.json`
  - 修改：`data/us-megacap-earnings.json`
  - 修改：`public/calendar/GLOBAL_KEY.ics`
- 最近未来事件：
  - 2026-12-01 23:00：🟠 [美股] JOLTS 职位空缺：2026年10月
  - 2026-12-01 23:00：🟠 [美股] ISM 制造业 PMI：2026年11月
  - 2026-12-02 21:15：🟠 [美股] ADP 小非农：2026年11月私营就业报告
  - 2026-12-03 21:30：🟠 [美股] 初请失业金人数：2026-12-03 当周
  - 2026-12-03 23:00：🟠 [美股] ISM 服务业 PMI：2026年11月

### 2026-11-27 15:56 自动更新记录

- 触发来源：schedule
- Action 记录：https://github.com/AWENIAI/Financial-Calendar/actions/runs/45961859120
- 订阅文件：`public/calendar/GLOBAL_KEY.ics`
- 当前事件数：322
- 文件变化统计：1 file changed, 1 insertion(+), 1 deletion(-)
- 变化文件：
  - 修改：`data/us-megacap-earnings.json`
- 最近未来事件：
  - 2026-12-01 23:00：🟠 [美股] JOLTS 职位空缺：2026年10月
  - 2026-12-01 23:00：🟠 [美股] ISM 制造业 PMI：2026年11月
  - 2026-12-02 21:15：🟠 [美股] ADP 小非农：2026年11月私营就业报告
  - 2026-12-03 21:30：🟠 [美股] 初请失业金人数：2026-12-03 当周
  - 2026-12-03 23:00：🟠 [美股] ISM 服务业 PMI：2026年11月

### 2026-11-27 03:23 自动更新记录

- 触发来源：schedule
- Action 记录：https://github.com/AWENIAI/Financial-Calendar/actions/runs/45883274047
- 订阅文件：`public/calendar/GLOBAL_KEY.ics`
- 当前事件数：322
- 文件变化统计：3 files changed, 3 insertions(+), 3 deletions(-)
- 变化文件：
  - 修改：`data/cffex-position-watch.json`
  - 修改：`data/us-megacap-earnings.json`
  - 修改：`public/calendar/GLOBAL_KEY.ics`
- 最近未来事件：
  - 2026-11-27 08:00：🟠 [A股] 每月倒数第二个中国营业日：11月
  - 2026-11-27 08:00：🟠 [A股] A50 期货最后交易日：11月合约
  - 2026-11-27 08:00：🟠 [港股] 港股指数期货/期权月度到期提醒：11月
  - 2026-12-01 23:00：🟠 [美股] JOLTS 职位空缺：2026年10月
  - 2026-12-01 23:00：🟠 [美股] ISM 制造业 PMI：2026年11月

### 2026-11-26 03:43 自动更新记录

- 触发来源：schedule
- Action 记录：https://github.com/AWENIAI/Financial-Calendar/actions/runs/45687876938
- 订阅文件：`public/calendar/GLOBAL_KEY.ics`
- 当前事件数：321
- 文件变化统计：3 files changed, 11 insertions(+), 11 deletions(-)
- 变化文件：
  - 修改：`data/cffex-position-watch.json`
  - 修改：`data/us-megacap-earnings.json`
  - 修改：`public/calendar/GLOBAL_KEY.ics`
- 最近未来事件：
  - 2026-11-26 21:30：🟠 [美股] 初请失业金人数：2026-11-26 当周
  - 2026-11-27 08:00：🟠 [A股] 每月倒数第二个中国营业日：11月
  - 2026-11-27 08:00：🟠 [A股] A50 期货最后交易日：11月合约
  - 2026-11-27 08:00：🟠 [港股] 港股指数期货/期权月度到期提醒：11月
  - 2026-12-01 23:00：🟠 [美股] JOLTS 职位空缺：2026年10月

### 2026-11-25 04:28 自动更新记录

- 触发来源：schedule
- Action 记录：https://github.com/AWENIAI/Financial-Calendar/actions/runs/45481044711
- 订阅文件：`public/calendar/GLOBAL_KEY.ics`
- 当前事件数：320
- 文件变化统计：3 files changed, 11 insertions(+), 11 deletions(-)
- 变化文件：
  - 修改：`data/cffex-position-watch.json`
  - 修改：`data/us-megacap-earnings.json`
  - 修改：`public/calendar/GLOBAL_KEY.ics`
- 最近未来事件：
  - 2026-11-25 21:30：🔴 [美股] PCE 发布：2026年10月个人消费支出物价
  - 2026-11-25 21:30：🟠 [美股] GDP 发布：2026年三季度第二次估算
  - 2026-11-25 23:00：🟠 [美股] 密歇根消费者信心与通胀预期：2026年11月终值
  - 2026-11-26 21:30：🟠 [美股] 初请失业金人数：2026-11-26 当周
  - 2026-11-27 08:00：🟠 [A股] 每月倒数第二个中国营业日：11月

### 2026-11-24 05:52 自动更新记录

- 触发来源：schedule
- Action 记录：https://github.com/AWENIAI/Financial-Calendar/actions/runs/45273937080
- 订阅文件：`public/calendar/GLOBAL_KEY.ics`
- 当前事件数：319
- 文件变化统计：3 files changed, 33 insertions(+), 33 deletions(-)
- 变化文件：
  - 修改：`data/cffex-position-watch.json`
  - 修改：`data/us-megacap-earnings.json`
  - 修改：`public/calendar/GLOBAL_KEY.ics`
- 最近未来事件：
  - 2026-11-25 21:30：🔴 [美股] PCE 发布：2026年10月个人消费支出物价
  - 2026-11-25 21:30：🟠 [美股] GDP 发布：2026年三季度第二次估算
  - 2026-11-25 23:00：🟠 [美股] 密歇根消费者信心与通胀预期：2026年11月终值
  - 2026-11-26 21:30：🟠 [美股] 初请失业金人数：2026-11-26 当周
  - 2026-11-27 08:00：🟠 [A股] 每月倒数第二个中国营业日：11月

### 2026-11-21 14:47 自动更新记录

- 触发来源：schedule
- Action 记录：https://github.com/AWENIAI/Financial-Calendar/actions/runs/44877206281
- 订阅文件：`public/calendar/GLOBAL_KEY.ics`
- 当前事件数：318
- 文件变化统计：1 file changed, 1 insertion(+), 1 deletion(-)
- 变化文件：
  - 修改：`data/us-megacap-earnings.json`
- 最近未来事件：
  - 2026-11-23 22:45：🟠 [美股] 标普全球 PMI 初值：2026年11月
  - 2026-11-25 21:30：🔴 [美股] PCE 发布：2026年10月个人消费支出物价
  - 2026-11-25 21:30：🟠 [美股] GDP 发布：2026年三季度第二次估算
  - 2026-11-25 23:00：🟠 [美股] 密歇根消费者信心与通胀预期：2026年11月终值
  - 2026-11-26 21:30：🟠 [美股] 初请失业金人数：2026-11-26 当周

### 2026-11-21 02:14 自动更新记录

- 触发来源：schedule
- Action 记录：https://github.com/AWENIAI/Financial-Calendar/actions/runs/44790821780
- 订阅文件：`public/calendar/GLOBAL_KEY.ics`
- 当前事件数：318
- 文件变化统计：3 files changed, 79 insertions(+), 79 deletions(-)
- 变化文件：
  - 修改：`data/cffex-position-watch.json`
  - 修改：`data/us-megacap-earnings.json`
  - 修改：`public/calendar/GLOBAL_KEY.ics`
- 最近未来事件：
  - 2026-11-21 08:00：🟠 [美股] 月度期权到期日：OPEX 风险窗口（11月月度期权）
  - 2026-11-23 22:45：🟠 [美股] 标普全球 PMI 初值：2026年11月
  - 2026-11-25 21:30：🔴 [美股] PCE 发布：2026年10月个人消费支出物价
  - 2026-11-25 21:30：🟠 [美股] GDP 发布：2026年三季度第二次估算
  - 2026-11-25 23:00：🟠 [美股] 密歇根消费者信心与通胀预期：2026年11月终值

### 2026-11-20 14:52 自动更新记录

- 触发来源：schedule
- Action 记录：https://github.com/AWENIAI/Financial-Calendar/actions/runs/44690856523
- 订阅文件：`public/calendar/GLOBAL_KEY.ics`
- 当前事件数：317
- 文件变化统计：2 files changed, 67 insertions(+), 7 deletions(-)
- 变化文件：
  - 修改：`data/us-megacap-earnings.json`
  - 修改：`public/calendar/GLOBAL_KEY.ics`
- 最近未来事件：
  - 2026-11-21 08:00：🟠 [美股] 月度期权到期日：OPEX 风险窗口（11月月度期权）
  - 2026-11-23 22:45：🟠 [美股] 标普全球 PMI 初值：2026年11月
  - 2026-11-25 21:30：🔴 [美股] PCE 发布：2026年10月个人消费支出物价
  - 2026-11-25 21:30：🟠 [美股] GDP 发布：2026年三季度第二次估算
  - 2026-11-25 23:00：🟠 [美股] 密歇根消费者信心与通胀预期：2026年11月终值

### 2026-11-20 02:47 自动更新记录

- 触发来源：schedule
- Action 记录：https://github.com/AWENIAI/Financial-Calendar/actions/runs/44591372655
- 订阅文件：`public/calendar/GLOBAL_KEY.ics`
- 当前事件数：317
- 文件变化统计：3 files changed, 20 insertions(+), 18 deletions(-)
- 变化文件：
  - 修改：`data/cffex-position-watch.json`
  - 修改：`data/us-megacap-earnings.json`
  - 修改：`public/calendar/GLOBAL_KEY.ics`
- 最近未来事件：
  - 2026-11-20 08:00：🟠 [美股] 指数期权 AM-settled 最后交易日提醒：11月 AM-settled 指数期权
  - 2026-11-20 08:00：🟠 [A股] 股指期货/期权月度交割日提醒：11月
  - 2026-11-21 08:00：🟠 [美股] 月度期权到期日：OPEX 风险窗口（11月月度期权）
  - 2026-11-23 22:45：🟠 [美股] 标普全球 PMI 初值：2026年11月
  - 2026-11-25 21:30：🔴 [美股] PCE 发布：2026年10月个人消费支出物价

### 2026-11-19 02:36 自动更新记录

- 触发来源：schedule
- Action 记录：https://github.com/AWENIAI/Financial-Calendar/actions/runs/44371392535
- 订阅文件：`public/calendar/GLOBAL_KEY.ics`
- 当前事件数：316
- 文件变化统计：3 files changed, 25 insertions(+), 25 deletions(-)
- 变化文件：
  - 修改：`data/cffex-position-watch.json`
  - 修改：`data/us-megacap-earnings.json`
  - 修改：`public/calendar/GLOBAL_KEY.ics`
- 最近未来事件：
  - 2026-11-19 08:00：🟠 [美股] FOMC 会议纪要发布：10月会议纪要
  - 2026-11-19 08:00：📊 [美股] 沃尔玛（Walmart，WMT）财报发布：2026年10月
  - 2026-11-19 21:30：🟠 [美股] 初请失业金人数：2026-11-19 当周
  - 2026-11-20 08:00：🟠 [美股] 指数期权 AM-settled 最后交易日提醒：11月 AM-settled 指数期权
  - 2026-11-20 08:00：🟠 [A股] 股指期货/期权月度交割日提醒：11月

### 2026-11-18 02:55 自动更新记录

- 触发来源：schedule
- Action 记录：https://github.com/AWENIAI/Financial-Calendar/actions/runs/44152857221
- 订阅文件：`public/calendar/GLOBAL_KEY.ics`
- 当前事件数：315
- 文件变化统计：3 files changed, 18 insertions(+), 18 deletions(-)
- 变化文件：
  - 修改：`data/cffex-position-watch.json`
  - 修改：`data/us-megacap-earnings.json`
  - 修改：`public/calendar/GLOBAL_KEY.ics`
- 最近未来事件：
  - 2026-11-18 08:00：📊 [美股] 英伟达（NVIDIA，NVDA）财报发布：2026年10月
  - 2026-11-18 08:00：🟠 [美股] VIX 期权到期日：11月标准到期
  - 2026-11-19 08:00：🟠 [美股] FOMC 会议纪要发布：10月会议纪要
  - 2026-11-19 08:00：📊 [美股] 沃尔玛（Walmart，WMT）财报发布：2026年10月
  - 2026-11-19 21:30：🟠 [美股] 初请失业金人数：2026-11-19 当周

### 2026-11-17 03:58 自动更新记录

- 触发来源：schedule
- Action 记录：https://github.com/AWENIAI/Financial-Calendar/actions/runs/43944777401
- 订阅文件：`public/calendar/GLOBAL_KEY.ics`
- 当前事件数：314
- 文件变化统计：3 files changed, 14 insertions(+), 14 deletions(-)
- 变化文件：
  - 修改：`data/cffex-position-watch.json`
  - 修改：`data/us-megacap-earnings.json`
  - 修改：`public/calendar/GLOBAL_KEY.ics`
- 最近未来事件：
  - 2026-11-17 21:30：🟠 [美股] 零售销售：2026年10月
  - 2026-11-18 08:00：📊 [美股] 英伟达（NVIDIA，NVDA）财报发布：2026年10月
  - 2026-11-18 08:00：🟠 [美股] VIX 期权到期日：11月标准到期
  - 2026-11-19 08:00：🟠 [美股] FOMC 会议纪要发布：10月会议纪要
  - 2026-11-19 08:00：📊 [美股] 沃尔玛（Walmart，WMT）财报发布：2026年10月

### 2026-11-14 13:57 自动更新记录

- 触发来源：schedule
- Action 记录：https://github.com/AWENIAI/Financial-Calendar/actions/runs/43563963089
- 订阅文件：`public/calendar/GLOBAL_KEY.ics`
- 当前事件数：312
- 文件变化统计：1 file changed, 2 insertions(+), 2 deletions(-)
- 变化文件：
  - 修改：`data/us-megacap-earnings.json`
- 最近未来事件：
  - 2026-11-17 21:30：🟠 [美股] 零售销售：2026年10月
  - 2026-11-18 08:00：📊 [美股] 英伟达（NVIDIA，NVDA）财报发布：2026年10月
  - 2026-11-18 08:00：🟠 [美股] VIX 期权到期日：11月标准到期
  - 2026-11-19 08:00：🟠 [美股] FOMC 会议纪要发布：10月会议纪要
  - 2026-11-19 08:00：📊 [美股] 沃尔玛（Walmart，WMT）财报发布：2026年10月

### 2026-11-14 01:28 自动更新记录

- 触发来源：schedule
- Action 记录：https://github.com/AWENIAI/Financial-Calendar/actions/runs/43473089991
- 订阅文件：`public/calendar/GLOBAL_KEY.ics`
- 当前事件数：312
- 文件变化统计：3 files changed, 14 insertions(+), 14 deletions(-)
- 变化文件：
  - 修改：`data/cffex-position-watch.json`
  - 修改：`data/us-megacap-earnings.json`
  - 修改：`public/calendar/GLOBAL_KEY.ics`
- 最近未来事件：
  - 2026-11-17 21:30：🟠 [美股] 零售销售：2026年10月
  - 2026-11-18 08:00：📊 [美股] 英伟达（NVIDIA，NVDA）财报发布：2026年10月
  - 2026-11-18 08:00：🟠 [美股] VIX 期权到期日：11月标准到期
  - 2026-11-19 08:00：🟠 [美股] FOMC 会议纪要发布：10月会议纪要
  - 2026-11-19 08:00：📊 [美股] 沃尔玛（Walmart，WMT）财报发布：2026年10月

### 2026-11-13 14:14 自动更新记录

- 触发来源：schedule
- Action 记录：https://github.com/AWENIAI/Financial-Calendar/actions/runs/43377253507
- 订阅文件：`public/calendar/GLOBAL_KEY.ics`
- 当前事件数：311
- 文件变化统计：2 files changed, 5 insertions(+), 5 deletions(-)
- 变化文件：
  - 修改：`data/us-megacap-earnings.json`
  - 修改：`public/calendar/GLOBAL_KEY.ics`
- 最近未来事件：
  - 2026-11-13 23:00：🟠 [美股] 密歇根消费者信心与通胀预期：2026年11月初值
  - 2026-11-17 21:30：🟠 [美股] 零售销售：2026年10月
  - 2026-11-18 08:00：📊 [美股] 英伟达（NVIDIA，NVDA）财报发布：2026年10月
  - 2026-11-18 08:00：🟠 [美股] VIX 期权到期日：11月标准到期
  - 2026-11-19 08:00：🟠 [美股] FOMC 会议纪要发布：10月会议纪要

### 2026-11-13 01:51 自动更新记录

- 触发来源：schedule
- Action 记录：https://github.com/AWENIAI/Financial-Calendar/actions/runs/43273781100
- 订阅文件：`public/calendar/GLOBAL_KEY.ics`
- 当前事件数：311
- 文件变化统计：3 files changed, 16 insertions(+), 16 deletions(-)
- 变化文件：
  - 修改：`data/cffex-position-watch.json`
  - 修改：`data/us-megacap-earnings.json`
  - 修改：`public/calendar/GLOBAL_KEY.ics`
- 最近未来事件：
  - 2026-11-13 08:00：📊 [美股] 应用材料（Applied Materials，AMAT）财报发布：2026年10月
  - 2026-11-13 08:00：📊 [美股] 思科（Cisco，CSCO）财报发布：2026年10月
  - 2026-11-13 08:00：🟠 [美股] PPI 发布：2026年10月生产者价格指数
  - 2026-11-13 23:00：🟠 [美股] 密歇根消费者信心与通胀预期：2026年11月初值
  - 2026-11-17 21:30：🟠 [美股] 零售销售：2026年10月

### 2026-11-12 01:39 自动更新记录

- 触发来源：schedule
- Action 记录：https://github.com/AWENIAI/Financial-Calendar/actions/runs/43070131383
- 订阅文件：`public/calendar/GLOBAL_KEY.ics`
- 当前事件数：310
- 文件变化统计：3 files changed, 16 insertions(+), 16 deletions(-)
- 变化文件：
  - 修改：`data/cffex-position-watch.json`
  - 修改：`data/us-megacap-earnings.json`
  - 修改：`public/calendar/GLOBAL_KEY.ics`
- 最近未来事件：
  - 2026-11-12 21:30：🟠 [美股] 初请失业金人数：2026-11-12 当周
  - 2026-11-13 08:00：📊 [美股] 应用材料（Applied Materials，AMAT）财报发布：2026年10月
  - 2026-11-13 08:00：📊 [美股] 思科（Cisco，CSCO）财报发布：2026年10月
  - 2026-11-13 08:00：🟠 [美股] PPI 发布：2026年10月生产者价格指数
  - 2026-11-13 23:00：🟠 [美股] 密歇根消费者信心与通胀预期：2026年11月初值

### 2026-11-11 01:26 自动更新记录

- 触发来源：schedule
- Action 记录：https://github.com/AWENIAI/Financial-Calendar/actions/runs/42864834736
- 订阅文件：`public/calendar/GLOBAL_KEY.ics`
- 当前事件数：309
- 文件变化统计：3 files changed, 38 insertions(+), 38 deletions(-)
- 变化文件：
  - 修改：`data/cffex-position-watch.json`
  - 修改：`data/us-megacap-earnings.json`
  - 修改：`public/calendar/GLOBAL_KEY.ics`
- 最近未来事件：
  - 2026-11-12 21:30：🟠 [美股] 初请失业金人数：2026-11-12 当周
  - 2026-11-13 08:00：📊 [美股] 应用材料（Applied Materials，AMAT）财报发布：2026年10月
  - 2026-11-13 08:00：📊 [美股] 思科（Cisco，CSCO）财报发布：2026年10月
  - 2026-11-13 08:00：🟠 [美股] PPI 发布：2026年10月生产者价格指数
  - 2026-11-13 23:00：🟠 [美股] 密歇根消费者信心与通胀预期：2026年11月初值

### 2026-11-10 04:21 自动更新记录

- 触发来源：schedule
- Action 记录：https://github.com/AWENIAI/Financial-Calendar/actions/runs/42692145861
- 订阅文件：`public/calendar/GLOBAL_KEY.ics`
- 当前事件数：308
- 文件变化统计：3 files changed, 156 insertions(+), 12 deletions(-)
- 变化文件：
  - 修改：`data/cffex-position-watch.json`
  - 修改：`data/us-megacap-earnings.json`
  - 修改：`public/calendar/GLOBAL_KEY.ics`
- 最近未来事件：
  - 2026-11-10 08:00：🔴 [美股] CPI 发布：2026年10月美国通胀数据
  - 2026-11-12 21:30：🟠 [美股] 初请失业金人数：2026-11-12 当周
  - 2026-11-13 08:00：📊 [美股] 应用材料（Applied Materials，AMAT）财报发布：2026年10月
  - 2026-11-13 08:00：📊 [美股] 思科（Cisco，CSCO）财报发布：2026年10月
  - 2026-11-13 08:00：🟠 [美股] PPI 发布：2026年10月生产者价格指数

### 2026-11-07 01:06 自动更新记录

- 触发来源：schedule
- Action 记录：https://github.com/AWENIAI/Financial-Calendar/actions/runs/42258503044
- 订阅文件：`public/calendar/GLOBAL_KEY.ics`
- 当前事件数：304
- 文件变化统计：3 files changed, 21 insertions(+), 21 deletions(-)
- 变化文件：
  - 修改：`data/cffex-position-watch.json`
  - 修改：`data/us-megacap-earnings.json`
  - 修改：`public/calendar/GLOBAL_KEY.ics`
- 最近未来事件：
  - 2026-11-07 08:00：📊 [美股] 伯克希尔哈撒韦（Berkshire Hathaway，BRK.B）财报发布：2026年9月
  - 2026-11-10 08:00：🔴 [美股] CPI 发布：2026年10月美国通胀数据
  - 2026-11-12 21:30：🟠 [美股] 初请失业金人数：2026-11-12 当周
  - 2026-11-13 08:00：📊 [美股] 应用材料（Applied Materials，AMAT）财报发布：2026年10月
  - 2026-11-13 08:00：📊 [美股] 思科（Cisco，CSCO）财报发布：2026年10月

### 2026-11-06 01:49 自动更新记录

- 触发来源：schedule
- Action 记录：https://github.com/AWENIAI/Financial-Calendar/actions/runs/42078310480
- 订阅文件：`public/calendar/GLOBAL_KEY.ics`
- 当前事件数：303
- 文件变化统计：3 files changed, 66 insertions(+), 66 deletions(-)
- 变化文件：
  - 修改：`data/cffex-position-watch.json`
  - 修改：`data/us-megacap-earnings.json`
  - 修改：`public/calendar/GLOBAL_KEY.ics`
- 最近未来事件：
  - 2026-11-06 08:00：🔴 [美股] 非农就业：2026年10月 Employment Situation
  - 2026-11-06 08:00：📊 [美股] 伯克希尔哈撒韦（Berkshire Hathaway，BRK.B）财报发布：2026年9月
  - 2026-11-10 08:00：🔴 [美股] CPI 发布：2026年10月美国通胀数据
  - 2026-11-12 21:30：🟠 [美股] 初请失业金人数：2026-11-12 当周
  - 2026-11-13 08:00：📊 [美股] 应用材料（Applied Materials，AMAT）财报发布：2026年10月

### 2026-11-05 01:47 自动更新记录

- 触发来源：schedule
- Action 记录：https://github.com/AWENIAI/Financial-Calendar/actions/runs/41879626730
- 订阅文件：`public/calendar/GLOBAL_KEY.ics`
- 当前事件数：302
- 文件变化统计：3 files changed, 245 insertions(+), 17 deletions(-)
- 变化文件：
  - 修改：`data/cffex-position-watch.json`
  - 修改：`data/us-megacap-earnings.json`
  - 修改：`public/calendar/GLOBAL_KEY.ics`
- 最近未来事件：
  - 2026-11-05 21:30：🟠 [美股] 初请失业金人数：2026-11-05 当周
  - 2026-11-06 08:00：🔴 [美股] 非农就业：2026年10月 Employment Situation
  - 2026-11-06 08:00：📊 [美股] 伯克希尔哈撒韦（Berkshire Hathaway，BRK.B）财报发布：2026年9月
  - 2026-11-10 08:00：🔴 [美股] CPI 发布：2026年10月美国通胀数据
  - 2026-11-11 08:00：📊 [美股] 思科（Cisco，CSCO）财报发布：2026年10月

### 2026-11-04 01:28 自动更新记录

- 触发来源：schedule
- Action 记录：https://github.com/AWENIAI/Financial-Calendar/actions/runs/41684539793
- 订阅文件：`public/calendar/GLOBAL_KEY.ics`
- 当前事件数：301
- 文件变化统计：3 files changed, 81 insertions(+), 21 deletions(-)
- 变化文件：
  - 修改：`data/cffex-position-watch.json`
  - 修改：`data/us-megacap-earnings.json`
  - 修改：`public/calendar/GLOBAL_KEY.ics`
- 最近未来事件：
  - 2026-11-04 08:00：📊 [美股] AMD（AMD，AMD）财报发布：2026年9月
  - 2026-11-04 21:15：🟠 [美股] ADP 小非农：2026年10月私营就业报告
  - 2026-11-04 23:00：🟠 [美股] ISM 服务业 PMI：2026年10月
  - 2026-11-05 21:30：🟠 [美股] 初请失业金人数：2026-11-05 当周
  - 2026-11-06 08:00：🔴 [美股] 非农就业：2026年10月 Employment Situation

### 2026-11-03 03:56 自动更新记录

- 触发来源：schedule
- Action 记录：https://github.com/AWENIAI/Financial-Calendar/actions/runs/41514544725
- 订阅文件：`public/calendar/GLOBAL_KEY.ics`
- 当前事件数：300
- 文件变化统计：3 files changed, 24 insertions(+), 24 deletions(-)
- 变化文件：
  - 修改：`data/cffex-position-watch.json`
  - 修改：`data/us-megacap-earnings.json`
  - 修改：`public/calendar/GLOBAL_KEY.ics`
- 最近未来事件：
  - 2026-11-03 08:00：📊 [美股] 帕兰提尔（Palantir Technologies，PLTR）财报发布：2026年9月
  - 2026-11-03 08:00：📊 [美股] 苹果（Apple，AAPL）财报发布：2026年9月
  - 2026-11-03 23:00：🟠 [美股] JOLTS 职位空缺：2026年9月
  - 2026-11-04 08:00：📊 [美股] AMD（AMD，AMD）财报发布：2026年9月
  - 2026-11-04 21:15：🟠 [美股] ADP 小非农：2026年10月私营就业报告

### 2026-10-31 13:11 自动更新记录

- 触发来源：schedule
- Action 记录：https://github.com/AWENIAI/Financial-Calendar/actions/runs/41171546869
- 订阅文件：`public/calendar/GLOBAL_KEY.ics`
- 当前事件数：299
- 文件变化统计：1 file changed, 9 insertions(+), 9 deletions(-)
- 变化文件：
  - 修改：`data/us-megacap-earnings.json`
- 最近未来事件：
  - 2026-11-02 23:00：🟠 [美股] ISM 制造业 PMI：2026年10月
  - 2026-11-03 08:00：📊 [美股] 帕兰提尔（Palantir Technologies，PLTR）财报发布：2026年9月
  - 2026-11-03 08:00：📊 [美股] 苹果（Apple，AAPL）财报发布：2026年9月
  - 2026-11-03 23:00：🟠 [美股] JOLTS 职位空缺：2026年9月
  - 2026-11-04 08:00：📊 [美股] AMD（AMD，AMD）财报发布：2026年9月

### 2026-10-31 00:28 自动更新记录

- 触发来源：schedule
- Action 记录：https://github.com/AWENIAI/Financial-Calendar/actions/runs/41090168467
- 订阅文件：`public/calendar/GLOBAL_KEY.ics`
- 当前事件数：299
- 文件变化统计：3 files changed, 52 insertions(+), 48 deletions(-)
- 变化文件：
  - 修改：`data/cffex-position-watch.json`
  - 修改：`data/us-megacap-earnings.json`
  - 修改：`public/calendar/GLOBAL_KEY.ics`
- 最近未来事件：
  - 2026-11-02 23:00：🟠 [美股] ISM 制造业 PMI：2026年10月
  - 2026-11-03 08:00：📊 [美股] 帕兰提尔（Palantir Technologies，PLTR）财报发布：2026年9月
  - 2026-11-03 08:00：📊 [美股] 苹果（Apple，AAPL）财报发布：2026年9月
  - 2026-11-03 23:00：🟠 [美股] JOLTS 职位空缺：2026年9月
  - 2026-11-04 08:00：📊 [美股] AMD（AMD，AMD）财报发布：2026年9月

### 2026-10-30 13:26 自动更新记录

- 触发来源：schedule
- Action 记录：https://github.com/AWENIAI/Financial-Calendar/actions/runs/41008403389
- 订阅文件：`public/calendar/GLOBAL_KEY.ics`
- 当前事件数：298
- 文件变化统计：1 file changed, 6 insertions(+), 6 deletions(-)
- 变化文件：
  - 修改：`data/us-megacap-earnings.json`
- 最近未来事件：
  - 2026-10-30 20:30：🔴 [美股] PCE 发布：2026年9月个人消费支出物价
  - 2026-10-30 22:00：🟠 [美股] 密歇根消费者信心与通胀预期：2026年10月终值
  - 2026-11-02 23:00：🟠 [美股] ISM 制造业 PMI：2026年10月
  - 2026-11-03 08:00：📊 [美股] 帕兰提尔（Palantir Technologies，PLTR）财报发布：2026年9月
  - 2026-11-03 08:00：📊 [美股] 苹果（Apple，AAPL）财报发布：2026年9月

### 2026-10-30 00:33 自动更新记录

- 触发来源：schedule
- Action 记录：https://github.com/AWENIAI/Financial-Calendar/actions/runs/40912666563
- 订阅文件：`public/calendar/GLOBAL_KEY.ics`
- 当前事件数：298
- 文件变化统计：3 files changed, 123 insertions(+), 57 deletions(-)
- 变化文件：
  - 修改：`data/cffex-position-watch.json`
  - 修改：`data/us-megacap-earnings.json`
  - 修改：`public/calendar/GLOBAL_KEY.ics`
- 最近未来事件：
  - 2026-10-30 08:00：📊 [美股] 亚马逊（Amazon，AMZN）财报发布：2026年9月
  - 2026-10-30 08:00：📊 [美股] 英特尔（Intel，INTC）财报发布：2026年9月
  - 2026-10-30 08:00：📊 [美股] 闪迪（SanDisk，SNDK）财报发布：2026年9月
  - 2026-10-30 08:00：🟠 [A股] A股三季报披露截止前最后交易日窗口：业绩与公告风险
  - 2026-10-30 08:00：📊 [美股] 埃克森美孚（Exxon Mobil，XOM）财报发布：2026年9月

### 2026-10-29 00:24 自动更新记录

- 触发来源：schedule
- Action 记录：https://github.com/AWENIAI/Financial-Calendar/actions/runs/40725550336
- 订阅文件：`public/calendar/GLOBAL_KEY.ics`
- 当前事件数：297
- 文件变化统计：3 files changed, 46 insertions(+), 46 deletions(-)
- 变化文件：
  - 修改：`data/cffex-position-watch.json`
  - 修改：`data/us-megacap-earnings.json`
  - 修改：`public/calendar/GLOBAL_KEY.ics`
- 最近未来事件：
  - 2026-10-29 08:00：🔴 [美股] FOMC 利率决议：10月会议声明与发布会
  - 2026-10-29 08:00：📊 [美股] 微软（Microsoft，MSFT）财报发布：2026年9月
  - 2026-10-29 08:00：📊 [美股] 谷歌母公司 Alphabet（Alphabet，GOOGL）财报发布：2026年9月
  - 2026-10-29 08:00：🟠 [A股] 每月倒数第二个中国营业日：10月
  - 2026-10-29 08:00：🟠 [A股] A50 期货最后交易日：10月合约

### 2026-10-27 23:40 自动更新记录

- 触发来源：schedule
- Action 记录：https://github.com/AWENIAI/Financial-Calendar/actions/runs/40533302127
- 订阅文件：`public/calendar/GLOBAL_KEY.ics`
- 当前事件数：296
- 文件变化统计：3 files changed, 92 insertions(+), 63 deletions(-)
- 变化文件：
  - 修改：`data/cffex-position-watch.json`
  - 修改：`data/us-megacap-earnings.json`
  - 修改：`public/calendar/GLOBAL_KEY.ics`
- 最近未来事件：
  - 2026-10-28 08:00：📊 [美股] 希捷科技（Seagate Technology，STX）财报发布：2026年9月
  - 2026-10-28 08:00：📊 [美股] 维萨（Visa，V）财报发布：2026年9月
  - 2026-10-29 08:00：🔴 [美股] FOMC 利率决议：10月会议声明与发布会
  - 2026-10-29 08:00：📊 [美股] 微软（Microsoft，MSFT）财报发布：2026年9月
  - 2026-10-29 08:00：📊 [美股] 谷歌母公司 Alphabet（Alphabet，GOOGL）财报发布：2026年9月

### 2026-10-27 00:25 自动更新记录

- 触发来源：schedule
- Action 记录：https://github.com/AWENIAI/Financial-Calendar/actions/runs/40358936282
- 订阅文件：`public/calendar/GLOBAL_KEY.ics`
- 当前事件数：295
- 文件变化统计：3 files changed, 51 insertions(+), 51 deletions(-)
- 变化文件：
  - 修改：`data/cffex-position-watch.json`
  - 修改：`data/us-megacap-earnings.json`
  - 修改：`public/calendar/GLOBAL_KEY.ics`
- 最近未来事件：
  - 2026-10-27 08:00：📊 [美股] 可口可乐（Coca-Cola，KO）财报发布：2026年9月
  - 2026-10-28 08:00：📊 [美股] 希捷科技（Seagate Technology，STX）财报发布：2026年9月
  - 2026-10-28 08:00：📊 [美股] 维萨（Visa，V）财报发布：2026年9月
  - 2026-10-29 08:00：🔴 [美股] FOMC 利率决议：10月会议声明与发布会
  - 2026-10-29 08:00：📊 [美股] 微软（Microsoft，MSFT）财报发布：2026年9月

### 2026-10-24 12:15 自动更新记录

- 触发来源：schedule
- Action 记录：https://github.com/AWENIAI/Financial-Calendar/actions/runs/40061599865
- 订阅文件：`public/calendar/GLOBAL_KEY.ics`
- 当前事件数：294
- 文件变化统计：1 file changed, 4 insertions(+), 4 deletions(-)
- 变化文件：
  - 修改：`data/us-megacap-earnings.json`
- 最近未来事件：
  - 2026-10-27 08:00：📊 [美股] 可口可乐（Coca-Cola，KO）财报发布：2026年9月
  - 2026-10-28 08:00：📊 [美股] 希捷科技（Seagate Technology，STX）财报发布：2026年9月
  - 2026-10-28 08:00：📊 [美股] 维萨（Visa，V）财报发布：2026年9月
  - 2026-10-29 08:00：🔴 [美股] FOMC 利率决议：10月会议声明与发布会
  - 2026-10-29 08:00：📊 [美股] 微软（Microsoft，MSFT）财报发布：2026年9月

### 2026-10-23 22:36 自动更新记录

- 触发来源：schedule
- Action 记录：https://github.com/AWENIAI/Financial-Calendar/actions/runs/39970935425
- 订阅文件：`public/calendar/GLOBAL_KEY.ics`
- 当前事件数：294
- 文件变化统计：3 files changed, 67 insertions(+), 40 deletions(-)
- 变化文件：
  - 修改：`data/cffex-position-watch.json`
  - 修改：`data/us-megacap-earnings.json`
  - 修改：`public/calendar/GLOBAL_KEY.ics`
- 最近未来事件：
  - 2026-10-27 08:00：📊 [美股] 可口可乐（Coca-Cola，KO）财报发布：2026年9月
  - 2026-10-28 08:00：📊 [美股] 希捷科技（Seagate Technology，STX）财报发布：2026年9月
  - 2026-10-28 08:00：📊 [美股] 维萨（Visa，V）财报发布：2026年9月
  - 2026-10-29 08:00：🔴 [美股] FOMC 利率决议：10月会议声明与发布会
  - 2026-10-29 08:00：📊 [美股] 微软（Microsoft，MSFT）财报发布：2026年9月

### 2026-10-23 12:25 自动更新记录

- 触发来源：schedule
- Action 记录：https://github.com/AWENIAI/Financial-Calendar/actions/runs/39900181449
- 订阅文件：`public/calendar/GLOBAL_KEY.ics`
- 当前事件数：293
- 文件变化统计：1 file changed, 3 insertions(+), 3 deletions(-)
- 变化文件：
  - 修改：`data/us-megacap-earnings.json`
- 最近未来事件：
  - 2026-10-23 21:45：🟠 [美股] 标普全球 PMI 初值：2026年10月
  - 2026-10-27 08:00：📊 [美股] 可口可乐（Coca-Cola，KO）财报发布：2026年9月
  - 2026-10-28 08:00：📊 [美股] 希捷科技（Seagate Technology，STX）财报发布：2026年9月
  - 2026-10-28 08:00：📊 [美股] 维萨（Visa，V）财报发布：2026年9月
  - 2026-10-29 08:00：🔴 [美股] FOMC 利率决议：10月会议声明与发布会

### 2026-10-22 22:50 自动更新记录

- 触发来源：schedule
- Action 记录：https://github.com/AWENIAI/Financial-Calendar/actions/runs/39799092833
- 订阅文件：`public/calendar/GLOBAL_KEY.ics`
- 当前事件数：293
- 文件变化统计：3 files changed, 84 insertions(+), 57 deletions(-)
- 变化文件：
  - 修改：`data/cffex-position-watch.json`
  - 修改：`data/us-megacap-earnings.json`
  - 修改：`public/calendar/GLOBAL_KEY.ics`
- 最近未来事件：
  - 2026-10-23 08:00：📊 [美股] 西部数据（Western Digital，WDC）财报发布：2026年9月
  - 2026-10-23 21:45：🟠 [美股] 标普全球 PMI 初值：2026年10月
  - 2026-10-27 08:00：📊 [美股] 可口可乐（Coca-Cola，KO）财报发布：2026年9月
  - 2026-10-28 08:00：📊 [美股] 希捷科技（Seagate Technology，STX）财报发布：2026年9月
  - 2026-10-28 08:00：📊 [美股] 维萨（Visa，V）财报发布：2026年9月

### 2026-10-21 22:49 自动更新记录

- 触发来源：schedule
- Action 记录：https://github.com/AWENIAI/Financial-Calendar/actions/runs/39620127717
- 订阅文件：`public/calendar/GLOBAL_KEY.ics`
- 当前事件数：292
- 文件变化统计：3 files changed, 250 insertions(+), 161 deletions(-)
- 变化文件：
  - 修改：`data/cffex-position-watch.json`
  - 修改：`data/us-megacap-earnings.json`
  - 修改：`public/calendar/GLOBAL_KEY.ics`
- 最近未来事件：
  - 2026-10-22 08:00：📊 [美股] Meta 平台（Meta Platforms，META）财报发布：2026年9月
  - 2026-10-22 08:00：📊 [美股] 泛林集团（Lam Research，LRCX）财报发布：2026年9月
  - 2026-10-22 08:00：📊 [美股] 特斯拉（Tesla，TSLA）财报发布：2026年9月
  - 2026-10-22 20:30：🟠 [美股] 初请失业金人数：2026-10-22 当周
  - 2026-10-23 08:00：📊 [美股] 西部数据（Western Digital，WDC）财报发布：2026年9月

### 2026-10-20 22:37 自动更新记录

- 触发来源：schedule
- Action 记录：https://github.com/AWENIAI/Financial-Calendar/actions/runs/39440874632
- 订阅文件：`public/calendar/GLOBAL_KEY.ics`
- 当前事件数：291
- 文件变化统计：3 files changed, 59 insertions(+), 32 deletions(-)
- 变化文件：
  - 修改：`data/cffex-position-watch.json`
  - 修改：`data/us-megacap-earnings.json`
  - 修改：`public/calendar/GLOBAL_KEY.ics`
- 最近未来事件：
  - 2026-10-21 08:00：🟠 [美股] VIX 期权到期日：10月标准到期
  - 2026-10-22 08:00：📊 [美股] Meta 平台（Meta Platforms，META）财报发布：2026年9月
  - 2026-10-22 08:00：📊 [美股] 泛林集团（Lam Research，LRCX）财报发布：2026年9月
  - 2026-10-22 08:00：📊 [美股] 特斯拉（Tesla，TSLA）财报发布：2026年9月
  - 2026-10-22 20:30：🟠 [美股] 初请失业金人数：2026-10-22 当周

### 2026-10-20 00:46 自动更新记录

- 触发来源：schedule
- Action 记录：https://github.com/AWENIAI/Financial-Calendar/actions/runs/39288039108
- 订阅文件：`public/calendar/GLOBAL_KEY.ics`
- 当前事件数：290
- 文件变化统计：3 files changed, 223 insertions(+), 151 deletions(-)
- 变化文件：
  - 修改：`data/cffex-position-watch.json`
  - 修改：`data/us-megacap-earnings.json`
  - 修改：`public/calendar/GLOBAL_KEY.ics`
- 最近未来事件：
  - 2026-10-21 08:00：🟠 [美股] VIX 期权到期日：10月标准到期
  - 2026-10-22 08:00：📊 [美股] Meta 平台（Meta Platforms，META）财报发布：2026年9月
  - 2026-10-22 08:00：📊 [美股] 泛林集团（Lam Research，LRCX）财报发布：2026年9月
  - 2026-10-22 08:00：📊 [美股] 特斯拉（Tesla，TSLA）财报发布：2026年9月
  - 2026-10-22 20:30：🟠 [美股] 初请失业金人数：2026-10-22 当周

### 2026-10-16 22:28 自动更新记录

- 触发来源：schedule
- Action 记录：https://github.com/AWENIAI/Financial-Calendar/actions/runs/38915989922
- 订阅文件：`public/calendar/GLOBAL_KEY.ics`
- 当前事件数：287
- 文件变化统计：3 files changed, 42 insertions(+), 15 deletions(-)
- 变化文件：
  - 修改：`data/cffex-position-watch.json`
  - 修改：`data/us-megacap-earnings.json`
  - 修改：`public/calendar/GLOBAL_KEY.ics`
- 最近未来事件：
  - 2026-10-17 08:00：🟠 [美股] 月度期权到期日：OPEX 风险窗口（10月月度期权）
  - 2026-10-21 08:00：🟠 [美股] VIX 期权到期日：10月标准到期
  - 2026-10-22 08:00：📊 [美股] Meta 平台（Meta Platforms，META）财报发布：2026年9月
  - 2026-10-22 08:00：📊 [美股] 泛林集团（Lam Research，LRCX）财报发布：2026年9月
  - 2026-10-22 08:00：📊 [美股] 特斯拉（Tesla，TSLA）财报发布：2026年9月

### 2026-10-16 12:11 自动更新记录

- 触发来源：schedule
- Action 记录：https://github.com/AWENIAI/Financial-Calendar/actions/runs/38849326865
- 订阅文件：`public/calendar/GLOBAL_KEY.ics`
- 当前事件数：286
- 文件变化统计：1 file changed, 2 insertions(+), 2 deletions(-)
- 变化文件：
  - 修改：`data/us-megacap-earnings.json`
- 最近未来事件：
  - 2026-10-16 20:30：🟠 [美股] 零售销售：2026年9月
  - 2026-10-16 22:00：🟠 [美股] 密歇根消费者信心与通胀预期：2026年10月初值
  - 2026-10-17 08:00：🟠 [美股] 月度期权到期日：OPEX 风险窗口（10月月度期权）
  - 2026-10-21 08:00：🟠 [美股] VIX 期权到期日：10月标准到期
  - 2026-10-22 08:00：📊 [美股] Meta 平台（Meta Platforms，META）财报发布：2026年9月

### 2026-10-15 22:37 自动更新记录

- 触发来源：schedule
- Action 记录：https://github.com/AWENIAI/Financial-Calendar/actions/runs/38753011664
- 订阅文件：`public/calendar/GLOBAL_KEY.ics`
- 当前事件数：286
- 文件变化统计：3 files changed, 39 insertions(+), 39 deletions(-)
- 变化文件：
  - 修改：`data/cffex-position-watch.json`
  - 修改：`data/us-megacap-earnings.json`
  - 修改：`public/calendar/GLOBAL_KEY.ics`
- 最近未来事件：
  - 2026-10-16 08:00：🟠 [美股] 指数期权 AM-settled 最后交易日提醒：10月 AM-settled 指数期权
  - 2026-10-16 08:00：🟠 [A股] 股指期货/期权月度交割日提醒：10月
  - 2026-10-16 20:30：🟠 [美股] 零售销售：2026年9月
  - 2026-10-16 22:00：🟠 [美股] 密歇根消费者信心与通胀预期：2026年10月初值
  - 2026-10-17 08:00：🟠 [美股] 月度期权到期日：OPEX 风险窗口（10月月度期权）

### 2026-10-14 22:50 自动更新记录

- 触发来源：schedule
- Action 记录：https://github.com/AWENIAI/Financial-Calendar/actions/runs/38584041269
- 订阅文件：`public/calendar/GLOBAL_KEY.ics`
- 当前事件数：285
- 文件变化统计：3 files changed, 82 insertions(+), 53 deletions(-)
- 变化文件：
  - 修改：`data/cffex-position-watch.json`
  - 修改：`data/us-megacap-earnings.json`
  - 修改：`public/calendar/GLOBAL_KEY.ics`
- 最近未来事件：
  - 2026-10-15 08:00：🟠 [美股] PPI 发布：2026年9月生产者价格指数
  - 2026-10-15 20:30：🟠 [美股] 初请失业金人数：2026-10-15 当周
  - 2026-10-16 08:00：🟠 [美股] 指数期权 AM-settled 最后交易日提醒：10月 AM-settled 指数期权
  - 2026-10-16 08:00：🟠 [A股] 股指期货/期权月度交割日提醒：10月
  - 2026-10-16 20:30：🟠 [美股] 零售销售：2026年9月

### 2026-10-14 01:18 自动更新记录

- 触发来源：schedule
- Action 记录：https://github.com/AWENIAI/Financial-Calendar/actions/runs/38437551646
- 订阅文件：`public/calendar/GLOBAL_KEY.ics`
- 当前事件数：284
- 文件变化统计：3 files changed, 151 insertions(+), 73 deletions(-)
- 变化文件：
  - 修改：`data/cffex-position-watch.json`
  - 修改：`data/us-megacap-earnings.json`
  - 修改：`public/calendar/GLOBAL_KEY.ics`
- 最近未来事件：
  - 2026-10-14 08:00：🔴 [美股] CPI 发布：2026年9月美国通胀数据
  - 2026-10-14 08:00：📊 [美股] 美国银行（Bank of America，BAC）财报发布：2026年9月
  - 2026-10-15 08:00：🟠 [美股] PPI 发布：2026年9月生产者价格指数
  - 2026-10-15 20:30：🟠 [美股] 初请失业金人数：2026-10-15 当周
  - 2026-10-16 08:00：🟠 [美股] 指数期权 AM-settled 最后交易日提醒：10月 AM-settled 指数期权

### 2026-10-13 03:34 自动更新记录

- 触发来源：schedule
- Action 记录：https://github.com/AWENIAI/Financial-Calendar/actions/runs/38298516751
- 订阅文件：`public/calendar/GLOBAL_KEY.ics`
- 当前事件数：282
- 文件变化统计：3 files changed, 126 insertions(+), 126 deletions(-)
- 变化文件：
  - 修改：`data/cffex-position-watch.json`
  - 修改：`data/us-megacap-earnings.json`
  - 修改：`public/calendar/GLOBAL_KEY.ics`
- 最近未来事件：
  - 2026-10-13 08:00：📊 [美股] 强生（Johnson & Johnson，JNJ）财报发布：2026年9月
  - 2026-10-13 08:00：📊 [美股] 摩根大通（JPMorgan Chase，JPM）财报发布：2026年9月
  - 2026-10-13 08:00：📊 [美股] 联合健康（UnitedHealth，UNH）财报发布：2026年9月
  - 2026-10-14 08:00：🔴 [美股] CPI 发布：2026年9月美国通胀数据
  - 2026-10-14 08:00：📊 [美股] 美国银行（Bank of America，BAC）财报发布：2026年9月

### 2026-10-10 00:48 自动更新记录

- 触发来源：schedule
- Action 记录：https://github.com/AWENIAI/Financial-Calendar/actions/runs/37961460441
- 订阅文件：`public/calendar/GLOBAL_KEY.ics`
- 当前事件数：280
- 文件变化统计：3 files changed, 284 insertions(+), 284 deletions(-)
- 变化文件：
  - 修改：`data/cffex-position-watch.json`
  - 修改：`data/us-megacap-earnings.json`
  - 修改：`public/calendar/GLOBAL_KEY.ics`
- 最近未来事件：
  - 2026-10-13 08:00：📊 [美股] 强生（Johnson & Johnson，JNJ）财报发布：2026年9月
  - 2026-10-13 08:00：📊 [美股] 摩根大通（JPMorgan Chase，JPM）财报发布：2026年9月
  - 2026-10-13 08:00：📊 [美股] 联合健康（UnitedHealth，UNH）财报发布：2026年9月
  - 2026-10-14 08:00：🔴 [美股] CPI 发布：2026年9月美国通胀数据
  - 2026-10-14 08:00：📊 [美股] 美国银行（Bank of America，BAC）财报发布：2026年9月

### 2026-10-09 01:08 自动更新记录

- 触发来源：schedule
- Action 记录：https://github.com/AWENIAI/Financial-Calendar/actions/runs/37814146190
- 订阅文件：`public/calendar/GLOBAL_KEY.ics`
- 当前事件数：279
- 文件变化统计：3 files changed, 254 insertions(+), 254 deletions(-)
- 变化文件：
  - 修改：`data/cffex-position-watch.json`
  - 修改：`data/us-megacap-earnings.json`
  - 修改：`public/calendar/GLOBAL_KEY.ics`
- 最近未来事件：
  - 2026-10-13 08:00：📊 [美股] 强生（Johnson & Johnson，JNJ）财报发布：2026年9月
  - 2026-10-13 08:00：📊 [美股] 摩根大通（JPMorgan Chase，JPM）财报发布：2026年9月
  - 2026-10-13 08:00：📊 [美股] 联合健康（UnitedHealth，UNH）财报发布：2026年9月
  - 2026-10-14 08:00：🔴 [美股] CPI 发布：2026年9月美国通胀数据
  - 2026-10-14 08:00：📊 [美股] 美国银行（Bank of America，BAC）财报发布：2026年9月

### 2026-10-08 01:10 自动更新记录

- 触发来源：schedule
- Action 记录：https://github.com/AWENIAI/Financial-Calendar/actions/runs/37656932490
- 订阅文件：`public/calendar/GLOBAL_KEY.ics`
- 当前事件数：278
- 文件变化统计：3 files changed, 139 insertions(+), 139 deletions(-)
- 变化文件：
  - 修改：`data/cffex-position-watch.json`
  - 修改：`data/us-megacap-earnings.json`
  - 修改：`public/calendar/GLOBAL_KEY.ics`
- 最近未来事件：
  - 2026-10-08 08:00：🟠 [美股] FOMC 会议纪要发布：9月会议纪要
  - 2026-10-08 20:30：🟠 [美股] 初请失业金人数：2026-10-08 当周
  - 2026-10-13 08:00：📊 [美股] 强生（Johnson & Johnson，JNJ）财报发布：2026年9月
  - 2026-10-13 08:00：📊 [美股] 摩根大通（JPMorgan Chase，JPM）财报发布：2026年9月
  - 2026-10-13 08:00：📊 [美股] 联合健康（UnitedHealth，UNH）财报发布：2026年9月

### 2026-10-07 00:27 自动更新记录

- 触发来源：schedule
- Action 记录：https://github.com/AWENIAI/Financial-Calendar/actions/runs/37495775596
- 订阅文件：`public/calendar/GLOBAL_KEY.ics`
- 当前事件数：278
- 文件变化统计：3 files changed, 134 insertions(+), 62 deletions(-)
- 变化文件：
  - 修改：`data/cffex-position-watch.json`
  - 修改：`data/us-megacap-earnings.json`
  - 修改：`public/calendar/GLOBAL_KEY.ics`
- 最近未来事件：
  - 2026-10-08 08:00：🟠 [美股] FOMC 会议纪要发布：9月会议纪要
  - 2026-10-08 20:30：🟠 [美股] 初请失业金人数：2026-10-08 当周
  - 2026-10-13 08:00：📊 [美股] 强生（Johnson & Johnson，JNJ）财报发布：2026年9月
  - 2026-10-13 08:00：📊 [美股] 摩根大通（JPMorgan Chase，JPM）财报发布：2026年9月
  - 2026-10-13 08:00：📊 [美股] 联合健康（UnitedHealth，UNH）财报发布：2026年9月

### 2026-10-06 03:01 自动更新记录

- 触发来源：schedule
- Action 记录：https://github.com/AWENIAI/Financial-Calendar/actions/runs/37360274381
- 订阅文件：`public/calendar/GLOBAL_KEY.ics`
- 当前事件数：277
- 文件变化统计：3 files changed, 57 insertions(+), 57 deletions(-)
- 变化文件：
  - 修改：`data/cffex-position-watch.json`
  - 修改：`data/us-megacap-earnings.json`
  - 修改：`public/calendar/GLOBAL_KEY.ics`
- 最近未来事件：
  - 2026-10-08 08:00：🟠 [美股] FOMC 会议纪要发布：9月会议纪要
  - 2026-10-08 20:30：🟠 [美股] 初请失业金人数：2026-10-08 当周
  - 2026-10-13 08:00：📊 [美股] 强生（Johnson & Johnson，JNJ）财报发布：2026年9月
  - 2026-10-13 08:00：📊 [美股] 摩根大通（JPMorgan Chase，JPM）财报发布：2026年9月
  - 2026-10-13 08:00：📊 [美股] 联合健康（UnitedHealth，UNH）财报发布：2026年9月

### 2026-10-03 12:59 自动更新记录

- 触发来源：schedule
- Action 记录：https://github.com/AWENIAI/Financial-Calendar/actions/runs/37098314533
- 订阅文件：`public/calendar/GLOBAL_KEY.ics`
- 当前事件数：271
- 文件变化统计：1 file changed, 1 insertion(+), 1 deletion(-)
- 变化文件：
  - 修改：`data/us-megacap-earnings.json`
- 最近未来事件：
  - 2026-10-05 22:00：🟠 [美股] ISM 服务业 PMI：2026年9月
  - 2026-10-08 08:00：🟠 [美股] FOMC 会议纪要发布：9月会议纪要
  - 2026-10-08 20:30：🟠 [美股] 初请失业金人数：2026-10-08 当周
  - 2026-10-13 08:00：📊 [美股] 强生（Johnson & Johnson，JNJ）财报发布：2026年9月
  - 2026-10-13 08:00：📊 [美股] 摩根大通（JPMorgan Chase，JPM）财报发布：2026年9月

### 2026-10-03 00:03 自动更新记录

- 触发来源：schedule
- Action 记录：https://github.com/AWENIAI/Financial-Calendar/actions/runs/37031269289
- 订阅文件：`public/calendar/GLOBAL_KEY.ics`
- 当前事件数：271
- 文件变化统计：3 files changed, 249 insertions(+), 177 deletions(-)
- 变化文件：
  - 修改：`data/cffex-position-watch.json`
  - 修改：`data/us-megacap-earnings.json`
  - 修改：`public/calendar/GLOBAL_KEY.ics`
- 最近未来事件：
  - 2026-10-05 22:00：🟠 [美股] ISM 服务业 PMI：2026年9月
  - 2026-10-08 08:00：🟠 [美股] FOMC 会议纪要发布：9月会议纪要
  - 2026-10-08 20:30：🟠 [美股] 初请失业金人数：2026-10-08 当周
  - 2026-10-13 08:00：📊 [美股] 强生（Johnson & Johnson，JNJ）财报发布：2026年9月
  - 2026-10-13 08:00：📊 [美股] 摩根大通（JPMorgan Chase，JPM）财报发布：2026年9月

### 2026-10-02 13:16 自动更新记录

- 触发来源：schedule
- Action 记录：https://github.com/AWENIAI/Financial-Calendar/actions/runs/36968157437
- 订阅文件：`public/calendar/GLOBAL_KEY.ics`
- 当前事件数：270
- 文件变化统计：1 file changed, 1 insertion(+), 1 deletion(-)
- 变化文件：
  - 修改：`data/us-megacap-earnings.json`
- 最近未来事件：
  - 2026-10-05 22:00：🟠 [美股] ISM 服务业 PMI：2026年9月
  - 2026-10-08 08:00：🟠 [美股] FOMC 会议纪要发布：9月会议纪要
  - 2026-10-08 20:30：🟠 [美股] 初请失业金人数：2026-10-08 当周
  - 2026-10-13 08:00：📊 [美股] 强生（Johnson & Johnson，JNJ）财报发布：2026年9月
  - 2026-10-13 08:00：📊 [美股] 摩根大通（JPMorgan Chase，JPM）财报发布：2026年9月

### 2026-10-02 00:50 自动更新记录

- 触发来源：schedule
- Action 记录：https://github.com/AWENIAI/Financial-Calendar/actions/runs/36894970921
- 订阅文件：`public/calendar/GLOBAL_KEY.ics`
- 当前事件数：270
- 文件变化统计：3 files changed, 123 insertions(+), 51 deletions(-)
- 变化文件：
  - 修改：`data/cffex-position-watch.json`
  - 修改：`data/us-megacap-earnings.json`
  - 修改：`public/calendar/GLOBAL_KEY.ics`
- 最近未来事件：
  - 2026-10-02 08:00：🔴 [美股] 非农就业：2026年9月 Employment Situation
  - 2026-10-05 22:00：🟠 [美股] ISM 服务业 PMI：2026年9月
  - 2026-10-08 08:00：🟠 [美股] FOMC 会议纪要发布：9月会议纪要
  - 2026-10-08 20:30：🟠 [美股] 初请失业金人数：2026-10-08 当周
  - 2026-10-13 08:00：📊 [美股] 强生（Johnson & Johnson，JNJ）财报发布：2026年9月

### 2026-09-30 00:18 自动更新记录

- 触发来源：schedule
- Action 记录：https://github.com/AWENIAI/Financial-Calendar/actions/runs/36596679398
- 订阅文件：`public/calendar/GLOBAL_KEY.ics`
- 当前事件数：268
- 文件变化统计：3 files changed, 256 insertions(+), 40 deletions(-)
- 变化文件：
  - 修改：`data/cffex-position-watch.json`
  - 修改：`data/us-megacap-earnings.json`
  - 修改：`public/calendar/GLOBAL_KEY.ics`
- 最近未来事件：
  - 2026-09-30 20:15：🟠 [美股] ADP 小非农：2026年9月私营就业报告
  - 2026-09-30 20:30：🟠 [美股] GDP 发布：2026年二季度第三次估算
  - 2026-10-01 08:00：📊 [美股] 美光科技（Micron，MU）财报发布：2026年8月
  - 2026-10-01 20:30：🟠 [美股] 初请失业金人数：2026-10-01 当周
  - 2026-10-01 22:00：🟠 [美股] ISM 制造业 PMI：2026年9月

### 2026-09-29 01:56 自动更新记录

- 触发来源：schedule
- Action 记录：https://github.com/AWENIAI/Financial-Calendar/actions/runs/36461584265
- 订阅文件：`public/calendar/GLOBAL_KEY.ics`
- 当前事件数：264
- 文件变化统计：3 files changed, 384 insertions(+), 24 deletions(-)
- 变化文件：
  - 修改：`data/cffex-position-watch.json`
  - 修改：`data/us-megacap-earnings.json`
  - 修改：`public/calendar/GLOBAL_KEY.ics`
- 最近未来事件：
  - 2026-09-29 08:00：🟠 [A股] 每月倒数第二个中国营业日：9月
  - 2026-09-29 08:00：🟠 [A股] A50 期货最后交易日：9月合约
  - 2026-09-29 08:00：🟠 [港股] 港股指数期货/期权月度到期提醒：9月
  - 2026-09-29 22:00：🟠 [美股] JOLTS 职位空缺：2026年8月
  - 2026-09-30 20:15：🟠 [美股] ADP 小非农：2026年9月私营就业报告

### 2026-09-26 12:39 自动更新记录

- 触发来源：schedule
- Action 记录：https://github.com/AWENIAI/Financial-Calendar/actions/runs/36218440265
- 订阅文件：`public/calendar/GLOBAL_KEY.ics`
- 当前事件数：254
- 文件变化统计：1 file changed, 1 insertion(+), 1 deletion(-)
- 变化文件：
  - 修改：`data/us-megacap-earnings.json`
- 最近未来事件：
  - 2026-09-29 08:00：🟠 [A股] 每月倒数第二个中国营业日：9月
  - 2026-09-29 08:00：🟠 [A股] A50 期货最后交易日：9月合约
  - 2026-09-29 08:00：🟠 [港股] 港股指数期货/期权月度到期提醒：9月
  - 2026-09-29 22:00：🟠 [美股] JOLTS 职位空缺：2026年8月
  - 2026-09-30 20:15：🟠 [美股] ADP 小非农：2026年9月私营就业报告

### 2026-09-25 22:56 自动更新记录

- 触发来源：schedule
- Action 记录：https://github.com/AWENIAI/Financial-Calendar/actions/runs/36150769663
- 订阅文件：`public/calendar/GLOBAL_KEY.ics`
- 当前事件数：254
- 文件变化统计：3 files changed, 17 insertions(+), 17 deletions(-)
- 变化文件：
  - 修改：`data/cffex-position-watch.json`
  - 修改：`data/us-megacap-earnings.json`
  - 修改：`public/calendar/GLOBAL_KEY.ics`
- 最近未来事件：
  - 2026-09-29 08:00：🟠 [A股] 每月倒数第二个中国营业日：9月
  - 2026-09-29 08:00：🟠 [A股] A50 期货最后交易日：9月合约
  - 2026-09-29 08:00：🟠 [港股] 港股指数期货/期权月度到期提醒：9月
  - 2026-09-29 22:00：🟠 [美股] JOLTS 职位空缺：2026年8月
  - 2026-09-30 20:15：🟠 [美股] ADP 小非农：2026年9月私营就业报告

### 2026-09-23 22:37 自动更新记录

- 触发来源：schedule
- Action 记录：https://github.com/AWENIAI/Financial-Calendar/actions/runs/35875486106
- 订阅文件：`public/calendar/GLOBAL_KEY.ics`
- 当前事件数：253
- 文件变化统计：3 files changed, 43 insertions(+), 16 deletions(-)
- 变化文件：
  - 修改：`data/cffex-position-watch.json`
  - 修改：`data/us-megacap-earnings.json`
  - 修改：`public/calendar/GLOBAL_KEY.ics`
- 最近未来事件：
  - 2026-09-24 20:30：🟠 [美股] 初请失业金人数：2026-09-24 当周
  - 2026-09-25 08:00：📊 [美股] 好市多（Costco，COST）财报发布：2026年8月
  - 2026-09-25 20:30：🔴 [美股] PCE 发布：2026年8月个人消费支出物价
  - 2026-09-25 22:00：🟠 [美股] 密歇根消费者信心与通胀预期：2026年9月终值
  - 2026-09-29 08:00：🟠 [A股] 每月倒数第二个中国营业日：9月

### 2026-09-22 22:19 自动更新记录

- 触发来源：schedule
- Action 记录：https://github.com/AWENIAI/Financial-Calendar/actions/runs/35739343897
- 订阅文件：`public/calendar/GLOBAL_KEY.ics`
- 当前事件数：252
- 文件变化统计：3 files changed, 41 insertions(+), 14 deletions(-)
- 变化文件：
  - 修改：`data/cffex-position-watch.json`
  - 修改：`data/us-megacap-earnings.json`
  - 修改：`public/calendar/GLOBAL_KEY.ics`
- 最近未来事件：
  - 2026-09-23 21:45：🟠 [美股] 标普全球 PMI 初值：2026年9月
  - 2026-09-24 20:30：🟠 [美股] 初请失业金人数：2026-09-24 当周
  - 2026-09-25 08:00：📊 [美股] 好市多（Costco，COST）财报发布：2026年8月
  - 2026-09-25 20:30：🔴 [美股] PCE 发布：2026年8月个人消费支出物价
  - 2026-09-25 22:00：🟠 [美股] 密歇根消费者信心与通胀预期：2026年9月终值

### 2026-09-22 00:09 自动更新记录

- 触发来源：schedule
- Action 记录：https://github.com/AWENIAI/Financial-Calendar/actions/runs/35623751186
- 订阅文件：`public/calendar/GLOBAL_KEY.ics`
- 当前事件数：251
- 文件变化统计：3 files changed, 93 insertions(+), 21 deletions(-)
- 变化文件：
  - 修改：`data/cffex-position-watch.json`
  - 修改：`data/us-megacap-earnings.json`
  - 修改：`public/calendar/GLOBAL_KEY.ics`
- 最近未来事件：
  - 2026-09-23 21:45：🟠 [美股] 标普全球 PMI 初值：2026年9月
  - 2026-09-24 20:30：🟠 [美股] 初请失业金人数：2026-09-24 当周
  - 2026-09-25 08:00：📊 [美股] 好市多（Costco，COST）财报发布：2026年8月
  - 2026-09-25 20:30：🔴 [美股] PCE 发布：2026年8月个人消费支出物价
  - 2026-09-25 22:00：🟠 [美股] 密歇根消费者信心与通胀预期：2026年9月终值

### 2026-09-18 22:03 自动更新记录

- 触发来源：schedule
- Action 记录：https://github.com/AWENIAI/Financial-Calendar/actions/runs/35353803667
- 订阅文件：`public/calendar/GLOBAL_KEY.ics`
- 当前事件数：248
- 文件变化统计：3 files changed, 47 insertions(+), 20 deletions(-)
- 变化文件：
  - 修改：`data/cffex-position-watch.json`
  - 修改：`data/us-megacap-earnings.json`
  - 修改：`public/calendar/GLOBAL_KEY.ics`
- 最近未来事件：
  - 2026-09-19 08:00：🟠 [美股] 月度期权到期日：OPEX 风险窗口（9月月度期权）
  - 2026-09-23 21:45：🟠 [美股] 标普全球 PMI 初值：2026年9月
  - 2026-09-24 20:30：🟠 [美股] 初请失业金人数：2026-09-24 当周
  - 2026-09-25 08:00：📊 [美股] 好市多（Costco，COST）财报发布：2026年8月
  - 2026-09-25 20:30：🔴 [美股] PCE 发布：2026年8月个人消费支出物价

### 2026-09-17 22:36 自动更新记录

- 触发来源：schedule
- Action 记录：https://github.com/AWENIAI/Financial-Calendar/actions/runs/35234659770
- 订阅文件：`public/calendar/GLOBAL_KEY.ics`
- 当前事件数：247
- 文件变化统计：3 files changed, 111 insertions(+), 12 deletions(-)
- 变化文件：
  - 修改：`data/cffex-position-watch.json`
  - 修改：`data/us-megacap-earnings.json`
  - 修改：`public/calendar/GLOBAL_KEY.ics`
- 最近未来事件：
  - 2026-09-18 08:00：🟠 [美股] 指数期权 AM-settled 最后交易日提醒：9月 AM-settled 指数期权
  - 2026-09-18 08:00：🟠 [A股] 股指期货/期权月度交割日提醒：9月
  - 2026-09-19 08:00：🟠 [美股] 月度期权到期日：OPEX 风险窗口（9月月度期权）
  - 2026-09-23 21:45：🟠 [美股] 标普全球 PMI 初值：2026年9月
  - 2026-09-24 20:30：🟠 [美股] 初请失业金人数：2026-09-24 当周

### 2026-09-16 22:32 自动更新记录

- 触发来源：schedule
- Action 记录：https://github.com/AWENIAI/Financial-Calendar/actions/runs/35109175008
- 订阅文件：`public/calendar/GLOBAL_KEY.ics`
- 当前事件数：245
- 文件变化统计：3 files changed, 42 insertions(+), 15 deletions(-)
- 变化文件：
  - 修改：`data/cffex-position-watch.json`
  - 修改：`data/us-megacap-earnings.json`
  - 修改：`public/calendar/GLOBAL_KEY.ics`
- 最近未来事件：
  - 2026-09-17 08:00：🔴 [美股] FOMC 利率决议：9月会议声明与发布会
  - 2026-09-17 20:30：🟠 [美股] 零售销售：2026年8月
  - 2026-09-17 20:30：🟠 [美股] 初请失业金人数：2026-09-17 当周
  - 2026-09-18 08:00：🟠 [美股] 指数期权 AM-settled 最后交易日提醒：9月 AM-settled 指数期权
  - 2026-09-18 08:00：🟠 [A股] 股指期货/期权月度交割日提醒：9月

### 2026-09-15 22:36 自动更新记录

- 触发来源：schedule
- Action 记录：https://github.com/AWENIAI/Financial-Calendar/actions/runs/34982699184
- 订阅文件：`public/calendar/GLOBAL_KEY.ics`
- 当前事件数：244
- 文件变化统计：3 files changed, 42 insertions(+), 15 deletions(-)
- 变化文件：
  - 修改：`data/cffex-position-watch.json`
  - 修改：`data/us-megacap-earnings.json`
  - 修改：`public/calendar/GLOBAL_KEY.ics`
- 最近未来事件：
  - 2026-09-16 08:00：🟠 [美股] VIX 期权到期日：9月标准到期
  - 2026-09-17 08:00：🔴 [美股] FOMC 利率决议：9月会议声明与发布会
  - 2026-09-17 20:30：🟠 [美股] 零售销售：2026年8月
  - 2026-09-17 20:30：🟠 [美股] 初请失业金人数：2026-09-17 当周
  - 2026-09-18 08:00：🟠 [美股] 指数期权 AM-settled 最后交易日提醒：9月 AM-settled 指数期权

### 2026-09-15 00:07 自动更新记录

- 触发来源：schedule
- Action 记录：https://github.com/AWENIAI/Financial-Calendar/actions/runs/34866529885
- 订阅文件：`public/calendar/GLOBAL_KEY.ics`
- 当前事件数：243
- 文件变化统计：3 files changed, 12 insertions(+), 12 deletions(-)
- 变化文件：
  - 修改：`data/cffex-position-watch.json`
  - 修改：`data/us-megacap-earnings.json`
  - 修改：`public/calendar/GLOBAL_KEY.ics`
- 最近未来事件：
  - 2026-09-16 08:00：🟠 [美股] VIX 期权到期日：9月标准到期
  - 2026-09-17 08:00：🔴 [美股] FOMC 利率决议：9月会议声明与发布会
  - 2026-09-17 20:30：🟠 [美股] 零售销售：2026年8月
  - 2026-09-17 20:30：🟠 [美股] 初请失业金人数：2026-09-17 当周
  - 2026-09-18 08:00：🟠 [美股] 指数期权 AM-settled 最后交易日提醒：9月 AM-settled 指数期权

### 2026-09-12 12:15 自动更新记录

- 触发来源：schedule
- Action 记录：https://github.com/AWENIAI/Financial-Calendar/actions/runs/34672494304
- 订阅文件：`public/calendar/GLOBAL_KEY.ics`
- 当前事件数：239
- 文件变化统计：1 file changed, 1 insertion(+), 1 deletion(-)
- 变化文件：
  - 修改：`data/us-megacap-earnings.json`
- 最近未来事件：
  - 2026-09-16 08:00：🟠 [美股] VIX 期权到期日：9月标准到期
  - 2026-09-17 08:00：🔴 [美股] FOMC 利率决议：9月会议声明与发布会
  - 2026-09-17 20:30：🟠 [美股] 零售销售：2026年8月
  - 2026-09-17 20:30：🟠 [美股] 初请失业金人数：2026-09-17 当周
  - 2026-09-18 08:00：🟠 [美股] 指数期权 AM-settled 最后交易日提醒：9月 AM-settled 指数期权

### 2026-09-11 22:00 自动更新记录

- 触发来源：schedule
- Action 记录：https://github.com/AWENIAI/Financial-Calendar/actions/runs/34607518615
- 订阅文件：`public/calendar/GLOBAL_KEY.ics`
- 当前事件数：239
- 文件变化统计：3 files changed, 32 insertions(+), 5 deletions(-)
- 变化文件：
  - 修改：`data/cffex-position-watch.json`
  - 修改：`data/us-megacap-earnings.json`
  - 修改：`public/calendar/GLOBAL_KEY.ics`
- 最近未来事件：
  - 2026-09-16 08:00：🟠 [美股] VIX 期权到期日：9月标准到期
  - 2026-09-17 08:00：🔴 [美股] FOMC 利率决议：9月会议声明与发布会
  - 2026-09-17 20:30：🟠 [美股] 零售销售：2026年8月
  - 2026-09-17 20:30：🟠 [美股] 初请失业金人数：2026-09-17 当周
  - 2026-09-18 08:00：🟠 [美股] 指数期权 AM-settled 最后交易日提醒：9月 AM-settled 指数期权

### 2026-09-10 22:01 自动更新记录

- 触发来源：schedule
- Action 记录：https://github.com/AWENIAI/Financial-Calendar/actions/runs/34486259251
- 订阅文件：`public/calendar/GLOBAL_KEY.ics`
- 当前事件数：238
- 文件变化统计：3 files changed, 11 insertions(+), 11 deletions(-)
- 变化文件：
  - 修改：`data/cffex-position-watch.json`
  - 修改：`data/us-megacap-earnings.json`
  - 修改：`public/calendar/GLOBAL_KEY.ics`
- 最近未来事件：
  - 2026-09-11 08:00：📊 [美股] 甲骨文（Oracle，ORCL）财报发布：2026年8月
  - 2026-09-11 08:00：🔴 [美股] CPI 发布：2026年8月美国通胀数据
  - 2026-09-11 22:00：🟠 [美股] 密歇根消费者信心与通胀预期：2026年9月初值
  - 2026-09-16 08:00：🟠 [美股] VIX 期权到期日：9月标准到期
  - 2026-09-17 08:00：🔴 [美股] FOMC 利率决议：9月会议声明与发布会

### 2026-09-09 22:06 自动更新记录

- 触发来源：schedule
- Action 记录：https://github.com/AWENIAI/Financial-Calendar/actions/runs/34361409276
- 订阅文件：`public/calendar/GLOBAL_KEY.ics`
- 当前事件数：237
- 文件变化统计：3 files changed, 36 insertions(+), 9 deletions(-)
- 变化文件：
  - 修改：`data/cffex-position-watch.json`
  - 修改：`data/us-megacap-earnings.json`
  - 修改：`public/calendar/GLOBAL_KEY.ics`
- 最近未来事件：
  - 2026-09-10 08:00：🟠 [美股] PPI 发布：2026年8月生产者价格指数
  - 2026-09-10 20:30：🟠 [美股] 初请失业金人数：2026-09-10 当周
  - 2026-09-11 08:00：📊 [美股] 甲骨文（Oracle，ORCL）财报发布：2026年8月
  - 2026-09-11 08:00：🔴 [美股] CPI 发布：2026年8月美国通胀数据
  - 2026-09-11 22:00：🟠 [美股] 密歇根消费者信心与通胀预期：2026年9月初值

### 2026-09-08 22:04 自动更新记录

- 触发来源：schedule
- Action 记录：https://github.com/AWENIAI/Financial-Calendar/actions/runs/34235870254
- 订阅文件：`public/calendar/GLOBAL_KEY.ics`
- 当前事件数：236
- 文件变化统计：3 files changed, 33 insertions(+), 6 deletions(-)
- 变化文件：
  - 修改：`data/cffex-position-watch.json`
  - 修改：`data/us-megacap-earnings.json`
  - 修改：`public/calendar/GLOBAL_KEY.ics`
- 最近未来事件：
  - 2026-09-10 08:00：🟠 [美股] PPI 发布：2026年8月生产者价格指数
  - 2026-09-10 20:30：🟠 [美股] 初请失业金人数：2026-09-10 当周
  - 2026-09-11 08:00：📊 [美股] 甲骨文（Oracle，ORCL）财报发布：2026年8月
  - 2026-09-11 08:00：🔴 [美股] CPI 发布：2026年8月美国通胀数据
  - 2026-09-11 22:00：🟠 [美股] 密歇根消费者信心与通胀预期：2026年9月初值

### 2026-09-07 23:27 自动更新记录

- 触发来源：schedule
- Action 记录：https://github.com/AWENIAI/Financial-Calendar/actions/runs/34138395934
- 订阅文件：`public/calendar/GLOBAL_KEY.ics`
- 当前事件数：235
- 文件变化统计：3 files changed, 170 insertions(+), 4 deletions(-)
- 变化文件：
  - 修改：`data/cffex-position-watch.json`
  - 修改：`data/us-megacap-earnings.json`
  - 修改：`public/calendar/GLOBAL_KEY.ics`
- 最近未来事件：
  - 2026-09-10 08:00：🟠 [美股] PPI 发布：2026年8月生产者价格指数
  - 2026-09-10 20:30：🟠 [美股] 初请失业金人数：2026-09-10 当周
  - 2026-09-11 08:00：📊 [美股] 甲骨文（Oracle，ORCL）财报发布：2026年8月
  - 2026-09-11 08:00：🔴 [美股] CPI 发布：2026年8月美国通胀数据
  - 2026-09-11 22:00：🟠 [美股] 密歇根消费者信心与通胀预期：2026年9月初值

### 2026-09-05 12:05 自动更新记录

- 触发来源：schedule
- Action 记录：https://github.com/AWENIAI/Financial-Calendar/actions/runs/33943594767
- 订阅文件：`public/calendar/GLOBAL_KEY.ics`
- 当前事件数：234
- 文件变化统计：1 file changed, 1 insertion(+), 1 deletion(-)
- 变化文件：
  - 修改：`data/us-megacap-earnings.json`
- 最近未来事件：
  - 2026-09-10 08:00：🟠 [美股] PPI 发布：2026年8月生产者价格指数
  - 2026-09-10 20:30：🟠 [美股] 初请失业金人数：2026-09-10 当周
  - 2026-09-11 08:00：📊 [美股] 甲骨文（Oracle，ORCL）财报发布：2026年8月
  - 2026-09-11 08:00：🔴 [美股] CPI 发布：2026年8月美国通胀数据
  - 2026-09-11 22:00：🟠 [美股] 密歇根消费者信心与通胀预期：2026年9月初值

### 2026-09-04 21:57 自动更新记录

- 触发来源：schedule
- Action 记录：https://github.com/AWENIAI/Financial-Calendar/actions/runs/33880872003
- 订阅文件：`public/calendar/GLOBAL_KEY.ics`
- 当前事件数：234
- 文件变化统计：3 files changed, 227 insertions(+), 34 deletions(-)
- 变化文件：
  - 修改：`data/cffex-position-watch.json`
  - 修改：`data/us-megacap-earnings.json`
  - 修改：`public/calendar/GLOBAL_KEY.ics`
- 最近未来事件：
  - 2026-09-10 08:00：🟠 [美股] PPI 发布：2026年8月生产者价格指数
  - 2026-09-10 20:30：🟠 [美股] 初请失业金人数：2026-09-10 当周
  - 2026-09-11 08:00：📊 [美股] 甲骨文（Oracle，ORCL）财报发布：2026年8月
  - 2026-09-11 08:00：🔴 [美股] CPI 发布：2026年8月美国通胀数据
  - 2026-09-11 22:00：🟠 [美股] 密歇根消费者信心与通胀预期：2026年9月初值

### 2026-09-04 12:10 自动更新记录

- 触发来源：schedule
- Action 记录：https://github.com/AWENIAI/Financial-Calendar/actions/runs/33835716237
- 订阅文件：`public/calendar/GLOBAL_KEY.ics`
- 当前事件数：233
- 文件变化统计：1 file changed, 1 insertion(+), 1 deletion(-)
- 变化文件：
  - 修改：`data/us-megacap-earnings.json`
- 最近未来事件：
  - 2026-09-08 08:00：📊 [美股] 甲骨文（Oracle，ORCL）财报发布：2026年8月
  - 2026-09-10 08:00：🟠 [美股] PPI 发布：2026年8月生产者价格指数
  - 2026-09-10 20:30：🟠 [美股] 初请失业金人数：2026-09-10 当周
  - 2026-09-11 08:00：🔴 [美股] CPI 发布：2026年8月美国通胀数据
  - 2026-09-11 22:00：🟠 [美股] 密歇根消费者信心与通胀预期：2026年9月初值

### 2026-09-03 22:04 自动更新记录

- 触发来源：schedule
- Action 记录：https://github.com/AWENIAI/Financial-Calendar/actions/runs/33764618571
- 订阅文件：`public/calendar/GLOBAL_KEY.ics`
- 当前事件数：233
- 文件变化统计：3 files changed, 206 insertions(+), 11 deletions(-)
- 变化文件：
  - 修改：`data/cffex-position-watch.json`
  - 修改：`data/us-megacap-earnings.json`
  - 修改：`public/calendar/GLOBAL_KEY.ics`
- 最近未来事件：
  - 2026-09-04 08:00：🔴 [美股] 非农就业：2026年8月 Employment Situation
  - 2026-09-08 08:00：📊 [美股] 甲骨文（Oracle，ORCL）财报发布：2026年8月
  - 2026-09-10 08:00：🟠 [美股] PPI 发布：2026年8月生产者价格指数
  - 2026-09-10 20:30：🟠 [美股] 初请失业金人数：2026-09-10 当周
  - 2026-09-11 08:00：🔴 [美股] CPI 发布：2026年8月美国通胀数据

### 2026-09-02 22:35 自动更新记录

- 触发来源：local
- Action 记录：本地运行
- 订阅文件：`public/calendar/GLOBAL_KEY.ics`
- 当前事件数：232
- 文件变化统计：2 files changed, 99 insertions(+), 99 deletions(-)
- 变化文件：
  - 修改：`public/calendar/GLOBAL_KEY.ics`
  - 修改：`scripts/risk-calendar/generate-risk-calendar.mjs`
- 最近未来事件：
  - 2026-09-03 08:00：📊 [美股] 博通（Broadcom，AVGO）财报发布：2026年7月
  - 2026-09-03 20:30：🟠 [美股] 初请失业金人数：2026-09-03 当周
  - 2026-09-03 22:00：🟠 [美股] ISM 服务业 PMI：2026年8月
  - 2026-09-04 08:00：🔴 [美股] 非农就业：2026年8月 Employment Situation
  - 2026-09-08 08:00：📊 [美股] 甲骨文（Oracle，ORCL）财报发布：2026年8月

### 2026-09-02 22:30 自动更新记录

- 触发来源：local
- Action 记录：本地运行
- 订阅文件：`public/calendar/GLOBAL_KEY.ics`
- 当前事件数：232
- 文件变化统计：3 files changed, 1314 insertions(+), 12 deletions(-)
- 变化文件：
  - 修改：`data/fixed-events-2026.json`
  - 修改：`public/calendar/GLOBAL_KEY.ics`
  - 修改：`scripts/risk-calendar/generate-risk-calendar.mjs`
- 最近未来事件：
  - 2026-09-03 08:00：📊 [美股] 博通（Broadcom，AVGO）财报发布：2026年7月
  - 2026-09-03 20:30：🟠 [美股] 初请失业金人数：2026-09-03 当周
  - 2026-09-03 22:00：🟠 [美股] ISM 服务业 PMI：2026年8月
  - 2026-09-04 08:00：🔴 [美股] 非农就业：2026年8月 Employment Situation
  - 2026-09-08 08:00：📊 [美股] 甲骨文（Oracle，ORCL）财报发布：2026年8月

### 2026-09-02 22:01 自动更新记录

- 触发来源：schedule
- Action 记录：https://github.com/AWENIAI/Financial-Calendar/actions/runs/33639364481
- 订阅文件：`public/calendar/GLOBAL_KEY.ics`
- 当前事件数：173
- 文件变化统计：3 files changed, 35 insertions(+), 8 deletions(-)
- 变化文件：
  - 修改：`data/cffex-position-watch.json`
  - 修改：`data/us-megacap-earnings.json`
  - 修改：`public/calendar/GLOBAL_KEY.ics`
- 最近未来事件：
  - 2026-09-03 08:00：📊 [美股] 博通（Broadcom，AVGO）财报发布：2026年7月
  - 2026-09-04 08:00：🔴 [美股] 非农就业：2026年8月 Employment Situation
  - 2026-09-08 08:00：📊 [美股] 甲骨文（Oracle，ORCL）财报发布：2026年8月
  - 2026-09-10 08:00：🟠 [美股] PPI 发布：2026年8月生产者价格指数
  - 2026-09-11 08:00：🔴 [美股] CPI 发布：2026年8月美国通胀数据

### 2026-09-01 22:28 自动更新记录

- 触发来源：schedule
- Action 记录：https://github.com/AWENIAI/Financial-Calendar/actions/runs/33519646975
- 订阅文件：`public/calendar/GLOBAL_KEY.ics`
- 当前事件数：172
- 文件变化统计：3 files changed, 35 insertions(+), 8 deletions(-)
- 变化文件：
  - 修改：`data/cffex-position-watch.json`
  - 修改：`data/us-megacap-earnings.json`
  - 修改：`public/calendar/GLOBAL_KEY.ics`
- 最近未来事件：
  - 2026-09-03 08:00：📊 [美股] 博通（Broadcom，AVGO）财报发布：2026年7月
  - 2026-09-04 08:00：🔴 [美股] 非农就业：2026年8月 Employment Situation
  - 2026-09-08 08:00：📊 [美股] 甲骨文（Oracle，ORCL）财报发布：2026年8月
  - 2026-09-10 08:00：🟠 [美股] PPI 发布：2026年8月生产者价格指数
  - 2026-09-11 08:00：🔴 [美股] CPI 发布：2026年8月美国通胀数据

### 2026-09-01 01:21 自动更新记录

- 触发来源：schedule
- Action 记录：https://github.com/AWENIAI/Financial-Calendar/actions/runs/33419109422
- 订阅文件：`public/calendar/GLOBAL_KEY.ics`
- 当前事件数：171
- 文件变化统计：3 files changed, 64 insertions(+), 64 deletions(-)
- 变化文件：
  - 修改：`data/cffex-position-watch.json`
  - 修改：`data/us-megacap-earnings.json`
  - 修改：`public/calendar/GLOBAL_KEY.ics`
- 最近未来事件：
  - 2026-09-03 08:00：📊 [美股] 博通（Broadcom，AVGO）财报发布：2026年7月
  - 2026-09-04 08:00：🔴 [美股] 非农就业：2026年8月 Employment Situation
  - 2026-09-08 08:00：📊 [美股] 甲骨文（Oracle，ORCL）财报发布：2026年8月
  - 2026-09-10 08:00：🟠 [美股] PPI 发布：2026年8月生产者价格指数
  - 2026-09-11 08:00：🔴 [美股] CPI 发布：2026年8月美国通胀数据

### 2026-08-29 14:49 自动更新记录

- 触发来源：schedule
- Action 记录：https://github.com/AWENIAI/Financial-Calendar/actions/runs/33239375920
- 订阅文件：`public/calendar/GLOBAL_KEY.ics`
- 当前事件数：170
- 文件变化统计：1 file changed, 1 insertion(+), 1 deletion(-)
- 变化文件：
  - 修改：`data/us-megacap-earnings.json`
- 最近未来事件：
  - 2026-08-31 08:00：🟠 [A股] A股中报披露截止窗口：业绩与公告风险
  - 2026-09-03 08:00：📊 [美股] 博通（Broadcom，AVGO）财报发布：2026年7月
  - 2026-09-04 08:00：🔴 [美股] 非农就业：2026年8月 Employment Situation
  - 2026-09-08 08:00：📊 [美股] 甲骨文（Oracle，ORCL）财报发布：2026年8月
  - 2026-09-10 08:00：🟠 [美股] PPI 发布：2026年8月生产者价格指数

### 2026-08-29 05:04 自动更新记录

- 触发来源：schedule
- Action 记录：https://github.com/AWENIAI/Financial-Calendar/actions/runs/33210888242
- 订阅文件：`public/calendar/GLOBAL_KEY.ics`
- 当前事件数：170
- 文件变化统计：3 files changed, 3 insertions(+), 3 deletions(-)
- 变化文件：
  - 修改：`data/cffex-position-watch.json`
  - 修改：`data/us-megacap-earnings.json`
  - 修改：`public/calendar/GLOBAL_KEY.ics`
- 最近未来事件：
  - 2026-08-31 08:00：🟠 [A股] A股中报披露截止窗口：业绩与公告风险
  - 2026-09-03 08:00：📊 [美股] 博通（Broadcom，AVGO）财报发布：2026年7月
  - 2026-09-04 08:00：🔴 [美股] 非农就业：2026年8月 Employment Situation
  - 2026-09-08 08:00：📊 [美股] 甲骨文（Oracle，ORCL）财报发布：2026年8月
  - 2026-09-10 08:00：🟠 [美股] PPI 发布：2026年8月生产者价格指数

### 2026-08-28 22:40 自动更新记录

- 触发来源：workflow_dispatch
- Action 记录：https://github.com/AWENIAI/Financial-Calendar/actions/runs/33181305641
- 订阅文件：`public/calendar/GLOBAL_KEY.ics`
- 当前事件数：170
- 文件变化统计：3 files changed, 22 insertions(+), 22 deletions(-)
- 变化文件：
  - 修改：`data/cffex-position-watch.json`
  - 修改：`data/us-megacap-earnings.json`
  - 修改：`public/calendar/GLOBAL_KEY.ics`
- 最近未来事件：
  - 2026-08-31 08:00：🟠 [A股] A股中报披露截止窗口：业绩与公告风险
  - 2026-09-03 08:00：📊 [美股] 博通（Broadcom，AVGO）财报发布：2026年7月
  - 2026-09-04 08:00：🔴 [美股] 非农就业：2026年8月 Employment Situation
  - 2026-09-08 08:00：📊 [美股] 甲骨文（Oracle，ORCL）财报发布：2026年8月
  - 2026-09-10 08:00：🟠 [美股] PPI 发布：2026年8月生产者价格指数

### 2026-08-28 22:39 自动更新记录

- 触发来源：local
- Action 记录：本地运行
- 订阅文件：`public/calendar/GLOBAL_KEY.ics`
- 当前事件数：170
- 文件变化统计：2 files changed, 193 insertions(+)
- 变化文件：
  - 修改：`data/cffex-position-watch.json`
  - 修改：`public/calendar/GLOBAL_KEY.ics`
- 最近未来事件：
  - 2026-08-31 08:00：🟠 [A股] A股中报披露截止窗口：业绩与公告风险
  - 2026-09-03 08:00：📊 [美股] 博通（Broadcom，AVGO）财报发布：2026年7月
  - 2026-09-04 08:00：🔴 [美股] 非农就业：2026年8月 Employment Situation
  - 2026-09-08 08:00：📊 [美股] 甲骨文（Oracle，ORCL）财报发布：2026年8月
  - 2026-09-10 08:00：🟠 [美股] PPI 发布：2026年8月生产者价格指数

### 2026-08-28 19:04 自动更新记录

- 触发来源：schedule
- Action 记录：https://github.com/AWENIAI/Financial-Calendar/actions/runs/33165716305
- 订阅文件：`public/calendar/GLOBAL_KEY.ics`
- 当前事件数：169
- 文件变化统计：1 file changed, 1 insertion(+), 1 deletion(-)
- 变化文件：
  - 修改：`data/us-megacap-earnings.json`
- 最近未来事件：
  - 2026-08-31 08:00：🟠 [A股] A股中报披露截止窗口：业绩与公告风险
  - 2026-09-03 08:00：📊 [美股] 博通（Broadcom，AVGO）财报发布：2026年7月
  - 2026-09-04 08:00：🔴 [美股] 非农就业：2026年8月 Employment Situation
  - 2026-09-08 08:00：📊 [美股] 甲骨文（Oracle，ORCL）财报发布：2026年8月
  - 2026-09-10 08:00：🟠 [美股] PPI 发布：2026年8月生产者价格指数

### 2026-08-28 04:06 自动更新记录

- 触发来源：schedule
- Action 记录：https://github.com/AWENIAI/Financial-Calendar/actions/runs/33111654233
- 订阅文件：`public/calendar/GLOBAL_KEY.ics`
- 当前事件数：169
- 文件变化统计：3 files changed, 27 insertions(+), 25 deletions(-)
- 变化文件：
  - 修改：`data/cffex-position-watch.json`
  - 修改：`data/us-megacap-earnings.json`
  - 修改：`public/calendar/GLOBAL_KEY.ics`
- 最近未来事件：
  - 2026-08-28 08:00：🟠 [A股] 每月倒数第二个中国营业日：8月
  - 2026-08-28 08:00：🟠 [A股] A50 期货最后交易日：8月合约
  - 2026-08-28 08:00：🟠 [港股] 港股指数期货/期权月度到期提醒：8月
  - 2026-08-31 08:00：🟠 [A股] A股中报披露截止窗口：业绩与公告风险
  - 2026-09-03 08:00：📊 [美股] 博通（Broadcom，AVGO）财报发布：2026年7月

### 2026-08-27 20:25 自动更新记录

- 触发来源：local
- Action 记录：本地运行
- 订阅文件：`public/calendar/GLOBAL_KEY.ics`
- 当前事件数：169
- 文件变化统计：2 files changed, 8 insertions(+), 55 deletions(-)
- 变化文件：
  - 修改：`public/calendar/GLOBAL_KEY.ics`
  - 修改：`scripts/risk-calendar/generate-risk-calendar.mjs`
- 最近未来事件：
  - 2026-08-28 08:00：🟠 [A股] 每月倒数第二个中国营业日：8月
  - 2026-08-28 08:00：🟠 [A股] A50 期货最后交易日：8月合约
  - 2026-08-28 08:00：🟠 [港股] 港股指数期货/期权月度到期提醒：8月
  - 2026-08-31 08:00：🟠 [A股] A股中报披露截止窗口：业绩与公告风险
  - 2026-09-03 08:00：📊 [美股] 博通（Broadcom，AVGO）财报发布：2026年7月

### 2026-08-27 20:15 自动更新记录

- 触发来源：local
- Action 记录：本地运行
- 订阅文件：`public/calendar/GLOBAL_KEY.ics`
- 当前事件数：169
- 文件变化统计：2 files changed, 54 insertions(+), 18 deletions(-)
- 变化文件：
  - 修改：`data/cffex-position-watch.json`
  - 修改：`public/calendar/GLOBAL_KEY.ics`
- 最近未来事件：
  - 2026-08-28 08:00：🟠 [A股] 每月倒数第二个中国营业日：8月
  - 2026-08-28 08:00：🟠 [A股] A50 期货最后交易日：8月合约
  - 2026-08-28 08:00：🟠 [港股] 港股指数期货/期权月度到期提醒：8月
  - 2026-08-31 08:00：🟠 [A股] A股中报披露截止窗口：业绩与公告风险
  - 2026-09-03 08:00：📊 [美股] 博通（Broadcom，AVGO）财报发布：2026年7月

### 2026-08-27 20:13 自动更新记录

- 触发来源：local
- Action 记录：本地运行
- 订阅文件：`public/calendar/GLOBAL_KEY.ics`
- 当前事件数：167
- 文件变化统计：2 files changed, 64 insertions(+), 82 deletions(-)
- 变化文件：
  - 修改：`data/cffex-position-watch.json`
  - 修改：`public/calendar/GLOBAL_KEY.ics`
- 最近未来事件：
  - 2026-08-28 08:00：🟠 [A股] 每月倒数第二个中国营业日：8月
  - 2026-08-28 08:00：🟠 [A股] A50 期货最后交易日：8月合约
  - 2026-08-28 08:00：🟠 [港股] 港股指数期货/期权月度到期提醒：8月
  - 2026-08-31 08:00：🟠 [A股] A股中报披露截止窗口：业绩与公告风险
  - 2026-09-03 08:00：📊 [美股] 博通（Broadcom，AVGO）财报发布：2026年7月

### 2026-08-20 19:55 自动更新记录

- 触发来源：local
- Action 记录：本地运行
- 订阅文件：`public/calendar/GLOBAL_KEY.ics`
- 当前事件数：166
- 文件变化统计：5 files changed, 257 insertions(+), 215 deletions(-)
- 变化文件：
  - 修改：`.github/workflows/update-calendar-feed.yml`
  - 修改：`data/cffex-position-watch.json`
  - 修改：`public/calendar/GLOBAL_KEY.ics`
  - 修改：`scripts/risk-calendar/generate-risk-calendar.mjs`
  - 修改：`scripts/risk-calendar/update-cffex-followup-review.mjs`
- 最近未来事件：
  - 2026-08-21 08:00：🟠 [美股] 指数期权 AM-settled 最后交易日提醒：8月 AM-settled 指数期权
  - 2026-08-21 08:00：🟠 [A股] 股指期货/期权月度交割日提醒：8月
  - 2026-08-22 08:00：🟠 [美股] 月度期权到期日：OPEX 风险窗口（8月月度期权）
  - 2026-08-27 08:00：📊 [美股] 英伟达（NVIDIA，NVDA）财报发布：2026年7月
  - 2026-08-28 08:00：🟠 [A股] 每月倒数第二个中国营业日：8月

### 2026-08-20 08:44 自动更新记录

- 触发来源：local
- Action 记录：本地运行
- 订阅文件：`public/calendar/GLOBAL_KEY.ics`
- 当前事件数：171
- 文件变化统计：4 files changed, 156 insertions(+), 1320 deletions(-)
- 变化文件：
  - U：`README.backup.md`
  - 修改：`README.backup.md`
  - U：`README.md`
  - 修改：`README.md`
  - U：`data/cffex-position-watch.json`
  - 修改：`data/cffex-position-watch.json`
  - U：`public/calendar/GLOBAL_KEY.ics`
  - 修改：`public/calendar/GLOBAL_KEY.ics`
- 最近未来事件：
  - 2026-08-21 08:00：🟠 [美股] 指数期权 AM-settled 最后交易日提醒：8月 AM-settled 指数期权
  - 2026-08-21 08:00：🟠 [A股] 股指期货/期权月度交割日提醒：8月
  - 2026-08-22 08:00：🟠 [美股] 月度期权到期日：OPEX 风险窗口（8月月度期权）
  - 2026-08-27 08:00：📊 [美股] 英伟达（NVIDIA，NVDA）财报发布：2026年7月
  - 2026-08-28 08:00：🟠 [A股] 每月倒数第二个中国营业日：8月

### 2026-08-20 08:42 自动更新记录

- 触发来源：local
- Action 记录：本地运行
- 订阅文件：`public/calendar/GLOBAL_KEY.ics`
- 当前事件数：171
- 文件变化统计：7 files changed, 330 insertions(+), 3 deletions(-)
- 变化文件：
  - 修改：`.github/workflows/update-calendar-feed.yml`
  - 修改：`data/cffex-position-watch.json`
  - 修改：`package.json`
  - 修改：`public/calendar/GLOBAL_KEY.ics`
  - 修改：`scripts/risk-calendar/generate-risk-calendar.mjs`
  - 修改：`scripts/risk-calendar/update-cffex-position-watch.mjs`
  - 修改：`tests/us-megacap-earnings-watchlist.test.mjs`
- 最近未来事件：
  - 2026-08-21 08:00：🟠 [美股] 指数期权 AM-settled 最后交易日提醒：8月 AM-settled 指数期权
  - 2026-08-21 08:00：🟠 [A股] 股指期货/期权月度交割日提醒：8月
  - 2026-08-22 08:00：🟠 [美股] 月度期权到期日：OPEX 风险窗口（8月月度期权）
  - 2026-08-27 08:00：📊 [美股] 英伟达（NVIDIA，NVDA）财报发布：2026年7月
  - 2026-08-28 08:00：🟠 [A股] 每月倒数第二个中国营业日：8月

### 2026-08-10 13:46 自动更新记录

- 触发来源：local
- Action 记录：本地运行
- 订阅文件：`public/calendar/GLOBAL_KEY.ics`
- 当前事件数：164
- 文件变化统计：5 files changed, 171 insertions(+), 13 deletions(-)
- 变化文件：
  - 修改：`data/us-megacap-earnings.json`
  - 修改：`package.json`
  - 修改：`public/calendar/GLOBAL_KEY.ics`
  - 修改：`scripts/risk-calendar/update-released-earnings-analysis.mjs`
  - 修改：`tests/us-megacap-earnings-watchlist.test.mjs`
- 最近未来事件：
  - 2026-08-12 08:00：🔴 [美股] CPI 发布：2026年7月美国通胀数据
  - 2026-08-13 08:00：📊 [美股] 思科（Cisco，CSCO）财报发布：2026年7月
  - 2026-08-13 08:00：🟠 [美股] PPI 发布：2026年7月生产者价格指数
  - 2026-08-14 08:00：📊 [美股] 应用材料（Applied Materials，AMAT）财报发布：2026年7月
  - 2026-08-19 08:00：🟠 [美股] VIX 期权到期日：8月标准到期

### 2026-08-10 09:43 自动更新记录

- 触发来源：local
- Action 记录：本地运行
- 订阅文件：`public/calendar/GLOBAL_KEY.ics`
- 当前事件数：163
- 文件变化统计：4 files changed, 180 insertions(+), 68 deletions(-)
- 变化文件：
  - 修改：`README.backup.md`
  - 修改：`README.md`
  - 修改：`data/us-megacap-earnings.json`
  - 修改：`public/calendar/GLOBAL_KEY.ics`
- 最近未来事件：
  - 2026-08-12 08:00：🔴 [美股] CPI 发布：2026年7月美国通胀数据
  - 2026-08-13 08:00：📊 [美股] 思科（Cisco，CSCO）财报发布：2026年7月
  - 2026-08-13 08:00：🟠 [美股] PPI 发布：2026年7月生产者价格指数
  - 2026-08-14 08:00：📊 [美股] 应用材料（Applied Materials，AMAT）财报发布：2026年7月
  - 2026-08-19 08:00：🟠 [美股] VIX 期权到期日：8月标准到期

### 2026-08-07 18:13 自动更新记录

- 触发来源：schedule
- Action 记录：https://github.com/AWENIAI/Financial-Calendar/actions/runs/31169197536
- 订阅文件：`public/calendar/GLOBAL_KEY.ics`
- 当前事件数：163
- 文件变化统计：3 files changed, 234 insertions(+), 10 deletions(-)
- 变化文件：
  - 修改：`data/cffex-position-watch.json`
  - 修改：`data/us-megacap-earnings.json`
  - 修改：`public/calendar/GLOBAL_KEY.ics`
- 最近未来事件：
  - 2026-08-12 08:00：🔴 [美股] CPI 发布：2026年7月美国通胀数据
  - 2026-08-12 08:00：📊 [美股] 思科（Cisco，CSCO）财报发布：2026年7月
  - 2026-08-13 08:00：🟠 [美股] PPI 发布：2026年7月生产者价格指数
  - 2026-08-14 08:00：📊 [美股] 应用材料（Applied Materials，AMAT）财报发布：2026年7月
  - 2026-08-19 08:00：🟠 [美股] VIX 期权到期日：8月标准到期

### 2026-08-07 06:27 自动更新记录

- 触发来源：local
- Action 记录：本地运行
- 订阅文件：`public/calendar/GLOBAL_KEY.ics`
- 当前事件数：162
- 文件变化统计：6 files changed, 463 insertions(+), 96 deletions(-)
- 变化文件：
  - 修改：`README.md`
  - 修改：`data/us-megacap-earnings.json`
  - 修改：`public/calendar/GLOBAL_KEY.ics`
  - 修改：`scripts/risk-calendar/generate-risk-calendar.mjs`
  - 修改：`scripts/risk-calendar/update-released-earnings-analysis.mjs`
  - 修改：`scripts/risk-calendar/update-us-megacap-earnings.mjs`
- 最近未来事件：
  - 2026-08-07 08:00：🔴 [美股] 非农就业：2026年7月 Employment Situation
  - 2026-08-07 08:00：📊 [美股] 伯克希尔哈撒韦（Berkshire Hathaway，BRK.B）财报发布：2026年6月
  - 2026-08-12 08:00：🔴 [美股] CPI 发布：2026年7月美国通胀数据
  - 2026-08-12 08:00：📊 [美股] 思科（Cisco，CSCO）财报发布：2026年7月
  - 2026-08-13 08:00：🟠 [美股] PPI 发布：2026年7月生产者价格指数

### 2026-08-06 19:35 自动更新记录

- 触发来源：schedule
- Action 记录：https://github.com/AWENIAI/Financial-Calendar/actions/runs/31097833929
- 订阅文件：`public/calendar/GLOBAL_KEY.ics`
- 当前事件数：158
- 文件变化统计：3 files changed, 176 insertions(+), 8 deletions(-)
- 变化文件：
  - 修改：`data/cffex-position-watch.json`
  - 修改：`data/us-megacap-earnings.json`
  - 修改：`public/calendar/GLOBAL_KEY.ics`
- 最近未来事件：
  - 2026-08-07 08:00：🔴 [美股] 非农就业：2026年7月 Employment Situation
  - 2026-08-07 08:00：📊 [美股] 伯克希尔哈撒韦（Berkshire Hathaway，BRK.B）财报发布：2026年6月
  - 2026-08-12 08:00：🔴 [美股] CPI 发布：2026年7月美国通胀数据
  - 2026-08-12 08:00：📊 [美股] 思科（Cisco，CSCO）财报发布：2026年7月
  - 2026-08-13 08:00：🟠 [美股] PPI 发布：2026年7月生产者价格指数

### 2026-08-05 19:32 自动更新记录

- 触发来源：schedule
- Action 记录：https://github.com/AWENIAI/Financial-Calendar/actions/runs/31001835520
- 订阅文件：`public/calendar/GLOBAL_KEY.ics`
- 当前事件数：157
- 文件变化统计：3 files changed, 181 insertions(+), 11 deletions(-)
- 变化文件：
  - 修改：`data/cffex-position-watch.json`
  - 修改：`data/us-megacap-earnings.json`
  - 修改：`public/calendar/GLOBAL_KEY.ics`
- 最近未来事件：
  - 2026-08-07 08:00：🔴 [美股] 非农就业：2026年7月 Employment Situation
  - 2026-08-07 08:00：📊 [美股] 伯克希尔哈撒韦（Berkshire Hathaway，BRK.B）财报发布：2026年6月
  - 2026-08-12 08:00：🔴 [美股] CPI 发布：2026年7月美国通胀数据
  - 2026-08-12 08:00：📊 [美股] 思科（Cisco，CSCO）财报发布：2026年7月
  - 2026-08-13 08:00：🟠 [美股] PPI 发布：2026年7月生产者价格指数

### 2026-08-04 21:45 自动更新记录

- 触发来源：workflow_dispatch
- Action 记录：https://github.com/AWENIAI/Financial-Calendar/actions/runs/30914999600
- 订阅文件：`public/calendar/GLOBAL_KEY.ics`
- 当前事件数：156
- 文件变化统计：3 files changed, 9 insertions(+), 7 deletions(-)
- 变化文件：
  - 修改：`data/cffex-position-watch.json`
  - 修改：`data/us-megacap-earnings.json`
  - 修改：`public/calendar/GLOBAL_KEY.ics`
- 最近未来事件：
  - 2026-08-05 08:00：📊 [美股] AMD（AMD，AMD）财报发布：2026年6月
  - 2026-08-05 08:00：📊 [美股] SpaceX（SpaceX，SPCX）财报发布：2026年6月
  - 2026-08-05 08:00：📊 [美股] 礼来（Eli Lilly，LLY）财报发布：2026年6月
  - 2026-08-07 08:00：🔴 [美股] 非农就业：2026年7月 Employment Situation
  - 2026-08-07 08:00：📊 [美股] 伯克希尔哈撒韦（Berkshire Hathaway，BRK.B）财报发布：2026年6月

### 2026-08-04 21:35 自动更新记录

- 触发来源：local
- Action 记录：本地运行
- 订阅文件：`public/calendar/GLOBAL_KEY.ics`
- 当前事件数：156
- 文件变化统计：4 files changed, 176 insertions(+), 2 deletions(-)
- 变化文件：
  - 修改：`README.md`
  - 修改：`data/cffex-position-watch.json`
  - 修改：`public/calendar/GLOBAL_KEY.ics`
  - 修改：`scripts/risk-calendar/update-cffex-position-watch.mjs`
- 最近未来事件：
  - 2026-08-05 08:00：📊 [美股] AMD（AMD，AMD）财报发布：2026年6月
  - 2026-08-05 08:00：📊 [美股] SpaceX（SpaceX，SPCX）财报发布：2026年6月
  - 2026-08-05 08:00：📊 [美股] 礼来（Eli Lilly，LLY）财报发布：2026年6月
  - 2026-08-07 08:00：🔴 [美股] 非农就业：2026年7月 Employment Situation
  - 2026-08-07 08:00：📊 [美股] 伯克希尔哈撒韦（Berkshire Hathaway，BRK.B）财报发布：2026年6月

### 2026-08-04 19:35 自动更新记录

- 触发来源：schedule
- Action 记录：https://github.com/AWENIAI/Financial-Calendar/actions/runs/30905427432
- 订阅文件：`public/calendar/GLOBAL_KEY.ics`
- 当前事件数：155
- 文件变化统计：3 files changed, 126 insertions(+), 54 deletions(-)
- 变化文件：
  - 修改：`data/cffex-position-watch.json`
  - 修改：`data/us-megacap-earnings.json`
  - 修改：`public/calendar/GLOBAL_KEY.ics`
- 最近未来事件：
  - 2026-08-05 08:00：📊 [美股] AMD（AMD，AMD）财报发布：2026年6月
  - 2026-08-05 08:00：📊 [美股] SpaceX（SpaceX，SPCX）财报发布：2026年6月
  - 2026-08-05 08:00：📊 [美股] 礼来（Eli Lilly，LLY）财报发布：2026年6月
  - 2026-08-07 08:00：🔴 [美股] 非农就业：2026年7月 Employment Situation
  - 2026-08-07 08:00：📊 [美股] 伯克希尔哈撒韦（Berkshire Hathaway，BRK.B）财报发布：2026年6月

### 2026-08-03 18:20 自动更新记录

- 触发来源：workflow_dispatch
- Action 记录：https://github.com/AWENIAI/Financial-Calendar/actions/runs/30805131287
- 订阅文件：`public/calendar/GLOBAL_KEY.ics`
- 当前事件数：154
- 文件变化统计：2 files changed, 2 insertions(+), 2 deletions(-)
- 变化文件：
  - 修改：`data/cffex-position-watch.json`
  - 修改：`public/calendar/GLOBAL_KEY.ics`
- 最近未来事件：
  - 2026-08-04 08:00：📊 [美股] 卡特彼勒（Caterpillar，CAT）财报发布：2026年6月
  - 2026-08-05 08:00：📊 [美股] AMD（AMD，AMD）财报发布：2026年6月
  - 2026-08-05 08:00：📊 [美股] SpaceX（SpaceX，SPCX）财报发布：2026年6月
  - 2026-08-05 08:00：📊 [美股] 礼来（Eli Lilly，LLY）财报发布：2026年6月
  - 2026-08-07 08:00：🔴 [美股] 非农就业：2026年7月 Employment Situation

### 2026-08-03 18:18 自动更新记录

- 触发来源：local
- Action 记录：本地运行
- 订阅文件：`public/calendar/GLOBAL_KEY.ics`
- 当前事件数：154
- 文件变化统计：4 files changed, 23 insertions(+), 1 deletion(-)
- 变化文件：
  - 修改：`.github/workflows/update-calendar-feed.yml`
  - 修改：`package.json`
  - 修改：`public/calendar/GLOBAL_KEY.ics`
  - 修改：`scripts/risk-calendar/generate-risk-calendar.mjs`
- 最近未来事件：
  - 2026-08-04 08:00：📊 [美股] 卡特彼勒（Caterpillar，CAT）财报发布：2026年6月
  - 2026-08-05 08:00：📊 [美股] AMD（AMD，AMD）财报发布：2026年6月
  - 2026-08-05 08:00：📊 [美股] SpaceX（SpaceX，SPCX）财报发布：2026年6月
  - 2026-08-05 08:00：📊 [美股] 礼来（Eli Lilly，LLY）财报发布：2026年6月
  - 2026-08-07 08:00：🔴 [美股] 非农就业：2026年7月 Employment Situation

### 2026-08-03 17:23 自动更新记录

- 触发来源：workflow_dispatch
- Action 记录：https://github.com/AWENIAI/Financial-Calendar/actions/runs/30801181721
- 订阅文件：`public/calendar/GLOBAL_KEY.ics`
- 当前事件数：154
- 文件变化统计：3 files changed, 2 insertions(+), 58 deletions(-)
- 变化文件：
  - 修改：`data/cffex-position-watch.json`
  - 修改：`data/us-megacap-earnings.json`
  - 修改：`public/calendar/GLOBAL_KEY.ics`
- 最近未来事件：
  - 2026-08-04 08:00：📊 [美股] 卡特彼勒（Caterpillar，CAT）财报发布：2026年6月
  - 2026-08-05 08:00：📊 [美股] AMD（AMD，AMD）财报发布：2026年6月
  - 2026-08-05 08:00：📊 [美股] SpaceX（SpaceX，SPCX）财报发布：2026年6月
  - 2026-08-05 08:00：📊 [美股] 礼来（Eli Lilly，LLY）财报发布：2026年6月
  - 2026-08-07 08:00：🔴 [美股] 非农就业：2026年7月 Employment Situation

### 2026-08-03 17:21 自动更新记录

- 触发来源：local
- Action 记录：本地运行
- 订阅文件：`public/calendar/GLOBAL_KEY.ics`
- 当前事件数：154
- 文件变化统计：5 files changed, 73 insertions(+), 72 deletions(-)
- 变化文件：
  - 修改：`.github/workflows/update-calendar-feed.yml`
  - 修改：`README.backup.md`
  - 修改：`README.md`
  - 修改：`data/cffex-position-watch.json`
  - 修改：`public/calendar/GLOBAL_KEY.ics`
- 最近未来事件：
  - 2026-08-04 08:00：📊 [美股] 卡特彼勒（Caterpillar，CAT）财报发布：2026年6月
  - 2026-08-05 08:00：📊 [美股] AMD（AMD，AMD）财报发布：2026年6月
  - 2026-08-05 08:00：📊 [美股] SpaceX（SpaceX，SPCX）财报发布：2026年6月
  - 2026-08-05 08:00：📊 [美股] 礼来（Eli Lilly，LLY）财报发布：2026年6月
  - 2026-08-07 08:00：🔴 [美股] 非农就业：2026年7月 Employment Situation

### 2026-08-03 06:18 自动更新记录

- 触发来源：local
- Action 记录：本地运行
- 订阅文件：`public/calendar/GLOBAL_KEY.ics`
- 当前事件数：154
- 文件变化统计：3 files changed, 16 insertions(+), 16 deletions(-)
- 变化文件：
  - 修改：`data/cffex-position-watch.json`
  - 修改：`public/calendar/GLOBAL_KEY.ics`
  - 修改：`scripts/risk-calendar/update-cffex-position-watch.mjs`
- 最近未来事件：
  - 2026-08-04 08:00：📊 [美股] 卡特彼勒（Caterpillar，CAT）财报发布：2026年6月
  - 2026-08-05 08:00：📊 [美股] AMD（AMD，AMD）财报发布：2026年6月
  - 2026-08-05 08:00：📊 [美股] SpaceX（SpaceX，SPCX）财报发布：2026年6月
  - 2026-08-05 08:00：📊 [美股] 礼来（Eli Lilly，LLY）财报发布：2026年6月
  - 2026-08-07 08:00：🔴 [美股] 非农就业：2026年7月 Employment Situation

### 2026-08-02 23:20 自动更新记录

- 触发来源：local
- Action 记录：本地运行
- 订阅文件：`public/calendar/GLOBAL_KEY.ics`
- 当前事件数：154
- 文件变化统计：2 files changed, 168 insertions(+), 1 deletion(-)
- 变化文件：
  - 修改：`data/cffex-position-watch.json`
  - 修改：`public/calendar/GLOBAL_KEY.ics`
- 最近未来事件：
  - 2026-08-04 08:00：📊 [美股] 卡特彼勒（Caterpillar，CAT）财报发布：2026年6月
  - 2026-08-05 08:00：📊 [美股] AMD（AMD，AMD）财报发布：2026年6月
  - 2026-08-05 08:00：📊 [美股] SpaceX（SpaceX，SPCX）财报发布：2026年6月
  - 2026-08-05 08:00：📊 [美股] 礼来（Eli Lilly，LLY）财报发布：2026年6月
  - 2026-08-07 08:00：🔴 [美股] 非农就业：2026年7月 Employment Situation

### 2026-08-02 22:50 自动更新记录

- 触发来源：local
- Action 记录：本地运行
- 订阅文件：`public/calendar/GLOBAL_KEY.ics`
- 当前事件数：153
- 文件变化统计：3 files changed, 15 insertions(+), 9 deletions(-)
- 变化文件：
  - 修改：`.github/workflows/update-calendar-feed.yml`
  - 修改：`README.md`
  - 修改：`scripts/risk-calendar/update-cffex-position-watch.mjs`
- 最近未来事件：
  - 2026-08-04 08:00：📊 [美股] 卡特彼勒（Caterpillar，CAT）财报发布：2026年6月
  - 2026-08-05 08:00：📊 [美股] AMD（AMD，AMD）财报发布：2026年6月
  - 2026-08-05 08:00：📊 [美股] SpaceX（SpaceX，SPCX）财报发布：2026年6月
  - 2026-08-05 08:00：📊 [美股] 礼来（Eli Lilly，LLY）财报发布：2026年6月
  - 2026-08-07 08:00：🔴 [美股] 非农就业：2026年7月 Employment Situation

### 2026-08-02 22:30 自动更新记录

- 触发来源：local
- Action 记录：本地运行
- 订阅文件：`public/calendar/GLOBAL_KEY.ics`
- 当前事件数：153
- 文件变化统计：新增中金所持仓跟踪脚本与空数据文件，修复 7/30、7/31 AAPL/AMZN 重复财报事件。
- 变化文件：
  - 修改：`.github/workflows/update-calendar-feed.yml`
  - 修改：`README.md`
  - 修改：`README.backup.md`
  - 新增：`data/cffex-position-watch.json`
  - 修改：`data/us-megacap-earnings.json`
  - 修改：`package.json`
  - 修改：`public/calendar/GLOBAL_KEY.ics`
  - 修改：`scripts/risk-calendar/generate-risk-calendar.mjs`
  - 新增：`scripts/risk-calendar/update-cffex-position-watch.mjs`
  - 修改：`scripts/risk-calendar/update-us-megacap-earnings.mjs`
- 最近未来事件：
  - 2026-08-04 08:00：📊 [美股] 卡特彼勒（Caterpillar，CAT）财报发布：2026年6月
  - 2026-08-05 08:00：📊 [美股] AMD（AMD，AMD）财报发布：2026年6月
  - 2026-08-05 08:00：📊 [美股] SpaceX（SpaceX，SPCX）财报发布：2026年6月
  - 2026-08-05 08:00：📊 [美股] 礼来（Eli Lilly，LLY）财报发布：2026年6月
  - 2026-08-07 08:00：🔴 [美股] 非农就业：2026年7月 Employment Situation

### 2026-08-02 06:59 自动更新记录

- 触发来源：schedule
- Action 记录：https://github.com/AWENIAI/Financial-Calendar/actions/runs/30722432150
- 订阅文件：`public/calendar/GLOBAL_KEY.ics`
- 当前事件数：155
- 文件变化统计：2 files changed, 83 insertions(+), 70 deletions(-)
- 变化文件：
  - 修改：`data/us-megacap-earnings.json`
  - 修改：`public/calendar/GLOBAL_KEY.ics`
- 最近未来事件：
  - 2026-08-04 08:00：📊 [美股] 卡特彼勒（Caterpillar，CAT）财报发布：2026年6月
  - 2026-08-05 08:00：📊 [美股] AMD（AMD，AMD）财报发布：2026年6月
  - 2026-08-05 08:00：📊 [美股] SpaceX（SpaceX，SPCX）财报发布：2026年6月
  - 2026-08-05 08:00：📊 [美股] 礼来（Eli Lilly，LLY）财报发布：2026年6月
  - 2026-08-07 08:00：🔴 [美股] 非农就业：2026年7月 Employment Situation

### 2026-08-01 12:51 自动更新记录

- 触发来源：local
- Action 记录：本地运行
- 订阅文件：`public/calendar/GLOBAL_KEY.ics`
- 当前事件数：155
- 文件变化统计：7 files changed, 529 insertions(+), 25 deletions(-)
- 变化文件：
  - 修改：`.github/workflows/update-calendar-feed.yml`
  - 修改：`README.backup.md`
  - 修改：`README.md`
  - 修改：`data/us-megacap-earnings.json`
  - 修改：`package.json`
  - 修改：`public/calendar/GLOBAL_KEY.ics`
  - 修改：`scripts/risk-calendar/update-us-megacap-earnings.mjs`
- 最近未来事件：
  - 2026-08-04 08:00：📊 [美股] 卡特彼勒（Caterpillar，CAT）财报发布：2026年6月
  - 2026-08-05 08:00：📊 [美股] AMD（AMD，AMD）财报发布：2026年6月
  - 2026-08-05 08:00：📊 [美股] SpaceX（SpaceX，SPCX）财报发布：2026年6月
  - 2026-08-05 08:00：📊 [美股] 礼来（Eli Lilly，LLY）财报发布：2026年6月
  - 2026-08-07 08:00：🔴 [美股] 非农就业：2026年7月 Employment Situation

### 2026-08-01 12:47 自动更新记录

- 触发来源：local
- Action 记录：本地运行
- 订阅文件：`public/calendar/GLOBAL_KEY.ics`
- 当前事件数：155
- 文件变化统计：7 files changed, 486 insertions(+), 25 deletions(-)
- 变化文件：
  - 修改：`.github/workflows/update-calendar-feed.yml`
  - 修改：`README.backup.md`
  - 修改：`README.md`
  - 修改：`data/us-megacap-earnings.json`
  - 修改：`package.json`
  - 修改：`public/calendar/GLOBAL_KEY.ics`
  - 修改：`scripts/risk-calendar/update-us-megacap-earnings.mjs`
- 最近未来事件：
  - 2026-08-04 08:00：📊 [美股] 卡特彼勒（Caterpillar，CAT）财报发布：2026年6月
  - 2026-08-05 08:00：📊 [美股] AMD（AMD，AMD）财报发布：2026年6月
  - 2026-08-05 08:00：📊 [美股] SpaceX（SpaceX，SPCX）财报发布：2026年6月
  - 2026-08-05 08:00：📊 [美股] 礼来（Eli Lilly，LLY）财报发布：2026年6月
  - 2026-08-07 08:00：🔴 [美股] 非农就业：2026年7月 Employment Situation

### 2026-08-01 12:45 自动更新记录

- 触发来源：local
- Action 记录：本地运行
- 订阅文件：`public/calendar/GLOBAL_KEY.ics`
- 当前事件数：155
- 文件变化统计：6 files changed, 447 insertions(+), 24 deletions(-)
- 变化文件：
  - 修改：`.github/workflows/update-calendar-feed.yml`
  - 修改：`README.md`
  - 修改：`data/us-megacap-earnings.json`
  - 修改：`package.json`
  - 修改：`public/calendar/GLOBAL_KEY.ics`
  - 修改：`scripts/risk-calendar/update-us-megacap-earnings.mjs`
- 最近未来事件：
  - 2026-08-04 08:00：📊 [美股] 卡特彼勒（Caterpillar，CAT）财报发布：2026年6月
  - 2026-08-05 08:00：📊 [美股] AMD（AMD，AMD）财报发布：2026年6月
  - 2026-08-05 08:00：📊 [美股] SpaceX（SpaceX，SPCX）财报发布：2026年6月
  - 2026-08-05 08:00：📊 [美股] 礼来（Eli Lilly，LLY）财报发布：2026年6月
  - 2026-08-07 08:00：🔴 [美股] 非农就业：2026年7月 Employment Situation

### 2026-08-01 12:16 自动更新记录

- 触发来源：local
- Action 记录：本地运行
- 订阅文件：`public/calendar/GLOBAL_KEY.ics`
- 当前事件数：155
- 文件变化统计：2 files changed, 3 insertions(+), 6 deletions(-)
- 变化文件：
  - 修改：`.github/workflows/update-calendar-feed.yml`
  - 修改：`README.md`
- 最近未来事件：
  - 2026-08-04 08:00：📊 [美股] 卡特彼勒（Caterpillar，CAT）财报发布：2026年6月
  - 2026-08-05 08:00：📊 [美股] AMD（AMD，AMD）财报发布：2026年6月
  - 2026-08-05 08:00：📊 [美股] SpaceX（SpaceX，SPCX）财报发布：2026年6月
  - 2026-08-05 08:00：📊 [美股] 礼来（Eli Lilly，LLY）财报发布：2026年6月
  - 2026-08-07 08:00：🔴 [美股] 非农就业：2026年7月 Employment Situation

### 2026-08-01 11:50 自动更新记录

- 触发来源：local
- Action 记录：本地运行
- 订阅文件：`public/calendar/GLOBAL_KEY.ics`
- 当前事件数：155
- 文件变化统计：2 files changed, 24 insertions(+), 1 deletion(-)
- 变化文件：
  - 修改：`.github/workflows/update-calendar-feed.yml`
  - 修改：`scripts/risk-calendar/update-us-megacap-earnings.mjs`
- 最近未来事件：
  - 2026-08-04 08:00：📊 [美股] 卡特彼勒（Caterpillar，CAT）财报发布：2026年6月
  - 2026-08-05 08:00：📊 [美股] AMD（AMD，AMD）财报发布：2026年6月
  - 2026-08-05 08:00：📊 [美股] SpaceX（SpaceX，SPCX）财报发布：2026年6月
  - 2026-08-05 08:00：📊 [美股] 礼来（Eli Lilly，LLY）财报发布：2026年6月
  - 2026-08-07 08:00：🔴 [美股] 非农就业：2026年7月 Employment Situation

### 2026-08-01 07:58 自动更新记录

- 触发来源：schedule
- Action 记录：https://github.com/AWENIAI/Financial-Calendar/actions/runs/30674286540
- 订阅文件：`public/calendar/GLOBAL_KEY.ics`
- 当前事件数：155
- 文件变化统计：2 files changed, 206 insertions(+), 54 deletions(-)
- 变化文件：
  - 修改：`data/us-megacap-earnings.json`
  - 修改：`public/calendar/GLOBAL_KEY.ics`
- 最近未来事件：
  - 2026-08-04 08:00：📊 [美股] 卡特彼勒（Caterpillar，CAT）财报发布：2026年6月
  - 2026-08-05 08:00：📊 [美股] AMD（AMD，AMD）财报发布：2026年6月
  - 2026-08-05 08:00：📊 [美股] SpaceX（SpaceX，SPCX）财报发布：2026年6月
  - 2026-08-05 08:00：📊 [美股] 礼来（Eli Lilly，LLY）财报发布：2026年6月
  - 2026-08-07 08:00：🔴 [美股] 非农就业：2026年7月 Employment Situation

### 2026-07-31 11:05 自动更新记录

- 触发来源：local
- Action 记录：本地运行
- 订阅文件：`public/calendar/GLOBAL_KEY.ics`
- 当前事件数：153
- 文件变化统计：2 files changed, 473 insertions(+), 623 deletions(-)
- 变化文件：
  - 修改：`public/calendar/GLOBAL_KEY.ics`
  - 修改：`scripts/risk-calendar/generate-risk-calendar.mjs`
- 最近未来事件：
  - 2026-08-04 08:00：📊 [美股] 卡特彼勒（Caterpillar，CAT）财报发布：2026年6月
  - 2026-08-05 08:00：📊 [美股] AMD（AMD，AMD）财报发布：2026年6月
  - 2026-08-05 08:00：📊 [美股] SpaceX（SpaceX，SPCX）财报发布：2026年6月
  - 2026-08-05 08:00：📊 [美股] 礼来（Eli Lilly，LLY）财报发布：2026年6月
  - 2026-08-07 08:00：🔴 [美股] 非农就业：2026年7月 Employment Situation

### 2026-07-31 10:36 自动更新记录

- 触发来源：local
- Action 记录：本地运行
- 订阅文件：`public/calendar/GLOBAL_KEY.ics`
- 当前事件数：153
- 文件变化统计：5 files changed, 866 insertions(+), 70 deletions(-)
- 变化文件：
  - 修改：`README.md`
  - 修改：`data/us-megacap-earnings.json`
  - 修改：`public/calendar/GLOBAL_KEY.ics`
  - 修改：`scripts/risk-calendar/generate-risk-calendar.mjs`
  - 修改：`scripts/risk-calendar/update-us-megacap-earnings.mjs`
- 最近未来事件：
  - 2026-07-31 20:30：📊 [美股] 埃克森美孚（Exxon Mobil，XOM）财报发布：2026年6月
  - 2026-07-31 20:30：📊 [美股] 艾伯维（AbbVie，ABBV）财报发布：2026年6月
  - 2026-07-31 20:30：📊 [美股] 雪佛龙（Chevron，CVX）财报发布：2026年6月
  - 2026-08-04 20:30：📊 [美股] 卡特彼勒（Caterpillar，CAT）财报发布：2026年6月
  - 2026-08-05 04:05：📊 [美股] AMD（AMD，AMD）财报发布：2026年6月

### 2026-07-31 09:55 自动更新记录

- 触发来源：local
- Action 记录：本地运行
- 订阅文件：`public/calendar/GLOBAL_KEY.ics`
- 当前事件数：143
- 文件变化统计：2 files changed, 63 insertions(+), 1 deletion(-)
- 变化文件：
  - 修改：`public/calendar/GLOBAL_KEY.ics`
  - 修改：`scripts/risk-calendar/generate-risk-calendar.mjs`
- 最近未来事件：
  - 2026-07-31 20:30：📊 [美股] 埃克森美孚（Exxon Mobil，XOM）财报发布：2026年6月
  - 2026-08-05 20:30：📊 [美股] 礼来（Eli Lilly，LLY）财报发布：2026年6月
  - 2026-08-07 20:30：🔴 [美股] 非农就业：2026年7月 Employment Situation
  - 2026-08-07 21:30：📊 [美股] 伯克希尔哈撒韦（Berkshire Hathaway，BRK.B）财报发布：2026年6月
  - 2026-08-12 20:30：🔴 [美股] CPI 发布：2026年7月美国通胀数据

### 2026-07-31 09:00 自动更新记录

- 触发来源：local
- Action 记录：本地运行
- 订阅文件：`public/calendar/GLOBAL_KEY.ics`
- 当前事件数：140
- 文件变化统计：2 files changed, 193 insertions(+), 193 deletions(-)
- 变化文件：
  - 修改：`public/calendar/GLOBAL_KEY.ics`
  - 修改：`scripts/risk-calendar/generate-risk-calendar.mjs`
- 最近未来事件：
  - 2026-07-31 20:30：📊 [美股] 埃克森美孚（Exxon Mobil，XOM）财报发布：2026年6月
  - 2026-08-05 20:30：📊 [美股] 礼来（Eli Lilly，LLY）财报发布：2026年6月
  - 2026-08-07 20:30：🔴 [美股] 非农就业：2026年7月 Employment Situation
  - 2026-08-07 21:30：📊 [美股] 伯克希尔哈撒韦（Berkshire Hathaway，BRK.B）财报发布：2026年6月
  - 2026-08-12 20:30：🔴 [美股] CPI 发布：2026年7月美国通胀数据

### 2026-07-31 08:53 自动更新记录

- 触发来源：local
- Action 记录：本地运行
- 订阅文件：`public/calendar/GLOBAL_KEY.ics`
- 当前事件数：140
- 文件变化统计：2 files changed, 36 insertions(+), 26 deletions(-)
- 变化文件：
  - 修改：`public/calendar/GLOBAL_KEY.ics`
  - 修改：`scripts/risk-calendar/generate-risk-calendar.mjs`
- 最近未来事件：
  - 2026-07-31 20:30：📊 [美股] 埃克森美孚（Exxon Mobil，XOM）财报发布：2026年6月
  - 2026-08-05 20:30：📊 [美股] 礼来（Eli Lilly，LLY）财报发布：2026年6月
  - 2026-08-07 20:30：🔴 [美股] 非农就业：2026年7月 Employment Situation
  - 2026-08-07 21:30：📊 [美股] 伯克希尔哈撒韦（Berkshire Hathaway，BRK.B）财报发布：2026年6月
  - 2026-08-12 20:30：🔴 [美股] CPI 发布：2026年7月美国通胀数据

### 2026-07-31 08:50 自动更新记录

- 触发来源：local
- Action 记录：本地运行
- 订阅文件：`public/calendar/GLOBAL_KEY.ics`
- 当前事件数：140
- 文件变化统计：3 files changed, 36 insertions(+), 11 deletions(-)
- 变化文件：
  - 修改：`data/us-megacap-earnings.json`
  - 修改：`public/calendar/GLOBAL_KEY.ics`
  - 修改：`scripts/risk-calendar/generate-risk-calendar.mjs`
- 最近未来事件：
  - 2026-07-31 20:30：📊 [美股] 埃克森美孚（Exxon Mobil，XOM）财报发布：2026年6月
  - 2026-08-05 20:30：📊 [美股] 礼来（Eli Lilly，LLY）财报发布：2026年6月
  - 2026-08-07 20:30：🔴 [美股] 非农就业：2026年7月 Employment Situation
  - 2026-08-07 21:30：📊 [美股] 伯克希尔哈撒韦（Berkshire Hathaway，BRK.B）财报发布：2026年6月
  - 2026-08-12 20:30：🔴 [美股] CPI 发布：2026年7月美国通胀数据

### 2026-07-31 08:45 自动更新记录

- 触发来源：local
- Action 记录：本地运行
- 订阅文件：`public/calendar/GLOBAL_KEY.ics`
- 当前事件数：140
- 文件变化统计：3 files changed, 113 insertions(+), 3 deletions(-)
- 变化文件：
  - 修改：`data/us-megacap-earnings.json`
  - 修改：`public/calendar/GLOBAL_KEY.ics`
  - 修改：`scripts/risk-calendar/generate-risk-calendar.mjs`
- 最近未来事件：
  - 2026-07-31 20:30：📊 [美股] 埃克森美孚（Exxon Mobil，XOM）财报发布：2026年6月
  - 2026-08-05 20:30：📊 [美股] 礼来（Eli Lilly，LLY）财报发布：2026年6月
  - 2026-08-07 20:30：🔴 [美股] 非农就业：2026年7月 Employment Situation
  - 2026-08-07 21:30：📊 [美股] 伯克希尔哈撒韦（Berkshire Hathaway，BRK.B）财报发布：2026年6月
  - 2026-08-12 20:30：🔴 [美股] CPI 发布：2026年7月美国通胀数据

### 2026-07-31 08:33 自动更新记录

- 触发来源：local
- Action 记录：本地运行
- 订阅文件：`public/calendar/GLOBAL_KEY.ics`
- 当前事件数：140
- 文件变化统计：5 files changed, 184 insertions(+), 39 deletions(-)
- 变化文件：
  - 修改：`README.md`
  - 修改：`data/us-megacap-earnings.json`
  - 修改：`public/calendar/GLOBAL_KEY.ics`
  - 修改：`scripts/risk-calendar/generate-risk-calendar.mjs`
  - 修改：`scripts/risk-calendar/update-us-megacap-earnings.mjs`
- 最近未来事件：
  - 2026-07-31 20:30：📊 [美股] 埃克森美孚（Exxon Mobil，XOM）财报发布：2026年6月
  - 2026-08-05 20:30：📊 [美股] 礼来（Eli Lilly，LLY）财报发布：2026年6月
  - 2026-08-07 20:30：🔴 [美股] 非农就业：2026年7月 Employment Situation
  - 2026-08-07 21:30：📊 [美股] 伯克希尔哈撒韦（Berkshire Hathaway，BRK.B）财报发布：2026年6月
  - 2026-08-12 20:30：🔴 [美股] CPI 发布：2026年7月美国通胀数据

### 2026-07-31 08:23 自动更新记录

- 触发来源：local
- Action 记录：本地运行
- 订阅文件：`public/calendar/GLOBAL_KEY.ics`
- 当前事件数：140
- 文件变化统计：4 files changed, 936 insertions(+), 16 deletions(-)
- 变化文件：
  - 修改：`data/us-megacap-earnings.json`
  - 修改：`public/calendar/GLOBAL_KEY.ics`
  - 修改：`scripts/risk-calendar/generate-risk-calendar.mjs`
  - 修改：`scripts/risk-calendar/update-us-megacap-earnings.mjs`
- 最近未来事件：
  - 2026-07-31 20:30：📊 [美股] 埃克森美孚（Exxon Mobil，XOM）财报发布：2026年6月
  - 2026-08-05 20:30：📊 [美股] 礼来（Eli Lilly，LLY）财报发布：2026年6月
  - 2026-08-07 20:30：🔴 [美股] 非农就业：2026年7月 Employment Situation
  - 2026-08-07 21:30：📊 [美股] 伯克希尔哈撒韦（Berkshire Hathaway，BRK.B）财报发布：2026年6月
  - 2026-08-12 20:30：🔴 [美股] CPI 发布：2026年7月美国通胀数据

### 2026-07-31 08:12 自动更新记录

- 触发来源：local
- Action 记录：本地运行
- 订阅文件：`public/calendar/GLOBAL_KEY.ics`
- 当前事件数：132
- 文件变化统计：2 files changed, 24 insertions(+), 19 deletions(-)
- 变化文件：
  - 修改：`public/calendar/GLOBAL_KEY.ics`
  - 修改：`scripts/risk-calendar/generate-risk-calendar.mjs`
- 最近未来事件：
  - 2026-07-31 20:30：📊 [美股] 埃克森美孚（Exxon Mobil，XOM）财报发布：2026年6月
  - 2026-08-05 20:30：📊 [美股] 礼来（Eli Lilly，LLY）财报发布：2026年6月
  - 2026-08-07 20:30：🔴 [美股] 非农就业：2026年7月 Employment Situation
  - 2026-08-07 21:30：📊 [美股] 伯克希尔哈撒韦（Berkshire Hathaway，BRK.B）财报发布：2026年6月
  - 2026-08-12 20:30：🔴 [美股] CPI 发布：2026年7月美国通胀数据

### 2026-07-31 08:07 自动更新记录

- 触发来源：local
- Action 记录：本地运行
- 订阅文件：`public/calendar/GLOBAL_KEY.ics`
- 当前事件数：132
- 文件变化统计：4 files changed, 598 insertions(+), 497 deletions(-)
- 变化文件：
  - 修改：`data/us-megacap-earnings.json`
  - 修改：`public/calendar/GLOBAL_KEY.ics`
  - 修改：`scripts/risk-calendar/generate-risk-calendar.mjs`
  - 修改：`scripts/risk-calendar/update-us-megacap-earnings.mjs`
- 最近未来事件：
  - 2026-07-31 20:30：🟠 [美股] 埃克森美孚（Exxon Mobil，XOM）财报发布：2026年6月
  - 2026-08-05 20:30：🟠 [美股] 礼来（Eli Lilly，LLY）财报发布：2026年6月
  - 2026-08-07 20:30：🔴 [美股] 非农就业：2026年7月 Employment Situation
  - 2026-08-07 21:30：🟠 [美股] 伯克希尔哈撒韦（Berkshire Hathaway，BRK.B）财报发布：2026年6月
  - 2026-08-12 20:30：🔴 [美股] CPI 发布：2026年7月美国通胀数据

### 2026-07-31 08:02 自动更新记录

- 触发来源：local
- Action 记录：本地运行
- 订阅文件：`public/calendar/GLOBAL_KEY.ics`
- 当前事件数：132
- 文件变化统计：3 files changed, 234 insertions(+), 136 deletions(-)
- 变化文件：
  - 修改：`public/calendar/GLOBAL_KEY.ics`
  - 修改：`scripts/risk-calendar/generate-risk-calendar.mjs`
  - 修改：`scripts/risk-calendar/update-us-megacap-earnings.mjs`
- 最近未来事件：
  - 2026-07-31 20:30：🟠 [US] Exxon Mobil（XOM）财报发布：Jun/2026
  - 2026-08-05 20:30：🟠 [US] Eli Lilly（LLY）财报发布：Jun/2026
  - 2026-08-07 20:30：🔴 [US] 非农就业：2026年7月 Employment Situation
  - 2026-08-07 21:30：🟠 [US] Berkshire Hathaway（BRK.B）财报发布：Jun/2026
  - 2026-08-12 20:30：🔴 [US] CPI 发布：2026年7月美国通胀数据

### 2026-07-31 07:08 自动更新记录

- 触发来源：local
- Action 记录：本地运行
- 订阅文件：`public/calendar/GLOBAL_KEY.ics`
- 当前事件数：132
- 文件变化统计：5 files changed, 133 insertions(+), 14 deletions(-)
- 变化文件：
  - 修改：`.github/workflows/update-calendar-feed.yml`
  - 修改：`README.md`
  - 修改：`package.json`
  - 修改：`public/calendar/GLOBAL_KEY.ics`
  - 修改：`scripts/risk-calendar/generate-risk-calendar.mjs`
- 最近未来事件：
  - 2026-07-31 20:30：🟠 [US] Exxon Mobil（XOM）财报发布：Jun/2026
  - 2026-08-05 20:30：🟠 [US] Eli Lilly（LLY）财报发布：Jun/2026
  - 2026-08-07 20:30：🔴 [US] 非农就业：2026年7月 Employment Situation
  - 2026-08-07 21:30：🟠 [US] Berkshire Hathaway（BRK.B）财报发布：Jun/2026
  - 2026-08-12 20:30：🔴 [US] CPI 发布：2026年7月美国通胀数据

### 2026-07-31 04:12 自动更新记录

- 触发来源：local
- Action 记录：本地运行
- 订阅文件：`public/calendar/GLOBAL_KEY.ics`
- 当前事件数：126
- 文件变化统计：4 files changed, 223 insertions(+), 1 deletion(-)
- 变化文件：
  - 修改：`README.md`
  - 修改：`data/fixed-events-2026.json`
  - 修改：`public/calendar/GLOBAL_KEY.ics`
  - 修改：`scripts/risk-calendar/generate-risk-calendar.mjs`
- 最近未来事件：
  - 2026-08-07 20:30：🔴 [US] 非农就业：2026年7月 Employment Situation
  - 2026-08-12 20:30：🔴 [US] CPI 发布：2026年7月美国通胀数据
  - 2026-08-13 20:30：🟠 [US] PPI 发布：2026年7月生产者价格指数
  - 2026-08-19 21:30：🟠 [US] VIX 期权到期日：8月标准到期
  - 2026-08-20 02:00：🟠 [US] FOMC 会议纪要发布：7月会议纪要

### 2026-07-28 全年固定事件补齐

- 补齐 2026 年 1–12 月 A股股指期货/期权月度交割日。
- 春节、端午涉及非交易日的月份已顺延：`2026-02-24`、`2026-06-22`。
- 补齐 2026 年固定时间/规则型事件：FOMC、FOMC 纪要、非农、CPI、PPI、VIX 到期、SPX / OPEX、港股指数到期、A股定期报告披露截止窗口。
- 新增 `data/fixed-events-2026.json` 作为全年固定事件清单。
- `GLOBAL_KEY.ics` 从 12 条事件更新为 116 条事件。

### 2026-07-28

- 订阅文件改为单链接模式：只保留 `public/calendar/GLOBAL_KEY.ics`。
- A股、港股、美股事件全部合并到 `GLOBAL_KEY.ics`。
- 删除分市场订阅文件 `CN_HIGH.ics`、`HK_HIGH.ics`、`US_HIGH.ics`，避免误订多个日历。

### 2026-07-28 A股交割日补齐

- 补齐 A股 `2026-07-17` 股指期货/期权月度交割日。
- 将 `2026-07-17` 作为 `2026-08-21` A股交割日的上周期回测锚点。
- `CN_HIGH.ics` 从 2 条事件更新为 3 条事件。
- `GLOBAL_KEY.ics` 从 11 条事件更新为 12 条事件。

### 2026-07-28 初始版本

- 初始化 `Financial-Calendar` 项目。
- 新增交易风险事件数据文件 `data/risk-events.json`。
- 新增 ICS 生成脚本 `scripts/risk-calendar/generate-risk-calendar.mjs`。
- 初始生成 4 个订阅文件，后续已收敛为单一 `GLOBAL_KEY.ics` 订阅文件。
- 订阅名称统一改为 `阿文风险提醒日历`。
- 支持 🔴 极高 / 🟠 高 两级中文风险标题。
- 每条事件写入来源链接、影响资产、市场反馈、历史反应和应对策略。
- README 增加 Apple Calendar / Google Calendar 订阅方法。
