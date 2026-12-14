---
changelogVersion: 1
plugin: "apimasterai_apimaster"
version: "2.1.0"
locale: "en"
translations:
  zh-CN: CHANGELOG.zh-CN.md
---
# Changelog

## [2.1.0]

### Added

- Price Grok by resolution and seconds, Kling motion by mode and charged seconds, and Vidu Q4 Preview and both PixVerse models by measured tokens.
- Add native PixVerse and Vidu paths, price coverage checks, markup and an optional tool for plugin-specific pricing.

### Changed

- Serve PixVerse video through the gateway. Wait for usage on native token tasks before accepting successful delivery.
- Resolve two Gemini image preview aliases in the task price feed.

### Migration

- Upgrade the plugin before previewing version=2.1 prices. Select and apply rates as an administrator. The legacy endpoint and existing site prices remain unchanged.
