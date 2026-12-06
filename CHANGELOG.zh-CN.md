---
changelogVersion: 1
plugin: "apimasterai_apimaster"
version: "1.1.1"
locale: "zh-CN"
---
# Changelog

## [1.1.1]

### Fixed

- 通用视频提交按模型能力发送任务级幂等头，修复 MiniMax-H3、标准 Wan、Grok Imagine Video、Veo 等不支持幂等头的模型提交失败问题；保留图片、素材审核和支持幂等的视频模型的保护。
