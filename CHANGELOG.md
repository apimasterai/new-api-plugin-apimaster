---
changelogVersion: 1
plugin: "apimasterai_apimaster"
version: "2.0.0"
locale: "en"
translations:
  zh-CN: CHANGELOG.zh-CN.md
---
# Changelog

## [2.0.0]

### Added

- Preview public Marketplace rates and price video time, references, generation modes, audio and resolution.
- Serve Vidu video and cover files through signed local links.

### Changed

- Synchronous images return Base64 only. Submission, polling and relay failures use neutral messages.
- Separate legacy price multipliers from dynamic usage facts.

### Migration

- Use stock New API. Switch to asynchronous images for links. Review pricing previews and configure task overrides separately for shared models.
