# adoc-lens

[![License](https://img.shields.io/badge/license-PolyForm%20Noncommercial%201.0.0-blue.svg)](LICENSE)
[![Version](https://img.shields.io/badge/version-0.1.1-green.svg)](CHANGELOG.md)
[![CI](https://github.com/luanzun/adoc-lens/actions/workflows/ci.yml/badge.svg)](https://github.com/luanzun/adoc-lens/actions/workflows/ci.yml)
[![Platforms](https://img.shields.io/badge/platform-Windows%20%7C%20macOS%20%7C%20Linux-lightgrey.svg)](#install)
[![Asciidoctor.js](https://img.shields.io/badge/engine-Asciidoctor.js-red.svg)](https://github.com/asciidoctor/asciidoctor.js)
[![Bun](https://img.shields.io/badge/built%20with-Bun-black.svg)](https://bun.sh)
[![Node.js](https://img.shields.io/badge/Node.js-24%2B-339933.svg)](https://nodejs.org)
[![MCP](https://img.shields.io/badge/MCP-stdio-purple.svg)](https://modelcontextprotocol.io)

English | [简体中文](README.zh-CN.md)

A single-file AsciiDoc previewer and writing skill for AI coding tools.

AI tools write Markdown well, but terminal and chat agents usually cannot show
AsciiDoc (`.adoc`) as formatted output. `adoc-lens` turns an `.adoc` file into a
styled HTML page and opens it in the system browser. It ships as one executable
with the Asciidoctor engine embedded, so users do not need Ruby or Node.js at
runtime.

## Features

- Preview an `.adoc` file in the system browser with one command
- Export complete standalone HTML with `--out`
- Portable rename-to-HTML mode with `--portable` and the `adoc-lens.js` runtime
- Official AsciiDoc syntax via the official Asciidoctor.js engine
- `include::` directives resolved relative to the document, restricted to the
  document's directory
- Embedded default Asciidoctor stylesheet; no network requests
- Stdio MCP server exposing the `adoc_preview` tool
- AI writing and preview skill in `skills/asciidoc/SKILL.md`

## Install

### Download a release binary

Release assets are single executables per platform:

| Platform | Asset |
|---|---|
| Windows x64 | `adoc-lens-windows-x64.exe` |
| Linux x64 | `adoc-lens-linux-x64` |
| macOS arm64 | `adoc-lens-macos-arm64` |
| Browser runtime | `adoc-lens.js` |

Put the binary in a directory on `PATH` and make it executable on Unix:

```bash
chmod +x adoc-lens-linux-x64
```

Each release also includes `LICENSE`, `THIRD_PARTY_NOTICES.md`, and
`SHA256SUMS.txt`. Verify downloads with `sha256sum -c SHA256SUMS.txt`.

Release binaries are not code-signed. Windows SmartScreen/Defender or macOS
Gatekeeper may warn about them; verify the checksum and allow the file if you
trust it. On macOS, remove the quarantine flag after copying the binary:

```bash
xattr -d com.apple.quarantine adoc-lens-macos-arm64
```

Keep `adoc-lens.js` next to the binary so `--portable` can copy it next to
documents. You can point to another location with `ADOC_LENS_RUNTIME`.

### Build from source

Requires Node.js 24+ and npm. Bun is installed as a dev dependency and builds
the browser runtime and standalone executable.

```bash
npm ci
npm run build
# Windows: dist/adoc-lens.exe + dist/adoc-lens.js
# macOS / Linux: dist/adoc-lens + dist/adoc-lens.js
```

## Usage

```bash
adoc-lens report.adoc                      # render + open browser
adoc-lens report.adoc --no-open            # write temp preview HTML only (prints the path)
adoc-lens --out report.html report.adoc    # export complete HTML (no browser)
adoc-lens --portable report.adoc           # add rename-to-HTML line + copy adoc-lens.js
adoc-lens mcp                              # run stdio MCP server
adoc-lens --version
adoc-lens --help
```

The preview HTML is written to `<temp>/adoc-lens/`. Re-running the command for
the same source overwrites the same preview file.

### Portable rename-to-HTML mode

`adoc-lens --portable report.adoc` writes this marker line at the top of the
`.adoc` and copies `adoc-lens.js` into the same directory:

```html
<script src="adoc-lens.js" data-adoc-lens-runtime></script><textarea hidden data-adoc-lens-source>
```

Rename `report.adoc` to `report.html` and open it in a browser: the runtime
renders the AsciiDoc source with the embedded stylesheet and replaces the page.
This works offline. Constraints:

- Single-file documents only: `include::` is not supported in this browser mode
- `adoc-lens.js` must stay in the same directory as the renamed `.html`
- Normal `adoc-lens` preview and `--out` automatically strip the marker line
- Relative images keep working because the HTML stays in the document directory

## Connect AI tools

### Tools with skills and shell access

Copy `skills/asciidoc/` into the tool's skills directory, then ask the agent to
write an `.adoc` document. The skill instructs it to run `adoc-lens <file>`
after writing or editing the document.

Examples of skills directories:

| Tool | Suggested location |
|---|---|
| OpenCode | `~/.config/opencode/skills/asciidoc/` |
| Claude Code | `~/.claude/skills/asciidoc/` |
| Codex | `~/.codex/skills/asciidoc/` |

Check your tool's documentation for the exact skills path.

### MCP clients

Configure the installed binary as an MCP server. For DeepSeek Harness
(Cordis YAML):

```yaml
plugins:
  - name: '@deepseek-ai/dsh-mcp-client'
    config:
      serverName: adoc-lens
      transport: stdio
      command: C:\path\to\adoc-lens.exe
      args: ['mcp']
```

For JSON-style `mcpServers` clients:

```json
{
  "mcpServers": {
    "adoc-lens": {
      "command": "C:\\path\\to\\adoc-lens.exe",
      "args": ["mcp"]
    }
  }
}
```

Once connected, the agent can call the tool `adoc_preview` with
`{ "path": "path/to/document.adoc" }`. The tool renders the HTML, opens the
browser, and returns the preview path.

## Development

```bash
npm ci
npm run typecheck
npm test
npm run build
```

- `npm run dev -- <file.adoc> --no-open` runs the CLI from TypeScript.
- `npm run check` runs typecheck and tests.

See [CONTRIBUTING.md](CONTRIBUTING.md) for contribution guidelines and
[CHANGELOG.md](CHANGELOG.md) for release history.

## License

Source-available under the PolyForm Noncommercial License 1.0.0, plus an
Output Exception: documents generated by adoc-lens (for example rendered HTML
from `.adoc` input) may be used for any purpose, including commercial use.
Commercial use of adoc-lens itself requires a separate commercial license.
See [LICENSE](LICENSE). This is not an OSI-approved open-source license.

Third-party components are listed in [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
