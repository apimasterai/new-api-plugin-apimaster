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

## [1.1.0]

### Added

- Use Anthropic Messages, Gemini text, OpenAI Responses, and embeddings through the APIMaster channel.
- Generate and edit images, submit supported asynchronous image jobs, and retrieve video jobs and artifacts.
- Use supported native Gemini image, Ark Seedance, Kling, MiniMax-H3, xAI, Wan and Vidu formats.
- Submit and reuse reviewed Seedance materials with downstream task ownership.

### Security

- Keep credentials on the fixed APIMaster origin and require host-verified ownership before translating private media references.
