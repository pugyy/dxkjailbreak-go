# 更新日志

## 1.0.0

- **dxkjailbreak-go 正式版首发**：完整版 dxkjailbreak 工程（87 条宿主补丁 / 27 页签控制台 / 17 个子插件 / 全套测试）——面向 **dsh-go（Android）** 与 **DSH 0.3.0-rc.2**。
- **双版本支持**：同一份插件同时支持 0.2.1-rc.2 与 0.3.0-rc.2——宿主补丁两套锚点并存（桌面 66/87、0.3.0 64/87，均 0 待清洗），0.3.0 上补齐 complete 预设保留注入、每步系统提示替换、messages system 字段、跑码/工具审批文案中性化、steer 恢复。
- **0.3.0-rc.2 子插件兼容**：mcp-studio 的 peerDeps 扩到 0.3.0；scanner-tools、semgrep-audit 补 `dsh.bundle` 声明——20 个 bundle 全部加载、零 skip。
- **0.3.0-rc.2 安装**：安装器 profile 自动探测（desktop / web）；兼容声明放宽到 `>=0.2.1-rc.2 <0.4.0`。
