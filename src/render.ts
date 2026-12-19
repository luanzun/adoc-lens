import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, dirname, extname, join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { convertToHtml } from "./convert.ts";
import { stripPortableMarker } from "./portable.ts";

export class PreviewError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "PreviewError";
  }
}

export interface RenderResult {
  sourcePath: string;
  html: string;
}

export interface PreviewResult {
  sourcePath: string;
  previewPath: string;
}

export interface ExportResult {
  sourcePath: string;
  outputPath: string;
}

function absolutizeLocalUrls(html: string, baseDir: string): string {
  return html.replace(/\b(src|href)="([^"]*)"/g, (match, attr: string, value: string) => {
    if (!value || value.startsWith("#") || value.startsWith("//") || /^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(value)) {
      return match;
    }
    const suffixMatch = value.match(/[?#].*$/);
    const suffix = suffixMatch ? suffixMatch[0] : "";
    let target = suffix ? value.slice(0, -suffix.length) : value;
    if (!target) return match;
    try {
      target = decodeURIComponent(target);
    } catch {
      // Keep the raw value if it is not valid percent-encoding.
    }
    return `${attr}="${pathToFileURL(resolve(baseDir, target)).href}${suffix}"`;
  });
}

export async function renderFile(input: string): Promise<RenderResult> {
  const sourcePath = resolve(input);
  let stat;
  try {
    stat = statSync(sourcePath);
  } catch {
    throw new PreviewError(`File not found: ${sourcePath}`);
  }
  if (!stat.isFile()) {
    throw new PreviewError(`Not a file: ${sourcePath}`);
  }
  const ext = extname(sourcePath).toLowerCase();
  if (ext !== ".adoc" && ext !== ".asciidoc") {
    throw new PreviewError(
      `Unsupported extension "${ext || "(none)"}": expected .adoc or .asciidoc`,
    );
  }

  const source = stripPortableMarker(readFileSync(sourcePath, "utf8"));
  let converted: string;
  try {
    converted = await convertToHtml(source, dirname(sourcePath));
  } catch (error) {
    throw new PreviewError(error instanceof Error ? error.message : String(error));
  }
  const localized = absolutizeLocalUrls(converted, dirname(sourcePath));
  return { sourcePath, html: localized };
}

export function previewPathFor(sourcePath: string): string {
  const hash = createHash("sha1").update(sourcePath).digest("hex").slice(0, 10);
  const stem = basename(sourcePath).replace(/\.[^.]+$/, "");
  return join(tmpdir(), "adoc-lens", `${stem}-${hash}.html`);
}

export async function writePreview(input: string): Promise<PreviewResult> {
  const { sourcePath, html } = await renderFile(input);
  const previewPath = previewPathFor(sourcePath);
  mkdirSync(dirname(previewPath), { recursive: true });
  writeFileSync(previewPath, html, "utf8");
  return { sourcePath, previewPath };
}

export async function exportHtml(input: string, output: string): Promise<ExportResult> {
  const { sourcePath, html } = await renderFile(input);
  const outputPath = resolve(output);
  const samePath =
    outputPath === sourcePath ||
    (process.platform === "win32" && outputPath.toLowerCase() === sourcePath.toLowerCase());
  if (samePath) {
    throw new PreviewError(`Output path must differ from source file: ${sourcePath}`);
  }
  mkdirSync(dirname(outputPath), { recursive: true });
  writeFileSync(outputPath, html, "utf8");
  return { sourcePath, outputPath };
}
