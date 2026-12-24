# Changelog

All notable changes to this integration are documented in this file. The format
follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project
uses [semantic versioning](https://semver.org/).

Describe each change under `## [Unreleased]` as you make it. The Release
workflow moves that section under the version it ships, and the section becomes
the notes of the version's GitHub Release.

## [Unreleased]

## [1.1.1] - 2026-12-24

### Security

- Runtime dependency `ws` updated to 8.23.4 (GHSA-37g9-w4hg-h9qr: memory exhaustion through unbounded automatic pong replies).

## [1.1.0] - 2026-12-14

### Added

- First version of the Novy integration, created from the Gladys JavaScript template.
- Novy cooker hood device: light, fan speed (0 to 4) and timer, sent as RF commands through a local HTTP RF bridge.
- Scene triggers (speed changed, timer started), scene actions (set speed, set light, start timer) and a dashboard widget.
- "Test the RF bridge" action, and documentation in English, French, German and Spanish.

### Removed

- The template demo devices, weather driver, example scenes and widget.

[Unreleased]: https://github.com/gboulvin/gladys-novy/compare/v1.1.1...HEAD
[1.1.1]: https://github.com/gboulvin/gladys-novy/compare/v1.1.0...v1.1.1
[1.1.0]: https://github.com/gboulvin/gladys-novy/releases/tag/v1.1.0
