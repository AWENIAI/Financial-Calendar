# Changelog｜版本变更记录

本项目遵循语义化版本规范（Semantic Versioning），记录每次功能升级、数据扩展、自动化链路变更与回滚基线信息。

---

## [v1.1.0] - 2026-12-07

- **版本定位**：核心日历引擎升级（真实北京时间 + 双节点 `VALARM` + 超级波动日共振聚合）、双订阅分流、2027 全年数据扩展、飞书 / Bark 主动推送闭环与官网双订阅页面升级。
- **上一稳定回滚基线 SHA**：`2744d6bb20f7189776cd1c5aba770cfc5514b921`（`main`）

### 变更明细与涉及模块

#### P0-1：修复提醒时间与决策窗口倒挂（真实北京时间 + 双节点 `VALARM`）
- **涉及模块**：
  - `scripts/risk-calendar/generate-risk-calendar.mjs`
  - `public/calendar/GLOBAL_KEY.ics`
- **行为变更**：
  - 移除事件时间统一覆写为 `08:00` 的旧逻辑，完整保留真实北京时间（`Asia/Shanghai`），仅当事件无具体时刻（全天/日期型事件）时才使用默认 `08:00`–`09:00` 展示窗口。
  - 为 `🔴 critical` 事件写入双节点 `VALARM`（`-PT12H` 会前 12 小时风控决策预警 + `-PT30M` 临门提醒），并在 `VALARM` 的 `DESCRIPTION` 中明确区分；`🟠 high` 事件保留 `-PT30M` 提前提醒。

#### P0-2：消除 2026 年底悬崖（2027 全年固定事件 + 多年度自动加载）
- **涉及模块**：
  - `data/fixed-events-2027.json`
  - `scripts/risk-calendar/generate-risk-calendar.mjs`
  - `.github/workflows/update-calendar-feed.yml`
- **行为变更**：
  - 新增 `2027` 全年 150 条美股宏观（FOMC 8 次、FOMC 纪要、NFP/CPI/PPI/PCE 各 12 次）、衍生品（OPEX 含四巫日、指数期权最后交易日、VIX）及 A股 / 港股制度性固定风险事件数据。
  - 升级数据加载机制为自动按文件名排序扫描合并 `data/fixed-events-*.json`，并同步更新 `.github/workflows/update-calendar-feed.yml` 的 `git add` 规则覆盖多年度数据与全部 `.ics` 文件。

#### P0-3：主动推送脚本与 GitHub Actions Workflow（安全脱敏）
- **涉及模块**：
  - `scripts/risk-calendar/send-risk-digest.mjs`
  - `.github/workflows/push-risk-digest.yml`
  - `package.json`
- **行为变更**：
  - 新增 `send-risk-digest.mjs` 主动推送脚本，直接复用 `generate-risk-calendar.mjs` 的 SSOT 事件聚合导出；支持 `--mode=weekly`、`--mode=daily`、`--date=YYYY-MM-DD` 与 `--dry-run`。
  - 支持环境变量 `FEISHU_WEBHOOK_URL`（飞书交互卡片）与 `BARK_URL`（兼容带/不带尾斜杠，`group=FinancialCalendar`）；双变量未配置时打印配置指引并以退出码 `0` 优雅退出。
  - 新增 `.github/workflows/push-risk-digest.yml`：周一北京时间 `08:30` 发送周度核弹总览、周一至周五北京时间 `19:30` 发送日度红级预警；手动 `workflow_dispatch` 默认 `dry_run: true`。
  - 新增 npm 脚本：`digest:weekly`、`digest:daily`、`digest:weekly:dry-run`、`digest:daily:dry-run`。

#### P1-1：超级波动日共振聚合
- **涉及模块**：
  - `scripts/risk-calendar/generate-risk-calendar.mjs`
- **行为变更**：
  - 按北京时间日期统计 `🔴 critical` 事件，同一天存在 `>=2` 个红级事件（如 `2026-12-10` FOMC + CPI、2027 多次 FOMC + PCE/CPI）时自动生成置顶事件 `🚨 [共振预警] 超级波动日：<事件简称1> + <事件简称2>...`。
  - 凌晨触发的共振日预警自动锚定在前一日北京时间 `20:00`–`20:30` 美股盘前决策窗，确保提醒永远落在共振爆发之前不过期。

#### P1-2：低噪音分流订阅 `CRITICAL_ONLY.ics` 与官网/文档升级
- **涉及模块**：
  - `scripts/risk-calendar/generate-risk-calendar.mjs`
  - `public/calendar/CRITICAL_ONLY.ics`
  - `public/index.html`
  - `README.md`
  - `CHANGELOG.md`
