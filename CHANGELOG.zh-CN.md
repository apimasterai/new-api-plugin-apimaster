---
changelogVersion: 1
plugin: "apimasterai_apimaster"
version: "2.1.0"
locale: "zh-CN"
---
# Changelog

## [2.1.0]

### Added

- Grok 按分辨率和秒数计价，Kling 动作控制按模式和计费秒数计价。Vidu Q4 Preview、PixVerse V6.0 和 C1 按回执 Token 结算。
- 新增 PixVerse 与 Vidu 原生路径、价格覆盖检查、统一加价和可选的专属价格同步工具。

### Changed

- PixVerse 只返回网关视频链接。原生 Token 任务缺少有效用量时继续查询。
- 两个 Gemini 图片预览别名可直接查价。

### Migration

- 先升级插件，再预览 version=2.1 价格。站长确认后应用所选模型。旧接口和现有站点定价保持原样。
