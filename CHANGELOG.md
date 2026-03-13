# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [1.0.1] - 2026-03-14

### Added

- **Blacklist**: Added ability to blacklist files using regex.

### Fixed

- Fixed issue with files not being sorted correctly.

## [1.0.0] - 2026-01-31

### Added

- Initial release of Prox.
- **Quick Pick Switch**: Navigate sibling files visually (`Ctrl+Alt+U`).
- **Cycle Navigation**: Rapidly move to next (`Alt+I`) or previous (`Alt+U`) sibling files.
- **Smart Tab Management**: Logic for handling dirty files and preview tabs to reduce clutter.
- Configuration settings for excluding patterns (`prox.excludePatterns`) and managing tab behavior.
- VS Code command `prox.settings` to quickly access extension settings.
