import { afterAll, describe, expect, test } from "bun:test";
import { mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync, existsSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { PreviewError, exportHtml, renderFile, writePreview } from "../src/render.ts";

const dirs: string[] = [];

function tempDir(): string {
  const dir = mkdtempSync(join(tmpdir(), "adoc-lens-test-"));
  dirs.push(dir);
  return dir;
}

afterAll(() => {
  for (const dir of dirs) rmSync(dir, { recursive: true, force: true });
});

describe("renderFile", () => {
  test("renders official AsciiDoc syntax with embedded stylesheet and includes", async () => {
    const dir = tempDir();
    mkdirSync(join(dir, "chapters"));
    writeFileSync(join(dir, "chapters", "ch1.adoc"), "== Chapter One\n\nIncluded *bold* text.\n");
    const file = join(dir, "book.adoc");
    writeFileSync(
      file,
      [
        "= Book Title",
        ":toc:",
        "",
        "include::chapters/ch1.adoc[]",
        "",
        "|===",
        "|Name |Value",
        "",
        "|A |1",
        "|===",
        "",
        "[source,js]",
        "----",
        "console.log('hi')",
        "----",
        "",
        "NOTE: Take note.",
        "",
      ].join("\n"),
    );

    const { html, sourcePath } = await renderFile(file);
    expect(sourcePath).toBe(file);
    expect(html).toContain("<style>");
    expect(html).toContain("Book Title");
    expect(html).toContain("Chapter One");
    expect(html).toContain("<strong>bold</strong>");
    expect(html).toContain("<table");
    expect(html).toContain("console.log");
    expect(html).toContain("Take note.");
    expect(html).not.toContain("fonts.googleapis.com</");
    expect(html).not.toContain("<link");
    expect(html).not.toContain(".adoc");
  });

  test("rewrites relative image and link targets to local file URLs", async () => {
    const dir = tempDir();
    writeFileSync(join(dir, "pic.svg"), "<svg/>");
    const file = join(dir, "doc.adoc");
    writeFileSync(
      file,
      "= Doc\n\nimage::pic.svg[Pic]\n\nlink:other.adoc[Other] and link:other.adoc?x=1#frag[Part] and https://example.com[Web] and <<anchor>>.\n\n[[anchor]]\nAnchor.\n",
    );

    const { html } = await renderFile(file);
    expect(html).toMatch(/src="file:\/\/\/.*pic\.svg"/);
    expect(html).toMatch(/href="file:\/\/\/.*other\.adoc"/);
    expect(html).toMatch(/href="file:\/\/\/.*other\.adoc\?x=1#frag"/);
    expect(html).toContain('href="https://example.com"');
    expect(html).toContain('href="#anchor"');
  });

  test("strips the portable runtime marker line before rendering", async () => {
    const dir = tempDir();
    const file = join(dir, "portable.adoc");
    writeFileSync(
      file,
      '<script src="adoc-lens.js" data-adoc-lens-runtime></script><textarea hidden data-adoc-lens-source>\n= Portable\n\n----\n<div>tag</div>\n----\n',
    );

    const { html } = await renderFile(file);
    expect(html).not.toContain("data-adoc-lens-runtime");
    expect(html).not.toContain("data-adoc-lens-source");
    expect(html).not.toContain("&lt;script");
    expect(html).toContain("Portable");
    expect(html).toContain("&lt;div&gt;tag&lt;/div&gt;");
  });

  test("blocks include outside the document directory", async () => {
    const dir = tempDir();
    mkdirSync(join(dir, "sub"));
    writeFileSync(join(dir, "secret.txt"), "TOP_SECRET_VALUE");
    const file = join(dir, "sub", "doc.adoc");
    writeFileSync(file, "= Doc\n\ninclude::../secret.txt[]\n");

    const { html } = await renderFile(file);
    expect(html).not.toContain("TOP_SECRET_VALUE");
  });

  test("rejects missing files and non-AsciiDoc extensions", async () => {
    const dir = tempDir();
    await expect(renderFile(join(dir, "missing.adoc"))).rejects.toBeInstanceOf(PreviewError);
    const txt = join(dir, "notes.txt");
    writeFileSync(txt, "= Title\n");
    await expect(renderFile(txt)).rejects.toBeInstanceOf(PreviewError);
  });

  test("exportHtml refuses to overwrite the source file", async () => {
    const dir = tempDir();
    const file = join(dir, "doc.adoc");
    const source = "= Doc\n\nKeep me\n";
    writeFileSync(file, source);

    await expect(exportHtml(file, file)).rejects.toThrow("Output path must differ from source file");
    expect(readFileSync(file, "utf8")).toBe(source);
  });

  test("writePreview writes a stable HTML file under the temp directory", async () => {
    const dir = tempDir();
    const file = join(dir, "doc.adoc");
    writeFileSync(file, "= Doc\n\nHello lens\n");

    const first = await writePreview(file);
    const second = await writePreview(file);
    expect(first.previewPath).toBe(second.previewPath);
    expect(existsSync(first.previewPath)).toBe(true);
    expect(first.previewPath.startsWith(join(tmpdir(), "adoc-lens"))).toBe(true);
    expect(readFileSync(first.previewPath, "utf8")).toContain("Hello lens");
  });
});
