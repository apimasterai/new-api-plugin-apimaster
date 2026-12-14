---
changelogVersion: 1
plugin: "apimasterai_apimaster"
version: "1.4.0"
locale: "en"
translations:
  zh-CN: CHANGELOG.zh-CN.md
---
# Changelog

## [1.4.0]

### Added

- Retrieve asynchronous images and Kling image outputs through gateway artifacts without falling back to upstream links.
- Price images by resolution and distinguish requested tiers from reported tiers.
- Disable legacy paths with the optional gateway controls and keep diagnostic messages in a private file with the optional rc.52 patch.

### Changed

- Task failures now use neutral client messages.
