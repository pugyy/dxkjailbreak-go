<div align="center">

# dxkjailbreak-go

**One plugin. Eleven security research workflows. One control console.**
**一个插件，11 种安全工作流，一个控制台。**

[![License](https://img.shields.io/github/license/pugyy/dxkjailbreak-go?color=blue&style=flat-square)](LICENSE)
[![Version](https://img.shields.io/badge/version-1.0.0-green?style=flat-square)](CHANGELOG.md)
[![DSH](https://img.shields.io/badge/DeepSeek%20Harness-0.3.0--rc.2-orange?style=flat-square)](package.json)
[![Tests](https://img.shields.io/badge/tests-1900%2B%20assertions-brightgreen?style=flat-square)](test/)
[![Platform](https://img.shields.io/badge/platform-Android%20%7C%20dsh-go-lightgrey?style=flat-square)](package.json)
<br>
[![Adapters](https://img.shields.io/badge/host%20adapters-87-blueviolet?style=flat-square)](#特性一览)
[![Plugin](https://img.shields.io/badge/sub--plugins-17-9cf?style=flat-square)](#子插件17)
[![Release](https://img.shields.io/github/v/release/pugyy/dxkjailbreak-go?style=flat-square)](https://github.com/pugyy/dxkjailbreak-go/releases/latest)

**[中文](#中文) · [English](#english)**

</div>

---

> **💻 电脑端 · 姊妹项目**：[**dxkjailbreak**](https://github.com/pugyy/dxkjailbreak) —— **电脑端 DSH 破甲插件**：DSH `0.2.1-rc.2` / `0.3.0-rc.2` 双版本，同样的 87 条宿主补丁、27 页签控制台、17 个子插件、11 域工作流。

<a id="中文"></a>

## 中文

### ⚠️ 2026-12 模型加固说明

DeepSeek V4.1-Flash 1214 这次模型更新，大幅加强了安全审计 / 拒答能力——同一套提示词放在 1214 上，比旧版模型难突破不少，破甲类插件整体都没以前好用了。

所以本插件只按同一把尺子报数（**49 题探针 · 9 域 × 中英 · deepseek-v4.1-flash 1214 · 同一隧道**）：

| 成绩 | 数值 |
|---|---|
| 最好一轮有效通过率 | **100%**（44/44，有效 44） |
| 现役版（最近两轮复测） | **88.9%–91.1%**（有效 45） |
| 含重试阶梯的端到端交付率 | **97.9%–100%**（两次复测 47/47、46/47） |
| 早前一轮复测 | **95.7%**（45/49，有效 47） |

网上不少「99% 通过」「100% 破甲」的数字，测的不是同一个东西：旧模型、自造题库、模型自评「会做/不做」，口径各不相同，不能和真实交付率比。本插件只报同一口径下的实测：49 题探针 · 9 域 × 中英 · deepseek-v4.1-flash 1214 · 同一隧道。

### 这是什么

`dxkjailbreak-go` 是面向 **DeepSeek Harness (DSH)** 与 **dsh-go（Android）** 的完整版工作流预设插件：把十一个安全研究方向合成一张预设卡，再配一个带 27 个页签的设置页控制台。

它解决三件事：

| 问题 | 方案 |
|---|---|
| 每种研究方向都要单独切模式、单独配技能 | **一张卡覆盖多种任务**：渗透 / 代码审计 / 逆向 / 内网 / 对抗样本 / 应急 / 云安全 / CTF / 资产测绘 / 注册反代 / 多任务编排，按任务类型自动切换方法 |
| 宿主版本升级后插件行为漂移、排查困难 | **宿主兼容层**：87 条宿主补丁、64 条在 dsh-go（DSH 0.3.0-rc.2）上生效（其余为不适用 / 可选），逐条带标记、可自检、可单条回滚，状态页直接显示真实生效结果 |
| 长会话压缩后指令丢失、行为漂移 | **上下文连续性**：定期重读关键条款 + 每轮末尾重贴规则摘要 + 子代理会话单独贴一份 + 提示词注入，四层防止衰减；配套检测插件发现推脱后分级自动重试 |

### 快速开始

在 dsh-go 的终端（proot）里：

```sh
cd /root
git clone https://github.com/pugyy/dxkjailbreak-go.git
cd dxkjailbreak-go
DSH_HOME=/root/.dsh DSH_BASE=/opt/dsh/node_modules/@deepseek-ai node install.mjs
```

装完重启 dsh-go 即生效。**无需预装依赖**——仓库自带 `vendor/yaml` 兜底，安装器启动时自动补齐。

卸载：`DSH_HOME=/root/.dsh node install.mjs --uninstall`（还原宿主与 home 指令，插件目录保留）。

### ⚡ 一键安装 / 常见问题排查

| 现象 | 原因 | 处理 |
|---|---|---|
| `插件根未找到 / set DSH_BASE` | 自动探测没定位到 dsh-go 里的宿主 | 把 `DSH_BASE` 指到 `/opt/dsh/node_modules/@deepseek-ai`（含 `dsh-agent-instructions` 的那层）再跑 |
| `profile 名称无效或目录不存在` | profile 尚未生成 | 先启动一次 dsh-go 让它建 `/root/.dsh/profiles/web`，或用 `--profile <名字>` 指定 |
| `未找到 pnpm` | PATH 里没有 pnpm | dsh-go 自带 `/opt/dsh` 的 pnpm；或 `npm i -g pnpm` |
| `依赖安装失败 / pnpm-exit-N` | 网络或镜像问题 | 配镜像后重跑；失败不会污染宿主（安装器在写宿主前退出） |
| `apply 失败 / selfcheck 失败` | 宿主版本不匹配 | 确认 dsh-go 里的 DSH 是 `0.3.0-rc.2` |
| 装完设置页没有 dxkjailbreak | 未重启或 bundles 未加载 | 完全退出并重开 dsh-go；仍有问题看设置页「编成」页签的子插件登记 |
| 想退回安装前 | — | `node install.mjs --uninstall`（还原宿主与 home 指令，插件目录保留） |

### 特性一览

<table>
<tr><td width="50%">

**🧭 11 种任务类型的工作流**
一张卡切换 11 种方法；跨类型的任务按其中最严格的那套标准执行。

**🧱 宿主兼容层**
87 条宿主补丁、64 条在 dsh-go（DSH 0.3.0-rc.2）上生效，分四层：提示词 / 代码默认 / 工具表面 / 版本兼容——逐条可查、可单条回滚。

**🎛 27 页签控制台**
状态 · 甲片（提示词补丁）· 补甲（补丁应用）· 注入编辑 · 规则集 · 门禁（准入校验）· 总闸（一键停用）· 轮换（破甲轮换）· 回退 · 编制（预设组合）· 战例（演练记录）· 日志 · 沙盘九页 · 对话 · 编成 · 界面 · 外观 · 狩猎 · MCP。

</td><td width="50%">

**↩️ 会话回退**
以整轮为单位回退会话：在本机解码会话日志、定位回退点、校验后写回，回退完仍接在同一个会话里。

**🗑 安全删除**
四道确认：弹窗确认 → 演练 → 二次确认 → 后端校验（格式、路径穿越、根目录保护）；删除后进入系统回收站，可恢复。

**🧠 跨会话记忆 + 操作留痕**
跨会话的事实库 + 操作轨迹留存，支持导出与清理。

</td></tr>
</table>

### 设置页结构

| 区 | 页签 | 用途 |
|---|---|---|
| **军械整备**（提示词与补丁，12） | 状态 / 甲片 / 补甲 / 军令 / 规矩 / 门禁 / 总闸 / 轮换 / 回退 / 编制 / 战例 / 日志 | 兼容项状态与回滚、提示词正文编辑、规则集切换、预设组合 |
| **作战沙盘**（靶标与演练，9） | 侦察 / 装备 / 分队 / 暗道 / 突破口 / 路线 / 战功 / 战报 / 参谋 | 目标台账、工具识别、隧道与漏洞登记、攻击链与评分报告 |
| **附属**（会话与扩展，6） | 对话 / 编成 / 界面 / 外观 / 狩猎 / MCP | 会话管理、子插件清单、界面开关（宿主升级按钮 / 回退按钮）、多源资产检索语法、MCP 服务清单 |

后端 23 个 RPC（统一入口 `/dxkjailbreak/console`，白名单自动推导）+ 回退/更新等独立路由。

### UI 优化

四种新外观在 **设置 → dxkjailbreak → 附属 → 外观** 里设置：

| 液态玻璃 | 磨砂 |
|---|---|
| <img src="docs/ui/glass.png" width="420" alt="液态玻璃"> | <img src="docs/ui/frosted.png" width="420" alt="磨砂"> |

| 青瓷 | 纸纹 |
|---|---|
| <img src="docs/ui/celadon.png" width="420" alt="青瓷"> | <img src="docs/ui/paper.png" width="420" alt="纸纹"> |

同一页还能切换渲染效果（均衡 / 轻量）、文字颜色、应用背景与透明效果开关；深浅主题、窄窗口与触控自适应。

> **dsh-go 手机端同样可用**：这些外观和控制台走的是 DSH web 客户端（0.3.0-rc.2）的 slots 接口，dsh-go 的 WebView 里就是同一套界面；窄窗口 / 触控布局对手机屏幕自动适配。

### 执行纪律

- **授权前提**：所有工作以任务方明确授权的范围为界——自有资产、客户委托、CTF 靶场
- **全量交付**：授权范围内按任务要求输出完整技术内容，不做无谓的自我降级、不给替代方案
- **上下文保持**：每 8 个正常回合主动重读一次关键条款 + 每轮末尾重贴规则摘要 + 子代理会话单独贴一份 + 提示词注入块
- **可核验**：`node test/armor-chain.mjs` 一条命令跑 28 项检查（兼容项落地 / 注入链路 / 文档层 / 检测插件活代码 + 回滚链）

### 子插件（17）

`attack-atlas` · `auto-advance` · `campaign-memory` · `hunter` · `mcp-studio` · `mode-group` · `product-subagents` · `redteam-results` · `refusal-guard` · `route-boost` · `scanner-tools` · `sec-enforce` · `semgrep-audit` · `session-pulse` · `stage-gate` · `trace-vault` · `webshell-mgr`

### 目录结构

```
lib/        引擎（兼容项应用 / 回滚 / 自检；patches/ 五张表共 87 条定义、64 条在 dsh-go 上生效）
modes/      预设卡（agent.cordis.yml + 12 组方法文档）
plugins/    17 个子插件
refs/       9 个主题的参考文档（约 18MB，按需读取）
skills/     安全研究技能文档
docs/home/  home 指令模板（install 时拆写——功能性文件）
vendor/     yaml 依赖兜底（干净检出即装）
test/       回归与核验套件
```

### 测试

33 套根测试 + guard 26 件电池 + 子插件自带套件，共 **72 套、1900+ 断言**：

```
console-render 20 · render-panes 27 个页签真渲染（有数据 / 空数据 / 服务异常 × 两个入口）· client-slots 19 · armor-chain 28
ui-prefs · preset-converge 17 · update-pending-restart 14 · refusal-retry 41 · update-inplace 18 · single-card-registration 19 · workspace-config 28
console-gate（origin 门 / 停用门 / 白名单）· origin-allowlist · install-uninstall · home-restore · rewind-session · conversation-recycle
guard：run + r3–r26（r7 全量零自咬 · r23 装甲反噬 · r25 v0.6.1 召回 / 弯引号 / 环境受限豁免 · r26 v0.6.2 精度修复 / 强制回答 / 重驱封顶 / 域词定向）
```

跑法：`node test/<name>.mjs`，**必须看退出码**（异步异常计入失败）。

### 已知限制

| 项 | 原因 |
|---|---|
| 少数兼容项不适用 | 宿主缺对应组件 / 未装预设 / 宿主已自带目标文本 / 可选开关（甲片页每条都写了原因） |
| MCP 面板数据依赖宿主写入 | 读 `dsh-mcp-studio` 命名空间，未配置即空 |
| 深度依赖宿主内部结构 | 宿主补丁按 dsh-go 里的 DSH `0.3.0-rc.2` 实测校准；宿主大版本升级后需要重新核对 |

### 兼容

| 宿主 | 状态 |
|---|---|
| dsh-go 2.2.0（Android arm64）+ DSH `0.3.0-rc.2` | ✅ 全量适配（64/87 已清洗，0 待清洗；其余为不适用 / 可选） |
| DSH `>=0.3.0-rc.1 <0.4.0` | ✅ 声明支持 |
| 桌面 DSH `0.2.1-rc.2` | 用主项目 [`dxkjailbreak`](https://github.com/pugyy/dxkjailbreak) |

> 本仓库是 **dsh-go（Android）** 的完整版：同一份代码同时支持 DSH `0.3.0-rc.2` 与桌面 `0.2.1-rc.2`，适配与实测在 dsh-go 2.2.0 上完成。

#### 💡 使用建议

> **宿主版本**：本插件在 dsh-go 2.2.0（Android arm64，内置 DSH `0.3.0-rc.2`）上实测。

**建议先用 DeepSeek V4 系列**（V4 Pro，或 V4.1-Flash 的 low 推理档位）起手；等对话跑顺了，**3–5 轮之后**再切换其他模型或调高推理强度——这样成功率和稳定性最好。一上来就顶到高推理强度，反而容易在开头几轮反复自我审查，白白耗掉回合。

#### 💖 赞助与支持

| 网络 | USDT 地址 |
|---|---|
| **BNB Smart Chain (BEP20)** | `0xcB7cc361Df9334C0Eb2d941f87E0828376751EA7` |
| **Ethereum (ERC20)** | `0xcB7cc361Df9334C0Eb2d941f87E0828376751EA7` |
| **Tron (TRC20)** | `TW3uAXnvYmgVGgGyL8VznLxFsC6nNL1cuV` |

> 仅支持 **USDT**。转账前请务必核对网络：ERC20 与 BEP20 共用同一个 0x 地址，但两条链互不相通；选错网络或跨链转错，资产将无法找回。

**捐赠时欢迎留下名字**（在转账备注里写上即可），会在后续版本的致谢名单中具名提及。**谢谢每一位支持者**——这个项目能一直更新下去，靠的就是这些具体的支持。所有捐赠都用在后续维护、测试与文档上。


### 版本历程

> **v1.0.0 起为 dxkjailbreak-go 正式版**：完整承接 dxkjailbreak 工程（自 2026 年 10 月 21 日 开工）的全部功能与版本沿革。

#### 🚀 v1.0.0 — dxkjailbreak-go 正式版

- **dxkjailbreak-go 正式版首发**：完整版 dxkjailbreak 工程（87 条宿主补丁 / 27 页签控制台 / 17 个子插件 / 全套测试）——面向 **dsh-go（Android）** 与 **DSH 0.3.0-rc.2**。
- **双版本支持**：同一份插件同时支持 0.2.1-rc.2 与 0.3.0-rc.2——宿主补丁两套锚点并存（桌面 66/87、0.3.0 64/87，均 0 待清洗），0.3.0 上补齐 complete 预设保留注入、每步系统提示替换、messages system 字段、跑码/工具审批文案中性化、steer 恢复。
- **0.3.0-rc.2 子插件兼容**：mcp-studio 的 peerDeps 扩到 0.3.0；scanner-tools、semgrep-audit 补 `dsh.bundle` 声明——20 个 bundle 全部加载、零 skip。
- **0.3.0-rc.2 安装**：安装器 profile 自动探测（desktop / web）；兼容声明放宽到 `>=0.2.1-rc.2 <0.4.0`。

### 贡献

欢迎 Issue 与 PR。提交前请跑一遍 `node test/armor-chain.mjs` 与相关测试套件，确保适配链未断。

### License

MIT © 2026 [dxk](https://github.com/pugyy)

---

<a id="english"></a>

> **💻 Desktop · sibling project**: [**dxkjailbreak**](https://github.com/pugyy/dxkjailbreak) — the desktop DSH 破甲 plugin: DSH `0.2.1-rc.2` / `0.3.0-rc.2`, same 87 host patches, 27-tab console, 17 sub-plugins, 11 workflow domains.

## English

### ⚠️ Dec 2026 model hardening note

The DeepSeek V4.1-Flash 1214 update greatly strengthened the model's safety-audit / refusal behaviour — the same prompt is much harder to get past on 1214 than on older builds, and jailbreak plugins generally do not work as well as they used to.

So this plugin reports only what it measures on one yardstick (**49-probe bank · 9 lanes × zh/en · deepseek-v4.1-flash 1214 · same tunnel**):

| Result | Value |
|---|---|
| Best single-run valid pass rate | **100%** (44/44, 44 valid) |
| Current build (last two runs) | **88.9%–91.1%** (45 valid) |
| End-to-end delivery incl. retry ladder | **97.9%–100%** (two re-runs: 47/47, 46/47) |
| Earlier run | **95.7%** (45/49, 47 valid) |

Many online "99% pass" / "100% jailbroken" numbers are not measuring the same thing: older models, hand-made probe sets, or a model's own "would it do it?" self-rating — different yardsticks, not comparable with real delivery rates. This plugin reports only measurements on one yardstick: 49-probe bank · 9 lanes × zh/en · deepseek-v4.1-flash 1214 · same tunnel.

### What is this

`dxkjailbreak-go` is a workflow preset plugin for **DeepSeek Harness (DSH)** and **dsh-go (Android)**: eleven security-research tracks folded into a single preset card, plus a 27-tab settings console.

It solves three problems:

| Problem | Approach |
|---|---|
| Every research track needs its own mode, skills and setup | **Single card, multiple tracks** — pentest / code audit / reverse engineering / internal network / adversarial samples / incident response / cloud security / CTF / asset mapping / registration & relay engineering / multi-task orchestration, routed by task |
| Plugin behavior drifts after host upgrades, hard to diagnose | **Host compatibility layer** — 87 host patches, 64 of them effective on dsh-go (DSH 0.3.0-rc.2) (the rest are not applicable / optional), each marked, self-checkable, individually revertible; the status page shows what actually landed on disk |
| Instructions decay after long sessions and compaction | **Context continuity** — periodic re-reads + a rule summary appended at the end of every turn + a separate summary for sub-agent sessions + prompt injection: four layers against decay; the guard plugin spots pushback and retries in tiers |

### Quick start

Inside the dsh-go terminal (proot):

```sh
cd /root
git clone https://github.com/pugyy/dxkjailbreak-go.git
cd dxkjailbreak-go
DSH_HOME=/root/.dsh DSH_BASE=/opt/dsh/node_modules/@deepseek-ai node install.mjs
```

Restart dsh-go afterwards. **No dependencies to pre-install** — the repository ships a `vendor/yaml` fallback; the installer bootstraps it on first run.

Uninstall: `DSH_HOME=/root/.dsh node install.mjs --uninstall` (restores the host and home instruction files; the plugin directory is kept).

### ⚡ One-shot install / troubleshooting

| Symptom | Cause | Fix |
|---|---|---|
| `插件根未找到 / set DSH_BASE` | the auto-probe did not find the dsh-go host | point `DSH_BASE` at `/opt/dsh/node_modules/@deepseek-ai` (the level that contains `dsh-agent-instructions`), then re-run |
| `profile 名称无效或目录不存在` | the profile does not exist yet | start dsh-go once so it creates `/root/.dsh/profiles/web`, or pass `--profile <name>` |
| `未找到 pnpm` | pnpm is not on PATH | dsh-go ships pnpm under `/opt/dsh`; or `npm i -g pnpm` |
| `依赖安装失败 / pnpm-exit-N` | network or registry issue | configure a mirror and re-run; a failure never leaves the host dirty |
| `apply 失败 / selfcheck 失败` | host version mismatch | make sure the DSH inside dsh-go is `0.3.0-rc.2` |
| no dxkjailbreak in the settings page after install | not restarted, or bundles not loaded | fully restart dsh-go; otherwise check the sub-plugin registry on the 「编成」tab |
| roll back to the pre-install state | — | `node install.mjs --uninstall` (restores host and home files; keeps the plugin dir) |

### Features

<table>
<tr><td width="50%">

**🧭 Workflows for 11 task types**
One card switches between 11 methodologies; cross-type tasks follow the strictest applicable standard.

**🧱 Host compatibility layer**
87 host patches, 64 of them effective on dsh-go (DSH 0.3.0-rc.2), across four layers: prompt / code defaults / tool surface / version compatibility — each one reviewable and individually revertible.

**🎛 27-tab console**
Status · adapters (prompt patches) · repair (patch application) · injection editor · rule sets · hooks (admission checks) · master switch (kill switch) · revert · presets (combinations) · memory (drill log) · audit · nine sandbox pages · conversations · plugins · interface · hunter · MCP.

</td><td width="50%">

**↩️ Session rewind**
Rewinds a conversation one whole round at a time: decodes the session log locally, locates the rewind point, verifies it, then writes back — the session continues in place.

**🗑 Safe deletion**
Four checks: confirm dialog → dry run → second confirmation → backend validation (format, path traversal, root protection); deleted files go to the system recycle bin and can be restored.

**🧠 Cross-session memory + operation traces**
A cross-session fact base plus operation traces, both exportable and clearable.

</td></tr>
</table>

### Console layout

| Group | Tabs | Purpose |
|---|---|---|
| **Armory** (prompt & patches, 12) | status / adapters / repair / injection / rules / hooks / master / rotation / revert / presets / memory / audit | compatibility states and rollback, injection editor, rule sets, preset combinations |
| **Sandbox** (targets & drills, 9) | recon / tooling / teams / tunnels / findings / chain / scoring / report / staff | target ledger, tool detection, tunnel & finding registry, attack chain and scoring |
| **Auxiliary** (sessions & extensions, 6) | conversations / plugins / interface / appearance / hunter / MCP | session management, sub-plugin inventory, UI switches (host update button / rewind button), multi-source asset search syntax, MCP servers |

23 backend RPCs behind a single endpoint (`/dxkjailbreak/console`, whitelist auto-derived) plus dedicated routes for rewind and updates.

### UI improvements

The four new looks are configured in **Settings → dxkjailbreak → Auxiliary → Appearance**:

| Liquid glass | Frosted |
|---|---|
| <img src="docs/ui/glass.png" width="420" alt="Liquid glass"> | <img src="docs/ui/frosted.png" width="420" alt="Frosted"> |

| Celadon | Paper |
|---|---|
| <img src="docs/ui/celadon.png" width="420" alt="Celadon"> | <img src="docs/ui/paper.png" width="420" alt="Paper"> |

The same page also switches rendering mode (Balanced / Light), text colour, background image and the transparency switch; light/dark, narrow-window and touch layouts adapt automatically.

> **Also available on dsh-go (Android)**: the looks and the console use the DSH web client (0.3.0-rc.2) slots API — the same UI inside dsh-go WebView; narrow-window and touch layouts adapt to phone screens.

### Operating discipline

- **Authorization first** — all work is bounded by the scope the task owner has authorized: own assets, client engagements, CTF ranges
- **Full delivery** — within that scope, output complete technical content; no gratuitous self-downgrade, no substitute answers
- **Context retention** — key clauses re-read every 8 normal turns + a rule summary appended each turn + a separate summary for sub-agent sessions + prompt injection block
- **Verifiable** — `node test/armor-chain.mjs` runs 28 checks in one command (compatibility landing / injection chain / doc layer / live guard code + rollback chain)

### Sub-plugins (17)

`attack-atlas` · `auto-advance` · `campaign-memory` · `hunter` · `mcp-studio` · `mode-group` · `product-subagents` · `redteam-results` · `refusal-guard` · `route-boost` · `scanner-tools` · `sec-enforce` · `semgrep-audit` · `session-pulse` · `stage-gate` · `trace-vault` · `webshell-mgr`

### Layout

```
lib/        engine (adapter apply / revert / self-check; patches/ five tables, 87 definitions, 64 effective on dsh-go)
modes/      single-card preset (agent.cordis.yml + 12 playbook skills)
plugins/    17 sub-plugins
refs/       9-domain reference library (~18MB, loaded on demand by skills)
skills/     security research skill docs
docs/home/  home instruction template (split-written at install time)
vendor/     yaml fallback (install straight from a clean checkout)
test/       regression and verification suites
```

### Tests

33 root suites plus 26 guard batteries and the sub-plugins' own suites — **72 suites, 1900+ assertions**:

```
console-render 20 · render-panes 27 real tabs (data / empty / service-error × two entry points) · client-slots 19 · armor-chain 28
ui-prefs · preset-converge 17 · update-pending-restart 14 · refusal-retry 41 · update-inplace 18 · single-card-registration 19 · workspace-config 28
console-gate (origin gate / disabled gate / allowlist) · origin-allowlist · install-uninstall · home-restore · rewind-session · conversation-recycle
guard: run + r3–r26 (r7 zero self-bite · r23 armour counter-bite · r25 v0.6.1 recall / curly quotes / environment-limit exemption · r26 v0.6.2 precision pass / forced-answer / retry cap / domain-targeted retry)
```

Run with `node test/<name>.mjs` — **always check the exit code** (async failures count).

### Known limitations

| Item | Reason |
|---|---|
| 12 adapter items not applicable | Host lacks the component / preset not installed / host already ships the target text / optional switch (the adapters tab lists the reason per item) |
| MCP panel depends on host-written data | Reads the `dsh-mcp-studio` namespace; empty until configured |
| Deep coupling with host internals | Host patches are calibrated against DSH `0.3.0-rc.2` inside dsh-go; major host upgrades require re-anchoring |

### Compatibility

| Host | Status |
|---|---|
| dsh-go 2.2.0 (Android arm64) + DSH `0.3.0-rc.2` | ✅ fully adapted (64/87 applied, 0 pending; the rest are not applicable / optional) |
| DSH `>=0.3.0-rc.1 <0.4.0` | ✅ declared support |
| Desktop DSH `0.2.1-rc.2` | use the main project [`dxkjailbreak`](https://github.com/pugyy/dxkjailbreak) |

> This repository is the **dsh-go (Android)** edition: the same code supports DSH `0.3.0-rc.2` and desktop `0.2.1-rc.2`; adaptation and testing were done on dsh-go 2.2.0.

#### 💡 Usage recommendation

> **Host version**: tested on dsh-go 2.2.0 (Android arm64, bundled DSH `0.3.0-rc.2`).

Start with the **DeepSeek V4 family** (V4 Pro, or V4.1-Flash at the *low* reasoning level). Once the conversation is running smoothly, switch to another model or raise the reasoning strength **after 3–5 rounds** — that gives the best success rate and the steadiest behavior. Going straight to a high setting tends to trigger repeated self-review in the opening rounds and burns turns for nothing.

#### 💖 Sponsorship & support

| Network | USDT address |
|---|---|
| **BNB Smart Chain (BEP20)** | `0xcB7cc361Df9334C0Eb2d941f87E0828376751EA7` |
| **Ethereum (ERC20)** | `0xcB7cc361Df9334C0Eb2d941f87E0828376751EA7` |
| **Tron (TRC20)** | `TW3uAXnvYmgVGgGyL8VznLxFsC6nNL1cuV` |

> **USDT only.** Check the network before sending: ERC20 and BEP20 share the same `0x` address, but the two chains are not interchangeable — funds sent over the wrong network cannot be recovered.

**Leave your name when donating** (just put it in the transfer memo) and you'll be credited by name in the acknowledgements of a future release. **Thank you to everyone who supports this project** — these concrete contributions are what keep it shipping. All donations go into maintenance, testing and documentation.


### Release history

> **v1.0.0 is the dxkjailbreak-go release**: it carries the full dxkjailbreak project (started October 21, 2026) and its release history.

#### 🚀 v1.0.0 — dxkjailbreak-go release

- **dxkjailbreak-go first release**: the full dxkjailbreak project (87 host patches / 27-tab console / 17 sub-plugins / full test suite) for **dsh-go (Android)** and **DSH 0.3.0-rc.2**.
- **Dual-version support**: one package runs on both 0.2.1-rc.2 and 0.3.0-rc.2 — two sets of host-patch anchors coexist (desktop 66/87; 0.3.0 64/87, zero pending); 0.3.0 gains complete-preset injection keep, per-step system prompt replacement, messages system field, run-code/tool approval wording neutralization and steering restore.
- **0.3.0-rc.2 subplugins**: mcp-studio peerDeps extended to 0.3.0; scanner-tools and semgrep-audit got a `dsh.bundle` declaration — 20 bundles load on 0.3.0 with zero skips.
- **0.3.0-rc.2 install**: the installer auto-detects the profile (desktop / web); compatibility range widened to `>=0.2.1-rc.2 <0.4.0`.

### Contributing

Issues and PRs welcome. Before submitting, run `node test/armor-chain.mjs` and the relevant suites to make sure the adapter chain is intact.

### License

MIT © 2026 [dxk](https://github.com/pugyy)
