---
changelogVersion: 1
plugin: "apimasterai_apimaster"
version: "1.1.0"
locale: "zh-CN"
---
# Changelog

## [1.1.0]

### Added

- 通过 APIMaster 渠道使用 Anthropic Messages、Gemini 文本、OpenAI Responses 和向量接口。
- 支持生成和编辑图片、提交适用的异步图片任务，以及查询视频任务和下载结果。
- 支持部分 Gemini 图片、Ark Seedance、可灵、MiniMax-H3、xAI、Wan 和 Vidu 原生格式。
- 支持提交 Seedance 素材审核，并按下游任务所属账号复用审核通过的素材。

### Security

- 渠道凭据只发往固定的 APIMaster 地址，私有素材引用转换前由网关验证归属。
