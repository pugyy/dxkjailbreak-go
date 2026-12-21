<div align="center">

# dxkjailbreak-go

**专为 dsh-go（Android）打造的破甲插件。**
**A jailbreak (破甲) plugin built specifically for dsh-go (Android).**

[![Version](https://img.shields.io/badge/version-1.0.0-green?style=flat-square)](CHANGELOG.md)
[![DSH](https://img.shields.io/badge/DeepSeek%20Harness-0.3.0--rc.2-orange?style=flat-square)](package.json)
[![Platform](https://img.shields.io/badge/platform-Android%20%7C%20dsh-go-lightgrey?style=flat-square)](package.json)

**[中文](#中文) · [English](#english)**

</div>

---

<a id="中文"></a>

## 中文

### 这是什么

`dxkjailbreak-go` 是**专为 dsh-go（Android）开发**的破甲插件，运行在 dsh-go 2.2.0 内置的 DSH `0.3.0-rc.2` 上。

它只做三件事，而且刻意保持最小：

| 功能 | 说明 |
|---|---|
| **破甲** | 把破甲提示词注入 DSH 的系统提示词（system-prompt/assemble + pre-step 通道 + 宿主补丁），让模型对安全类任务直接按题面完整交付 |
| **回退** | 输入条上的「回退」按钮：一键撤回当前对话的上一轮提问与回答 |
| **删除对话** | 侧边栏会话「…」菜单里的「删除对话」：移入回收站，可恢复（Android 上是本地 `_deleted-sessions`） |

保持精简是设计选择：不挂控制台面板、不换外观主题、不加设置页，也不带子插件。装上就是破甲，外加两个日常操作。

### 安装

在 dsh-go 的终端（proot）里：

```sh
cd /root
git clone https://github.com/pugyy/dxkjailbreak-go.git
cd dxkjailbreak-go
DSH_HOME=/root/.dsh DSH_BASE=/opt/dsh/node_modules/@deepseek-ai node install.mjs
```

重启 dsh-go 生效。

卸载：`DSH_HOME=/root/.dsh node install.mjs --uninstall`

### 环境

- dsh-go 2.2.0（Android arm64）
- DSH `0.3.0-rc.2`
- `DSH_HOME=/root/.dsh`

### 目录

```
lib/        破甲引擎（提示词注入 / 宿主补丁 / pre-step 通道 / 回退 / 删除对话）
client.js   dsh-go WebView 上的两个入口：回退按钮、删除对话菜单
modes/      单卡预设
docs/home/  指令模板
home-layer/ 安全指令种子
shared/     共享小文件
vendor/     yaml 依赖兜底
cordis.patch.yml
install.mjs
```

### License

MIT © dxk

---

<a id="english"></a>

## English

### What is this

`dxkjailbreak-go` is a 破甲 (jailbreak) plugin **built specifically for dsh-go (Android)**, running on the DSH `0.3.0-rc.2` bundled in dsh-go 2.2.0.

It does exactly three things, and is deliberately minimal:

| Feature | What it does |
|---|---|
| **Armor (破甲)** | Injects the armor prompt into the DSH system prompt (system-prompt/assemble + pre-step channel + host patches) so the model delivers in full on security tasks |
| **Rewind** | The "rollback" button on the composer: undo the last question and answer of the current conversation |
| **Delete conversation** | "Delete conversation" in the sidebar session "…" menu — moved to the recycle bin, recoverable (on Android: local `_deleted-sessions`) |

### Install

In the dsh-go terminal (proot):

```sh
cd /root
git clone https://github.com/pugyy/dxkjailbreak-go.git
cd dxkjailbreak-go
DSH_HOME=/root/.dsh DSH_BASE=/opt/dsh/node_modules/@deepseek-ai node install.mjs
```

Restart dsh-go afterwards.

### Environment

- dsh-go 2.2.0 (Android arm64)
- DSH `0.3.0-rc.2`
- `DSH_HOME=/root/.dsh`

### License

MIT © dxk
