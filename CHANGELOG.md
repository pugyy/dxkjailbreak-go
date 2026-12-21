# 更新日志

## 1.0.0 — 精简版

- **只保留三样：破甲、回退、删除对话**。其余桌面版功能（27 页签控制台、外观主题、设置页 UI、界面挂件）**全部删除**。
- **破甲保留**：system-prompt/assemble + pre-step 通道 + 宿主补丁（DSH 0.3.0-rc.2 64/87 生效）+ 拒绝重试。
- **回退 / 删除对话**：`client.js` 只留「输入条回退按钮」与「侧边栏会话菜单 → 删除对话」两个入口。
- **子插件全删（17 个，含 MCP / dsh-mcp-studio）**：`plugins/` 目录、`dsh.subplugins`、`cordis.patch.yml` 中的 `@dxkjailbreak/*` 引用一并清除。
- **瘦身**：删除 `refs/`、`skills/`、`deploy/`、`tools/`、`test/`、`bin/`、`docs/ui`、`client.settings.js`、`.github/`。
- 适配 dsh-go 2.2.0（Android arm64）+ DSH `0.3.0-rc.2`。
