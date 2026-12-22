# Changelog

## 0.3.0 - 2026-12-22

### Added

- Optional `onError(error, context)` on the sound template to report audio failures; expected browser errors (`NotAllowedError`, `AbortError`) are ignored (`e1b1d0c`)

### Changed

- Audio calls (`play`, resume, stop) no longer throw unhandled errors: they go to `onError` (`e1b1d0c`)
- Lint fails on warnings and on TODO/FIXME comments (`8c34f80`, `5855f1c`)
- CI workflow, `CLAUDE.md`, `.nvmrc` and `engines` (`8c34f80`, `55e30e6`)
- Repo formatted with Prettier (`2dbb327`)

## 0.2.0

- Initial published version (`3e07822`)
