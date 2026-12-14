---
changelogVersion: 1
plugin: "apimasterai_apimaster"
version: "1.3.0"
locale: "zh-CN"
---
# Changelog

## [1.3.0]

### Added

- 通过 `GET /v1/images/tasks/TASK_ID` 获取异步图片和 Midjourney 结果，通过 `GET /v1/seedance2/private-avatar/assets/TASK_ID` 查询 Seedance 素材审核。
- 可灵、MiniMax、Wan、Vidu 和 Grok 视频接口支持不带 `/apimaster` 的路径。旧路径继续可用。
