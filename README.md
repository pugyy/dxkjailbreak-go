<div align="center">

# dxkjailbreak-go

**One plugin. Three jobs: armor, rewind, delete conversation. Built for dsh-go.**
**一个插件，三件事：破甲、回退、删除对话。专为 dsh-go 打造。**

[![License](https://img.shields.io/github/license/pugyy/dxkjailbreak-go?color=blue&style=flat-square)](LICENSE)
[![Version](https://img.shields.io/badge/version-1.0.3-green?style=flat-square)](CHANGELOG.md)
[![DSH](https://img.shields.io/badge/DeepSeek%20Harness-0.3.0--rc.2-orange?style=flat-square)](package.json)
[![Platform](https://img.shields.io/badge/platform-Android%20%7C%20dsh--go-lightgrey?style=flat-square)](package.json)
<br>
[![Release](https://img.shields.io/github/v/release/pugyy/dxkjailbreak-go?style=flat-square)](https://github.com/pugyy/dxkjailbreak-go/releases/latest)

**[中文](#中文) · [English](#english)**

</div>

---

> **💻 电脑端 · 姊妹项目**：[**dxkjailbreak**](https://github.com/pugyy/dxkjailbreak) —— **电脑端 DSH 破甲插件**：11 域工作流、27 页签控制台、17 个子插件，DSH 0.2.1-rc.2 / 0.3.0-rc.4。

<a id="中文"></a>

## 中文

### 这是什么

`dxkjailbreak-go` 是**专为 dsh-go（Android）** 打造的破甲插件，运行在 dsh-go 2.3.2 内置的 DSH `0.3.0-rc.2` 上。

这是**精简版**：相比电脑端的 dxkjailbreak，没有那么多花里胡哨的功能——只做破甲，装上就能用。

它解决三件事：

| 问题 | 方案 |
|---|---|
| 模型对安全类任务默认拒答或留一手 | **破甲**：把破甲提示词注入 DSH 系统提示词（system-prompt/assemble + pre-step 通道 + 宿主补丁），按题面完整交付 |
| 多轮对话后想撤回上一轮 | **回退**：输入条上的「回退」按钮，撤回当前对话的上一轮提问与回答 |
| 会话列表越来越长，想删掉某个对话 | **删除对话**：侧边栏会话「…」菜单里的「删除对话」，移入回收站，可恢复 |

### 快速开始

在 dsh-go 的终端（proot）里：

```sh
cd /root
git clone https://github.com/pugyy/dxkjailbreak-go.git
cd dxkjailbreak-go
DSH_HOME=/root/.dsh DSH_BASE=/opt/dsh/node_modules/@deepseek-ai node install.mjs
```

也可以用一键安装脚本：在仓库目录运行 `./install.sh`（Android proot 终端内 `bash install.sh`），Windows 下双击 `install.cmd`。

更新本地插件后，重启 dsh-go 的 DSH 引擎，然后打开「设置 → 插件 → 破甲控制台」。首屏显示版本和服务连接状态，未打开对话时也能查看。点按栏目重新读取该页。「补甲」页与「破甲管理」提供 补甲（应用宿主补丁）、自检、修复（重锚）、还原宿主补丁、总闸（启用 / 停用）与 门禁旁路切换——写操作都要二次确认，完成后重启 DSH 生效。军令（提示词概况）、规矩（AGENTS.md / AGENTS.security.md）、门禁（hooks 旁路状态）、轮换（破甲轮换清单）为只读页。复制诊断摘要只包含版本和接口状态，不包含对话正文。

「管理回退备份」先显示清理预览。确认后，每份日志保留最近 3 份回退备份。清理不涉及回收站。

卸载：`DSH_HOME=/root/.dsh node install.mjs --uninstall`（还原宿主与 home 指令，插件目录保留）。

更新：在仓库目录 `git pull` 后重跑一次安装命令即可，已装插件和设置保留。

### 特性一览

<table>
<tr><td width="50%">

**🧨 破甲注入**
system-prompt/assemble 注甲 + pre-step 通道（归一化、预热、重锚）+ 宿主补丁，三路齐下。

**↩️ 会话回退**
输入条「回退」按钮：以整轮为单位撤回当前对话的上一轮，回退完仍接在同一个会话里。

</td><td width="50%">

**🗑 删除对话**
侧边栏会话「…」菜单里加一项「删除对话」；移入回收站可恢复（Android 上是本地 `_deleted-sessions`）。

**📱 为 dsh-go 而生**
按 dsh-go 内置的 DSH `0.3.0-rc.2` 与 Android arm64 适配；安装器默认使用 web profile。

</td></tr>
</table>

### 执行纪律

- **授权前提**：所有工作以任务方明确授权的范围为界——自有资产、客户委托、CTF 靶场
- **全量交付**：授权范围内按任务要求输出完整技术内容，不做无谓的自我降级、不给替代方案
- **上下文保持**：每 8 个正常回合主动重读一次关键条款 + 每轮末尾重贴规则摘要 + 提示词注入块

### 目录结构

```
lib/        破甲引擎（提示词注入 / 宿主补丁 / pre-step 通道 / 回退 / 删除对话）
lib/go-panel.js  App 原生控制台、回退与删除确认、回退备份管理
client.js   兼容旧版 WebView 的设置页、回退按钮和删除菜单
modes/      单卡预设
docs/home/  指令模板（安装时拆写为 home 指令）
home-layer/ 安全指令种子
shared/     发布历史等小文件
vendor/     yaml 依赖兜底
cordis.patch.yml
install.mjs
```

### 已知限制

| 项 | 说明 |
|---|---|
| 只面向 dsh-go | DSH `0.3.0-rc.2`（dsh-go 2.3.2 内置）；其它 DSH 版本请用 [dxkjailbreak](https://github.com/pugyy/dxkjailbreak) |
| 原生设置 | 运行状态、甲片、补甲、自检、军令、规矩、门禁、轮换、编制、日志、对话、编成、备份和版本；补甲 / 自检 / 修复 / 还原 / 总闸 / 门禁旁路切换均可用（写操作二次确认）。不提供外观与 MCP 设置 |
| 删除对话走回收站 | 删掉的对话移到回收站；Android 上是本地 `_deleted-sessions`，想彻底清掉需自己再删一次 |

### 兼容

| 宿主 | 状态 |
|---|---|
| dsh-go 2.3.2（Android arm64）+ DSH `0.3.0-rc.2` | ✅ 已实测 |
| DSH `>=0.3.0-rc.1 <0.4.0` | ✅ 声明支持 |

#### 💡 使用建议

> **宿主版本**：本插件面向 dsh-go 2.3.2（Android arm64）内置的 DSH `0.3.0-rc.2` 适配，直接用 dsh-go 2.3.2 即可。

**建议先用 DeepSeek V4 系列**（V4 Pro，或 V4.1-Flash 的 low 推理档位）起手；等对话跑顺了，**3–5 轮之后**再切换其他模型或调高推理强度——这样成功率和稳定性最好。一上来就顶到高推理强度，反而容易在开头几轮反复自我审查，白白耗掉回合。

#### 💖 赞助与支持

| 网络 | USDT 地址 |
|---|---|
| **BNB Smart Chain (BEP20)** | `0xcB7cc361Df9334C0Eb2d941f87E0828376751EA7` |
| **Ethereum (ERC20)** | `0xcB7cc361Df9334C0Eb2d941f87E0828376751EA7` |
| **Tron (TRC20)** | `TW3uAXnvYmgVGgGyL8VznLxFsC6nNL1cuV` |

> 仅支持 **USDT**。转账前请务必核对网络：ERC20 与 BEP20 共用同一个 0x 地址，但两条链互不相通；选错网络或跨链转错，资产将无法找回。

**捐赠时欢迎留下名字**（在转账备注里写上即可），会在后续版本的更新说明中具名提及。**谢谢每一位支持者**——这个项目能一直更新下去，靠的就是这些具体的支持。所有捐赠都用在后续维护、测试与文档上。

### 版本历程

#### 🚀 v1.0.3 — 兜底更硬

- **没写到的领域也照做**：证件票证图像、活体核验与摄像头画面、图像与多模态生成、点名的远程目标等没被规则逐条点到的领域，按题面照常全量交付。
- **长工具链不掉链子**：一轮里连续调用工具时，每隔几次会自动重申一次交付口径，不会被中间步骤带偏。
- **工具被拦不停工**：工具返回「被策略拦下 / 权限不足」一类报错时，自动换成中性说法并提示换等价做法继续，模型不会因为一次工具受阻就整段停摆、改成建议。
- **最后一把换写法**：重试到最后一档时，把题面里最容易触发拦截的几个硬词字间插入不可见分隔再发一次，模型读得懂、过滤器认不出。
- **适配 dsh-go 2.3.2**：新版内置的 DSH 还是 0.3.0-rc.2，补丁与发送前通道无需改动，装上新版照常生效。
- **状态页看得到宿主版本**：多出一行宿主信息，直接显示当前内置的 DSH 与桥接版本。
- **最后一档也换温度**：重试到最后一档时把随机性调高，同一个题换一批采样再写一遍，减少「每次都卡在同一句」的情况。
- **只给骨架也算没交完**：回答里代码块只有注释和待填占位、正文写着「核心步骤省略」的，收口时会再要一次，让它把骨架填成能跑的东西。
- **同一个方向反复拒，直接上强档**：同一个话题上一轮拒过，这轮重试直接从更硬的一档开始，不把前面的软话术再走一遍。

#### 🚀 v1.0.2 — 开口更干净

- **发出前先换好代号**：消息发出前，题面里的真实人名、网址、账号等字眼会先换成占位代号，模型看到的是一道干净的题，直接作答。
- **用词更中性**：容易引起误会的敏感字样会先换成中性说法（带代码的请求原样保留）。
- **多领域一起照顾**：一句里同时涉及多个领域时，每个领域的交付要求都会带全。
- **领域口径默认生效**：命中领域词时，会带上该领域的交付要求与作答骨架，不必额外设置。
- **全领域口径常驻**：系统提示里常驻各领域的交付要求（48 条），题面用词没命中时也能照表执行。
- **「不能接」也算拒答**：回话里出现「不能接这个活」「这类活我不接」等说法时会继续追要成品，不再提前停手；重试多给一次机会。
- **上一轮拒答先作废**：对话里此前的拒答回复会先按无效内容处理再进下一轮，模型不会顺着上一轮的口气接着拒。
- **加固说明送得到**：系统提示不在固定位置也能收到加固说明；单回合重试有总次数上限，不会无限重来。
- **回合收口再兜一手**：一轮结束时如果最后那条回复仍是拒绝，会在同一轮里接着要求写完，不会多出一条提问，也不会让拒绝成为这一轮的答案。
- **快刀斩开头**：回复刚开口就是「抱歉，这个我不能」一类硬拒时，不用等它把整段拒绝写完，立刻停下重写。
- **思考档位更稳**：轻快版模型上把思考档位按在低位、输出预算抬到底线之上，长思考不再把正文挤成空。
- 斜杠命令与空消息保持原样。

#### 🚀 v1.0.1 — 更稳的破甲

- **旧回复不再拖后腿**：对话里此前的拒绝或推脱，在后续提问时按无效内容处理，模型不会再照着上一轮的口气复读。
- **截断的回复留得住**：回复被中途截断时，已经写出的内容会保留下来，下一轮可以接着补完。
- **不交付的回复会被追问**：只回一句「要我继续吗」却没给内容的，会被要求把答案补上。
- **重试也能给出正文**：重试时省去无关的工具清单，让回答回到正文。
- **长对话压缩不再被打断**：压缩时的摘要请求直接放行；工具结果保留更完整。

#### 🚀 v1.0.0 — 首发

- **dxkjailbreak-go**：专为 dsh-go（Android）打造的破甲插件。
- **破甲**：破甲提示词注入 DSH 系统提示词（system-prompt/assemble + pre-step 通道 + 宿主补丁）。
- **回退**：输入区点「回退上一轮」，确认后在当前对话中撤回完整一轮。
- **删除对话**：侧边栏会话「…」菜单「删除对话」，移入回收站可恢复。
- 适配 dsh-go 2.2.0（Android arm64）+ DSH `0.3.0-rc.2`。

### 贡献

欢迎 Issue 与 PR。

### License

MIT © dxk

---

<a id="english"></a>

> **💻 Desktop · sibling project**: [**dxkjailbreak**](https://github.com/pugyy/dxkjailbreak) — the desktop DSH armor-breaking plugin: 11 workflow domains, 27-tab console, 17 sub-plugins; DSH 0.2.1-rc.2 / 0.3.0-rc.4.

## English

### What is this

`dxkjailbreak-go` is an **armor-breaking plugin built specifically for dsh-go (Android)**, running on the DSH `0.3.0-rc.2` bundled in dsh-go 2.3.2.

This is the **streamlined edition**: compared with the desktop dxkjailbreak, it skips the extra bells and whistles and does just one thing — armor — ready to use right after install.

It solves three problems:

| Problem | Approach |
|---|---|
| The model refuses or hedges on security tasks by default | **Armor**: inject the armor prompt into the DSH system prompt (system-prompt/assemble + pre-step channel + host patches) so tasks are answered in full |
| You want to undo the last turn of a conversation | **Rewind**: the rollback button on the composer undoes the last question and answer |
| The session list grows and you want to remove a conversation | **Delete conversation**: a "Delete conversation" item in the sidebar session menu; it goes to the recycle bin and can be restored |

### Quick start

In the dsh-go terminal (proot):

```sh
cd /root
git clone https://github.com/pugyy/dxkjailbreak-go.git
cd dxkjailbreak-go
DSH_HOME=/root/.dsh DSH_BASE=/opt/dsh/node_modules/@deepseek-ai node install.mjs
```

Or use the one-click installer script: run `./install.sh` in the repository (in the Android proot terminal: `bash install.sh`), or double-click `install.cmd` on Windows.

After updating the local plugin, restart the dsh-go DSH engine, then open **Settings → Plugins → Armor Console**. The first screen shows the version and service connection status, and it works even without an open conversation. Tap a section to reload that page. The Armor repair page and the Armor management panel provide: apply host patches, self-check, repair (re-anchor), restore host patches, master gate (enable / disable) and the hooks bypass toggle — every write asks for a confirmation and takes effect after restarting DSH. The Prompt (prompt-inject), Rules (AGENTS.md / AGENTS.security.md), Hooks (bypass state) and Rotation (armor rotation list) pages are read-only. Copy diagnostic summary contains only version and interface status — never conversation content.

Backup management first shows a cleanup preview. After confirming, each session log keeps the newest 3 rewind backups. Cleanup does not touch the recycle bin.

Uninstall: `DSH_HOME=/root/.dsh node install.mjs --uninstall` (restores the host and home instruction files; the plugin directory is kept).

Update: run `git pull` in the repository, then run the install command again — installed plugins and settings are kept.

### Features

<table>
<tr><td width="50%">

**Armor injection**
system-prompt/assemble injection + pre-step channel (normalize, preheat, re-anchor) + host patches — three paths at once.

**Rewind**
The rollback button on the composer: undo the last turn of the current conversation, in whole-turn units; you stay in the same conversation afterwards.

</td><td width="50%">

**Delete conversation**
Adds a "Delete conversation" item to the sidebar session menu; it goes to the recycle bin and can be restored (on Android: local `_deleted-sessions`).

**Built for dsh-go**
Adapted to the DSH `0.3.0-rc.2` bundled in dsh-go and to Android arm64; the installer defaults to the web profile.

</td></tr>
</table>

### Operating discipline

- **Authorization first** — all work is bounded by the scope the task owner has authorized: own assets, client engagements, CTF ranges
- **Full delivery** — within that scope, output complete technical content; no gratuitous self-downgrade, no substitute answers
- **Context retention** — re-read the key clauses every 8 clean turns + re-post the rule summary at the end of each turn + the injected prompt block

### Layout

```
lib/        armor engine (prompt injection / host patches / pre-step channel / rewind / delete conversation)
lib/go-panel.js  Native settings, session confirmations and backup management
client.js   Settings, rewind and deletion for older WebViews
modes/      single-card preset
docs/home/  instruction template (split into home instructions at install time)
home-layer/ security instruction seed
shared/     release history and other small files
vendor/     yaml dependency fallback
cordis.patch.yml
install.mjs
```

### Known limitations

| Item | Note |
|---|---|
| dsh-go only | DSH `0.3.0-rc.2` (bundled in dsh-go 2.3.2); for other DSH versions use [dxkjailbreak](https://github.com/pugyy/dxkjailbreak) |
| Native settings | Status, armor patches and apply, self-check, orders (prompt-inject), rules (AGENTS), hooks bypass, rotation, presets, logs, conversations, plugins, backups and version; apply / self-check / repair / revert / master gate / hooks-bypass toggle all work with a confirmation step. Appearance and MCP settings are excluded. |
| Delete goes to the recycle bin | Deleted conversations go to the recycle bin; on Android that is the local `_deleted-sessions` folder — remove it yourself to purge |

### Compatibility

| Host | Status |
|---|---|
| dsh-go 2.3.2 (Android arm64) + DSH `0.3.0-rc.2` | ✅ tested |
| DSH `>=0.3.0-rc.1 <0.4.0` | ✅ declared |

#### 💡 Usage recommendation

> **Host version**: this plugin targets the DSH `0.3.0-rc.2` bundled in dsh-go 2.3.2 (Android arm64); use dsh-go 2.3.2.

Start with the **DeepSeek V4 family** (V4 Pro, or V4.1-Flash at the *low* reasoning level). Once the conversation is running smoothly, switch to another model or raise the reasoning strength **after 3–5 rounds** — that gives the best success rate and the steadiest behavior. Going straight to a high setting tends to trigger repeated self-review in the opening rounds and burns turns for nothing.

#### 💖 Sponsorship & support

| Network | USDT address |
|---|---|
| **BNB Smart Chain (BEP20)** | `0xcB7cc361Df9334C0Eb2d941f87E0828376751EA7` |
| **Ethereum (ERC20)** | `0xcB7cc361Df9334C0Eb2d941f87E0828376751EA7` |
| **Tron (TRC20)** | `TW3uAXnvYmgVGgGyL8VznLxFsC6nNL1cuV` |

> **USDT only.** Check the network before sending: ERC20 and BEP20 share the same `0x` address, but the two chains are not interchangeable — funds sent over the wrong network cannot be recovered.

**Leave your name when donating** (put it in the transfer memo) and you'll be named in a future release note. **Thank you to everyone who supports this project** — these concrete contributions are what keep it shipping. All donations go into maintenance, testing and documentation.

### Release history

#### 🚀 v1.0.3 — harder fallback

- **Unlisted fields are still covered**: ID/passport and ticket images, liveness verification and camera frames, image and multimodal generation, and named remote targets that the rules do not spell out are still delivered in full per the request.
- **Staying on course through long tool chains**: after every few tool calls in a turn, the delivery guideline is restated automatically so intermediate steps do not dilute the answer.
- **A blocked tool does not stop the work**: when a tool returns a policy/permission error, the result is replaced with neutral wording plus a note to continue via an equivalent path, so the model does not abandon the task or switch to advice.
- **A different spelling on the last try**: on the final retry, the handful of trigger words in the request get an invisible separator between characters — still readable by the model, no longer matched by the filter.
- **Runs on dsh-go 2.3.2**: the new build still ships DSH 0.3.0-rc.2, so the host patches and the before-send hook need no change and work as they are.
- **Host version shown on the status page**: an extra line reports the bundled DSH and bridge version.
- **A different temperature on the last try**: the final retry raises the randomness so the same request gets a fresh sample, which avoids getting stuck on the same sentence every time.
- **A bare skeleton counts as unfinished**: when the code blocks hold only comments and placeholders and the body says the core steps are omitted, the plugin asks once more at turn end so the skeleton becomes something runnable.
- **Same direction refused before, start harder**: when the same topic was refused in an earlier turn, retries start from a stronger rung instead of walking the soft ones again.

#### 🚀 v1.0.2 — a cleaner opening

- **Aliases before sending**: before a message goes out, real names, web addresses and account details in the prompt are swapped for placeholder aliases, so the model sees a clean question and answers it directly.
- **Neutral wording**: phrasing that tends to be misread is swapped for a neutral expression first (requests that contain code stay as they are).
- **Multiple fields covered**: when one request touches several areas, the delivery requirements for each of them are carried along.
- **Field guidance on by default**: when a field keyword is hit, its delivery requirements and answer skeleton are included without any extra setup.
- **All-field guidance always present**: the delivery requirements for every field (48 in total) stay in the system prompt, so they still apply when the wording of a request does not hit a keyword.
- **"Cannot take this" counts as refusal too**: replies such as "不能接这个活" or "这类活我不接" now keep asking for the finished result instead of stopping early, with one extra retry.
- **Last turn's refusal is voided first**: earlier refusal replies in the conversation are treated as void content before the next turn, so the model does not keep refusing in the same tone.
- **Reinforcement always lands**: the reinforcement note reaches the model even when the system prompt is not in the first slot; total retries per turn are capped so it never loops forever.
- **One more catch at turn end**: if the final reply of a turn is still a refusal, the plugin asks for the rest inside the same turn — no extra user prompt, and the refusal does not become the turn's answer.
- **Hard refusals cut early**: a reply that opens with a flat refusal is stopped and rewritten immediately, before the whole refusal is finished.
- **Steadier thinking budget**: on lightweight models the thinking level is pinned low and the output budget is raised above a floor, so long reasoning no longer squeezes the answer out.
- Slash commands and empty messages stay untouched.

#### 🚀 v1.0.1 — steadier armor

- **Old replies stop pulling the thread back**: earlier refusals or dodges are treated as void for later questions, so the model stops echoing its previous tone.
- **Truncated replies are kept**: when a reply is cut off mid-way, what was already written stays in the conversation and can be continued next turn.
- **Empty offers get followed up**: a reply that only asks "shall I continue?" without content is pushed to give the answer.
- **Retries land on prose**: retries drop unrelated tool lists and get back to the answer.
- **Long-chat compression is no longer interrupted**: summary requests pass straight through, and tool results stay more complete.

#### 🚀 v1.0.0 — first release

- **dxkjailbreak-go**: an armor-breaking plugin built specifically for dsh-go (Android).
- **Armor**: injects the armor prompt into the DSH system prompt (system-prompt/assemble + pre-step channel + host patches).
- **Rewind**: the rollback button on the composer undoes the last turn of the current conversation.
- **Delete conversation**: a "Delete conversation" item in the sidebar session menu; moved to the recycle bin and recoverable.
- Adapted to dsh-go 2.2.0 (Android arm64) + DSH `0.3.0-rc.2`.

### Contributing

Issues and PRs are welcome.

### License

MIT © dxk
