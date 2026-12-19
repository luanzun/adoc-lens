import { copyFileSync, existsSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { dirname, extname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

export const RUNTIME_FILENAME = "adoc-lens.js";
export const PORTABLE_MARKER = `<script src="${RUNTIME_FILENAME}" data-adoc-lens-runtime></script><textarea hidden data-adoc-lens-source>`;
const PORTABLE_MARKER_LINE =
  /^<script\b[^>]*\bdata-adoc-lens-runtime\b[^>]*>\s*<\/script>\s*<textarea\b[^>]*\bdata-adoc-lens-source\b[^>]*>[ \t]*\r?\n?/;

export interface PortableResult {
  sourcePath: string;
  runtimePath: string;
  changed: boolean;
}

export function stripPortableMarker(source: string): string {
  const body = source.startsWith("\uFEFF") ? source.slice(1) : source;
  if (!PORTABLE_MARKER_LINE.test(body)) return source;
  return body.replace(PORTABLE_MARKER_LINE, "");
}

export function addPortableMarker(source: string): string {
  const body = (source.startsWith("\uFEFF") ? source.slice(1) : source).replace(
    PORTABLE_MARKER_LINE,
    "",
  );
  return `${PORTABLE_MARKER}\n${body}`;
}

export function findRuntimePath(): string {
  const override = process.env.ADOC_LENS_RUNTIME;
  if (override) {
    const candidate = resolve(override);
    if (existsSync(candidate)) return candidate;
    throw new Error(`Runtime file not found: ${candidate} (from ADOC_LENS_RUNTIME)`);
  }
  const sourceDir = dirname(fileURLToPath(import.meta.url));
  const candidates = [
    join(dirname(process.execPath), RUNTIME_FILENAME),
    resolve(sourceDir, "..", "dist", RUNTIME_FILENAME),
  ];
  const found = candidates.find((candidate) => existsSync(candidate));
  if (found) return found;
  throw new Error(
    `Runtime file ${RUNTIME_FILENAME} not found beside adoc-lens; copy it next to the executable or set ADOC_LENS_RUNTIME`,
  );
}

export function markPortable(input: string): PortableResult {
  const sourcePath = resolve(input);
  let stat;
  try {
    stat = statSync(sourcePath);
  } catch {
    throw new Error(`File not found: ${sourcePath}`);
  }
  if (!stat.isFile()) {
    throw new Error(`Not a file: ${sourcePath}`);
  }
  const ext = extname(sourcePath).toLowerCase();
  if (ext !== ".adoc" && ext !== ".asciidoc") {
    throw new Error(`Unsupported extension "${ext || "(none)"}": expected .adoc or .asciidoc`);
  }

  const runtimeSource = findRuntimePath();
  const original = readFileSync(sourcePath, "utf8");
  const marked = addPortableMarker(original);
  if (marked !== original) {
    writeFileSync(sourcePath, marked, "utf8");
  }
  const runtimePath = join(dirname(sourcePath), RUNTIME_FILENAME);
  if (resolve(runtimeSource) !== resolve(runtimePath)) {
    copyFileSync(runtimeSource, runtimePath);
  }
  return { sourcePath, runtimePath, changed: marked !== original };
}
