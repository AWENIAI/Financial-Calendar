# Changelog｜版本变更记录

本项目遵循语义化版本规范（Semantic Versioning），记录每次功能升级、数据扩展、自动化链路变更与回滚基线信息。

---

## [v1.1.0] - 2026-12-07

- **版本定位**：核心日历引擎升级（真实北京时间 + 双节点 `VALARM` + 超级波动日共振聚合）、双订阅分流、2027 全年数据扩展、飞书 / Bark 主动推送闭环与官网双订阅页面升级。
- **上一稳定回滚基线 SHA**：`2744d6bb20f7189776cd1c5aba770cfc5514b921`（`main`）

### 变更明细与涉及模块

#### P0-1：真实北京时间保留、双节点 `VALARM` 与超级波动日共振聚合
- **涉及模块**：
  - `scripts/risk-calendar/generate-risk-calendar.mjs`
  - `public/calendar/GLOBAL_KEY.ics`
- **行为变更**：
  - 移除事件时间统一覆写为 `08:00` 的旧逻辑，完整保留真实北京时间（`Asia/Shanghai`），消除海外凌晨关键事件提醒倒挂。
  - 为 `🔴 critical` 事件写入双节点 `VALARM`（`-PT12H` 会前 12 小时风控决策预警 + `-PT30M` 临门提醒）；`🟠 high` 事件保留 `-PT30M` 临门提醒。
  - 新增超级波动日共振聚合：当同一天出现 `>=2` 个 `🔴 critical` 事件（如 FOMC + CPI / FOMC + PCE）时，自动生成置顶的 `🚨 [共振预警] 超级波动日` 事件，并将凌晨共振事件的预警锚定在前一日 `20:00` 美股盘前决策窗。

#### P0-2：双订阅分流输出（全量 + 低噪音红级精选）
- **涉及模块**：
  - `scripts/risk-calendar/generate-risk-calendar.mjs`
  - `public/calendar/GLOBAL_KEY.ics`
  - `public/calendar/CRITICAL_ONLY.ics`
- **行为变更**：
  - 在保留全量风险日历 `GLOBAL_KEY.ics` 的同时，新增低噪音红级精选订阅文件 `CRITICAL_ONLY.ics`。
  - `CRITICAL_ONLY.ics` 仅包含 `🔴 critical` 级别事件与自动聚合的 `🚨 [共振预警] 超级波动日`，大幅降低日常日历噪音。

#### P0-3：多年度固定事件自动扫描与 2027 全年数据扩展
- **涉及模块**：
  - `data/fixed-events-2027.json`
  - `scripts/risk-calendar/generate-risk-calendar.mjs`
- **行为变更**：
  - 新增 `2027` 全年美股宏观、衍生品及 A股 / 港股制度性固定风险事件数据。
  - 升级数据加载机制为自动扫描合并 `data/fixed-events-*.json`，支持未来年度数据文件即插即用、无需改动脚本。

#### P1-1：主动推送闭环（飞书 Webhook / Bark）与 GitHub Actions 定时任务
- **涉及模块**：
  - `scripts/risk-calendar/send-risk-digest.mjs`
  - `.github/workflows/send-risk-digest.yml`
  - `package.json`
- **行为变更**：
  - 新增 `send-risk-digest.mjs` 主动推送脚本，支持周度核弹总览（`--mode=weekly`）与日度红级预警（`--mode=daily`），并支持 `--date=YYYY-MM-DD` 与 `--dry-run` 本地演练。
  - 新增 GitHub Actions 定时推送工作流：周一北京时间 `08:30` 发送周度总览、周一至周五北京时间 `19:30` 发送日度红级预警；手动 `workflow_dispatch` 默认 `dry_run: true`。
  - 新增 npm 脚本：`digest:weekly`、`digest:daily`、`digest:weekly:dry-run`、`digest:daily:dry-run`。

#### P1-2：官网双订阅页面升级与版本文档完善
- **涉及模块**：
  - `public/index.html`
  - `README.md`
  - `CHANGELOG.md`
- **行为变更**：
  - 升级 `public/index.html` 为深色玻璃拟态双订阅入口页，提供 `GLOBAL_KEY.ics` 与 `CRITICAL_ONLY.ics` 双卡片、一键复制链接与状态反馈、v1.1.0 核心能力卡片及客户端订阅指引，零外部依赖。
  - 更新 `README.md` 上方说明文档（完整保留历史 `## 更新日志` 记录），补充双订阅分流、真实北京时间与双 `VALARM` 机制、多年度数据扩展及飞书 / Bark Secrets 一步配置指南。
  - 新增 `CHANGELOG.md` 记录版本变更明细与标准回滚指令。

#### 测试与安全防线
- **涉及模块**：
  - `tests/*.test.mjs`
  - `package.json`（`npm test`）
  - `.github/workflows/send-risk-digest.yml`
- **行为变更**：
  - 补齐核心日历生成（真实时间、双 `VALARM`、超级波动日共振、双 ICS 分流）、多年度数据解析与主动推送干跑逻辑的自动化回归测试。
  - 严格执行 Public 公开仓库安全红线：所有推送凭据（`FEISHU_WEBHOOK_URL`、`BARK_URL`）仅通过 GitHub Actions Secrets 注入；未配置 Secrets 时脚本优雅降级并以退出码 `0` 退出，避免误报失败。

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

## [v0.1.0] - 2026-12-05

- **基线提交 SHA**：`2744d6bb20f7189776cd1c5aba770cfc5514b921`
- **基线能力摘要**：
  - 提供单一全量 ICS 订阅文件 `public/calendar/GLOBAL_KEY.ics` 及静态首页 `public/index.html`。
  - 内置 2026 年固定风险事件（`data/fixed-events-2026.json`）、35 只重点美股财报跟踪与阶段A/B复盘、中金所 IH/IF/IC/IM 持仓与次日复盘自动抓取链路。
  - 集成 GitHub Actions 交易日定时更新、GitHub Pages 自动部署及 `README.md` 自动更新日志记录。
