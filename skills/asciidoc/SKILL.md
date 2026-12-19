---
name: asciidoc
description: Write AsciiDoc (.adoc) documents and preview the rendered result with adoc-lens. Use when the user asks for AsciiDoc, .adoc output, or a formatted document/report/spec rendered in the browser.
---

# AsciiDoc Writing and Preview

Use this skill whenever you create or edit an `.adoc` or `.asciidoc` file.

## Preview rule

After creating or editing an AsciiDoc document, always make the rendered result visible:

1. If an MCP tool named `adoc_preview` is available, call it with the document path.
2. Otherwise run the installed `adoc-lens` command directly:

   ```bash
   adoc-lens path/to/document.adoc
   ```

   Do not use `npx`; `adoc-lens` is a standalone binary on `PATH`.

The command renders styled HTML and opens it in the system browser. Report the
preview path or the command error to the user. If `adoc-lens` is not found,
tell the user it needs to be installed on `PATH`; do not silently skip the
preview.

When the user asks for changes, edit the `.adoc` source (not the HTML) and run
the preview command again.

## Complete HTML export

When the user asks to export a complete HTML file (not a rename-mode document),
run:

```bash
adoc-lens --out path/to/output.html path/to/document.adoc
```

This works with `include::`, opens no browser, and writes the full rendered
HTML to the output path.

## Portable rename-to-HTML documents

Only use this mode when the user explicitly asks for an `.adoc` that can be
renamed to `.html` and opened offline in a browser without adoc-lens.

1. Make the document single-file: `include::` is NOT supported in this mode.
   Inline included chapters first.
2. Run:

   ```bash
   adoc-lens --portable path/to/document.adoc
   ```

   This inserts the runtime marker on the first line and copies
   `adoc-lens.js` into the document's directory. It is idempotent.
3. Tell the user to rename `.adoc` to `.html` and open it in a browser. Keep
   `adoc-lens.js` in the same directory as the HTML file.

If `adoc-lens` is unavailable, the first line must be exactly this HTML line
and `adoc-lens.js` must be placed beside the document:

```html
<script src="adoc-lens.js" data-adoc-lens-runtime></script><textarea hidden data-adoc-lens-source>
```

Do not add this line to ordinary documents. Normal `adoc-lens` preview
automatically strips the marker line, so the same `.adoc` can still be
previewed or exported normally. Relative image paths work after renaming
because the HTML stays in the document directory.

## Document structure

- Start with a document title: `= Title`.
- Optional attributes go directly below the title: `:toc:`, `:doctype: book`.
- Sections use `==` for level 1, `===` for level 2, increasing by one `=` per level.
- One blank line between blocks.
- Use UTF-8.

## Common syntax

Paragraphs are plain text separated by blank lines.

Lists:

```asciidoc
* unordered item
** nested item
. ordered item
. second item
```

Definition list:

```asciidoc
Term:: Definition
```

Tables:

```asciidoc
[cols="2,1",options="header"]
|===
| Name | Value
| Alpha | 1
| Beta | 2
|===
```

Source code:

```asciidoc
[source,rust]
----
fn main() {}
----
```

Admonitions:

```asciidoc
NOTE: Helpful note.
TIP: Useful tip.
IMPORTANT: Important point.
WARNING: Warning text.
CAUTION: Caution text.
```

Links and images:

```asciidoc
https://example.com[Example]
image::diagram.png[Diagram]
```

External cross references and footnotes:

```asciidoc
See <<section-id>>.
A footnote:[Footnote text.]
```

## Multi-file books

Split long documents with `include::` using paths relative to the including file:

```asciidoc
= Book Title
:doctype: book

include::chapters/chapter-01.adoc[]
include::chapters/chapter-02.adoc[]
```

Preview the root file; chapters are merged automatically. `adoc-lens` only
allows include targets inside the root document's directory (the directory is
the sandbox jail). Put shared chapters under the book directory.

## Constraints

- Do not use `docinfo` files, raw HTML `pass::[]`, or remote embeds; the
  preview is self-contained and does not load remote resources.
- Keep one logical document per root file; use includes for chapters.
- Prefer standard AsciiDoc syntax over third-party extensions; extensions are
  not supported in v0.1.
- Images referenced by relative paths must exist next to the document so the
  browser can load them from the preview.
