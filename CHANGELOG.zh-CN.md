---
changelogVersion: 1
plugin: "apimasterai_apimaster"
version: "1.4.0"
locale: "zh-CN"
---
# Changelog

## [1.4.0]

### Added

- 异步图片和可灵图片通过网关下载，缺少可用文件时不会回传上游地址。
- 支持按图片规格配置计费表达式，区分请求规格和上游回执规格。
- 可通过配套网关配置禁用旧路径，通过可选的 rc.52 补丁记录私有诊断信息。

### Changed

- 任务失败时向客户端返回中性提示。
