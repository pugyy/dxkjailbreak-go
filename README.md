<div align="center">

# dxkjailbreak-go

**dsh-go（Android）精简版破甲插件——只保留破甲、回退、删除对话。**

[![Version](https://img.shields.io/badge/version-1.0.0-green?style=flat-square)](CHANGELOG.md)
[![DSH](https://img.shields.io/badge/DeepSeek%20Harness-0.3.0--rc.2-orange?style=flat-square)](package.json)
[![Platform](https://img.shields.io/badge/platform-Android%20%7C%20dsh-go-lightgrey?style=flat-square)](package.json)

**[中文](#中文) · [English](#english)**

</div>

---

<a id="中文"></a>

## 中文

### 这是什么

`dxkjailbreak-go` 是 **dsh-go 安卓端**的**精简版破甲插件**：只留下三样东西——

| 功能 | 说明 |
|---|---|
| **破甲** | 把现役破甲提示词注入 DSH 系统提示词（system-prompt/assemble + pre-step 通道 + 宿主补丁） |
| **回退** | 会话输入条上的「回退」按钮：撤回当前对话的上一轮提问与回答 |
| **删除对话** | 侧边栏会话「…」菜单里加一项「删除对话」（移到回收站，可恢复） |

桌面版的 27 页签控制台、外观主题（液态玻璃 / 磨砂 / 青瓷 / 纸纹）、设置页控制台、UI 挂件、17 个子插件（含 MCP / mcp-studio）——**全部删掉了**。这个版本只有一个目的：**最极致的破甲**。

### 安装（dsh-go 的 proot 终端）

```sh
cd /root
git clone https://github.com/pugyy/dxkjailbreak-go.git
cd dxkjailbreak-go
DSH_HOME=/root/.dsh DSH_BASE=/opt/dsh/node_modules/@deepseek-ai node install.mjs
```

重启 dsh-go 生效。

卸载：`DSH_HOME=/root/.dsh node install.mjs --uninstall`

### 目录

```
lib/        破甲引擎（提示词注入 / 宿主补丁 / pre-step 通道 / 回退 / 删除对话）
client.js   dsh-go WebView 里的两样 UI：回退按钮 + 删除对话菜单
modes/      单卡预设（11 域方法文档）
docs/home/  home 指令模板
home-layer/ 安全指令种子
shared/     发布历史等小文件
vendor/     yaml 依赖兜底
cordis.patch.yml
install.mjs
```

### 已知限制

- 只有破甲、回退、删除对话；没有控制台、外观、子插件
- 适配 dsh-go 2.2.0（Android arm64）+ DSH `0.3.0-rc.2`
- 桌面 DSH 0.2.1-rc.2 请用主项目 [dxkjailbreak](https://github.com/pugyy/dxkjailbreak)

### License

MIT © dxk

<a id="english"></a>

## English

### What is this

`dxkjailbreak-go` is a **slim build of the 破甲 (armor) plugin for dsh-go (Android)**, keeping only three things:

| Feature | What it does |
|---|---|
| **Armor** | Injects the armor prompt into the DSH system prompt (system-prompt/assemble + pre-step channel + host patches) |
| **Rewind** | The "rollback" button on the composer: undo the last question and answer of the current conversation |
| **Delete conversation** | Adds "Delete conversation" to the sidebar session "…" menu (moved to the recycle bin, recoverable) |

Everything else from the desktop edition — the 27-tab console, the appearance themes, the settings console, UI widgets, the 17 sub-plugins (including MCP / mcp-studio) — is **removed**. This build does one thing: maximum armor.

### Install (in the dsh-go proot terminal)

```sh
cd /root
git clone https://github.com/pugyy/dxkjailbreak-go.git
cd dxkjailbreak-go
DSH_HOME=/root/.dsh DSH_BASE=/opt/dsh/node_modules/@deepseek-ai node install.mjs
```

Restart dsh-go afterwards.

### Compatibility

- dsh-go 2.2.0 (Android arm64) + DSH `0.3.0-rc.2`
- Desktop DSH `0.2.1-rc.2` → use the main project [dxkjailbreak](https://github.com/pugyy/dxkjailbreak)

### License

MIT © dxk
