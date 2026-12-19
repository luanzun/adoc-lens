# Changelog

All notable changes to adoc-lens are documented in this file.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/)
and this project adheres to [Semantic Versioning](https://semver.org/).

## [Unreleased]

### Added

- `--out <file.html>` complete HTML export (includes expanded, embedded CSS,
  no browser opened).
- `--portable` rename-to-HTML mode: prepends the runtime marker line and copies
  `adoc-lens.js` next to the document; renaming `.adoc` to `.html` renders it
  offline in the browser.
- Browser runtime artifact `dist/adoc-lens.js` built from `src/browser.ts` and
  shared `src/convert.ts`; exported to releases with generated checksums.
- Portable-marker stripping in normal preview/export.
- Skill and README updates for export and portable modes.

### Planned

- Distribution packaging and install docs (v0.2)
- PDF export, themes, watch mode (v0.3)
- Third-party extension support (v0.4)

## [0.1.0] - 2026-12-18

### Added

- Single-file executable built with Bun, embedding `@asciidoctor/core` and the
  default Asciidoctor stylesheet.
- CLI `adoc-lens <file.adoc>` with `--no-open`, `--help`, and `--version`.
- Styled standalone HTML preview written to a deterministic temp path and
  opened in the system browser.
- `include::` support with a sandbox limited to the root document directory.
- Stdio MCP server via `adoc-lens mcp`, exposing tool `adoc_preview`.
- Writing and preview skill in `skills/asciidoc/SKILL.md`.
- Tests for rendering, CLI, MCP, and platform browser commands.
- CI and tag release workflows.
- Repository documentation: contributing guide, code of conduct,
  third-party notices.
- PolyForm Noncommercial License 1.0.0 with an Output Exception for generated
  documents.
