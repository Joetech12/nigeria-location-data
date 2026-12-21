# Changelog

All notable changes to `nigeria-location-data` will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.3.2] - 2026-12-21

### Fixed
- Fixed an issue where an invalid or missing state would still trigger an "unknown" LGA validation error, which was misleading. Skipped LGA validation when the state is unresolved (Thanks to [@Jonathanthedeveloper](https://github.com/Jonathanthedeveloper) in PR #1).

## [1.3.1] - 2026-12-21

### Removed
- Removed broken quick links ("Build locally" and "Ship a release") from `README.md`.

## [1.3.0] - 2026-12-21

### Added
- **JSON Data Exports**: You can now import raw JSON data directly from the package without needing a JavaScript execution environment. Files are exported at `nigeria-location-data/data/states.json`, `nigeria-location-data/data/lgas.json`, and `nigeria-location-data/data/places.json`.
- **Test Coverage**: Added `c8` for test coverage metrics.
- **CI/CD**: Added GitHub Actions workflow to run tests automatically.

### Changed
- **README Updates**: Added the `getPlaces` usage documentation that was previously missing. Included CI/CD and test coverage badges.

## [1.2.3] - 2026-12-18
- Initial tracking of changes.
