---
changelogVersion: 1
plugin: "apimasterai_apimaster"
version: "1.3.0"
locale: "en"
translations:
  zh-CN: CHANGELOG.zh-CN.md
---
# Changelog

## [1.3.0]

### Added

- Retrieve asynchronous image and Midjourney results at `GET /v1/images/tasks/TASK_ID` and Seedance asset reviews at `GET /v1/seedance2/private-avatar/assets/TASK_ID`.
- Use Kling, MiniMax, Wan, Vidu and Grok video routes without the `/apimaster` prefix. Existing routes remain available.
