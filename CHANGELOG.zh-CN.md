---
changelogVersion: 1
plugin: "apimasterai_apimaster"
version: "2.0.0"
locale: "zh-CN"
---
# Changelog

## [2.0.0]

### Added

- 新增公开市场价格预览、视频时长与参考素材分项、生成模式、音频和分辨率计费。
- Vidu 视频与封面使用本地签名链接。

### Changed

- 同步图片仅返回 Base64。任务提交、轮询与转发错误采用中性提示。
- 分离旧式计费倍率和动态用量字段。

### Migration

- 使用原版 New API。需要图片链接时改用异步接口。核对价格预览，共用模型的任务价格单独配置。
