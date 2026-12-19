# Security Policy

## Reporting a vulnerability

Please report security issues privately through GitHub Security Advisories on
the repository (once published) or by contacting the maintainers directly.
Do not open a public issue for vulnerabilities.

Include a description, reproduction steps, affected version, and any suggested
fix. We will acknowledge reports as soon as possible.

## Scope and boundaries

- `adoc-lens` renders local `.adoc` files to HTML and opens them in the local
  browser.
- Asciidoctor runs in `server` safe mode with `base_dir` set to the document's
  directory; include targets outside that directory are rejected.
- Docinfo and remote stylesheet/font loading are disabled.
- The MCP server uses stdio only and opens no network port.
- Preview HTML is a local tool output and is not hardened for hosting
  untrusted documents on a public website.