- **行为变更**：
  - 新增低噪音红级精选订阅文件 `CRITICAL_ONLY.ics`（日历名 `阿文极简红级风险日历`），仅保留 `level === 'critical'` 事件与自动聚合的超级波动日共振预警。
  - 升级 `public/index.html` 为深色玻璃拟态双订阅入口页，提供 `GLOBAL_KEY.ics` 与 `CRITICAL_ONLY.ics` 双卡片、一键复制链接与状态反馈、v1.1.0 核心能力卡片及客户端订阅指引，零外部依赖。
  - 更新 `README.md` 上方说明文档（完整保留历史 `## 更新日志` 记录），补充双订阅分流、真实北京时间与双 `VALARM` 机制、多年度数据扩展及飞书 / Bark Secrets 一步配置指南。
  - 新增 `CHANGELOG.md` 记录版本变更明细与标准回滚指令。

#### 测试与安全防线
- **涉及模块**：
  - `tests/calendar-v1-1-upgrade.test.mjs`
  - `package.json`（`npm test`）
  - `.github/workflows/push-risk-digest.yml`
- **行为变更**：
  - 新增专项单元测试覆盖：真实北京时间与 `2026-12-10 03:00` FOMC 双节点 `VALARM`、多年度自动扫描与 2027 关键事件覆盖、超级波动日共振防过期断言、`GLOBAL_KEY.ics` 与 `CRITICAL_ONLY.ics` 双产出与过滤、飞书/Bark 本地 mock HTTP server 推送与优雅降级、以及 Public 仓库防密钥泄露扫描。
  - 严格执行 Public 公开仓库安全红线：所有推送凭据（`FEISHU_WEBHOOK_URL`、`BARK_URL`）仅通过 GitHub Actions Secrets 注入，严禁硬编码或打印敏感值。

#### QA R1 质检与 Designer P2 返修
- **数据与协议合规**：
  - 修正 `2027-12-22` VIX 期权到期日日期数据，确保 2027 年衍生品日程准确。
  - 升级 ICS 折行逻辑为符合 RFC 5545 规范的 75-octet UTF-8 安全折行，避免多字节中文字符在折行边界被截断。
- **推送与自动化健壮性**：
  - 优化每日主动推送时间窗口为零重叠窗口，并为外发请求补充超时保护，避免重复推送与长耗时挂起。
  - 强化 `run-update.sh` 与 GitHub Actions CI 工作流健壮性，提升异常处理与执行稳定性。
- **前端体验与版本文档同步**：
  - 统一 `public/index.html` 与 `README.md` 中的每日自动更新时刻文案为北京时间 `18:00`（对应 UTC `0 10 * * 1-5`），并同步 `package-lock.json` 版本号至 `1.1.0`、修正 `v0.1.0` 回滚基线日期为 `2026-12-06`。
  - 优化 `public/index.html` 移动端按钮 `.btn` 触控热区（`min-height: 44px;`），并为 `handleCopy` 在现代剪贴板 API 与降级复制均失败时增加非打断式友好提示（`复制失败，请手动长按链接复制`）。

### 一键回滚命令

如上线后出现异常，可通过以下任一方式快速回滚至 `v0.1.0` 稳定基线（`2744d6bb20f7189776cd1c5aba770cfc5514b921`）：

- **安全撤销提交（推荐，保留完整 Git 历史）**：

```bash
git revert --no-commit 2744d6bb20f7189776cd1c5aba770cfc5514b921..HEAD && git commit -m "revert: 回滚至 v0.1.0 基线 2744d6bb"
```

- **紧急硬回退基线（慎用，会重置分支指针）**：

```bash
git checkout main && git reset --hard 2744d6bb20f7189776cd1c5aba770cfc5514b921
```

---

## [v0.1.0] - 2026-12-06

- **基线提交 SHA**：`2744d6bb20f7189776cd1c5aba770cfc5514b921`
- **基线能力摘要**：
  - 提供单一全量 ICS 订阅文件 `public/calendar/GLOBAL_KEY.ics` 及静态首页 `public/index.html`。
  - 内置 2026 年固定风险事件（`data/fixed-events-2026.json`）、35 只重点美股财报跟踪与阶段A/B复盘、中金所 IH/IF/IC/IM 持仓与次日复盘自动抓取链路。
  - 集成 GitHub Actions 交易日定时更新、GitHub Pages 自动部署及 `README.md` 自动更新日志记录。
