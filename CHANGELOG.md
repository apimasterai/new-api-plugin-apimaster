---
changelogVersion: 1
plugin: "apimasterai_apimaster"
version: "1.1.1"
locale: "en"
translations:
  zh-CN: CHANGELOG.zh-CN.md
---
# Changelog

## [1.1.1]

### Fixed

- Send task-scoped idempotency headers only for supported models on generic video submission routes, fixing submission compatibility for MiniMax-H3, standard Wan, Grok Imagine Video, Veo and other unsupported models. Retain image, review and supported video protections.
