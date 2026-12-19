# Changelog

All notable changes to adoc-lens are documented in this file.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/)
and this project adheres to [Semantic Versioning](https://semver.org/).

## [0.1.1] - 2026-12-19

### Fixed

- `--out` refuses to overwrite the source `.adoc` file.
- Relative link/image targets keep query strings and fragments when rewritten
  to local `file://` URLs.
- The MCP server reports the package version instead of a hard-coded value.

### Added

- Release assets include `LICENSE` and `THIRD_PARTY_NOTICES.md`; checksums
  cover all release files.
- README install notes for checksum verification and unsigned Windows/macOS
  binaries.

### Changed

- Third-party notices cover `@modelcontextprotocol/sdk`, `zod`, and the Bun
  runtime.

## [0.1.0] - 2026-12-19

### Added

- Single-file executable built with Bun, embedding `@asciidoctor/core`, the
  default Asciidoctor stylesheet, and `@modelcontextprotocol/sdk`.
- CLI `adoc-lens <file.adoc>` with `--no-open`, `--help`, and `--version`.
- Styled standalone HTML preview written to a deterministic temp path and
  opened in the system browser.
- `include::` support with a sandbox limited to the root document directory.
- Stdio MCP server via `adoc-lens mcp`, exposing tool `adoc_preview`.
- Complete HTML export via `--out <file.html>` (includes expanded, embedded
  CSS, no browser opened).
- Portable rename-to-HTML mode via `--portable`: prepends the runtime marker
  line and copies `adoc-lens.js` next to the document; renaming `.adoc` to
  `.html` renders it offline in the browser.
- Browser runtime artifact `adoc-lens.js` built from `src/browser.ts` and
  shared `src/convert.ts`; exported to releases with generated checksums.
- Portable-marker stripping in normal preview/export.
- Writing and preview skill in `skills/asciidoc/SKILL.md`.
- Tests for rendering, CLI, MCP, portable mode, and platform browser commands.
- CI matrix and tag release workflow.
- English and Simplified Chinese READMEs, contributing guide, code of conduct,
  security policy, and third-party notices.
- PolyForm Noncommercial License 1.0.0 with an Output Exception for generated
  documents.
