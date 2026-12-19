import { afterAll, afterEach, describe, expect, test } from "bun:test";
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import {
  PORTABLE_MARKER,
  addPortableMarker,
  markPortable,
  stripPortableMarker,
} from "../src/portable.ts";

const dirs: string[] = [];
const originalRuntime = process.env.ADOC_LENS_RUNTIME;

function tempDir(): string {
  const dir = mkdtempSync(join(tmpdir(), "adoc-lens-portable-"));
  dirs.push(dir);
  return dir;
}

afterEach(() => {
  if (originalRuntime === undefined) delete process.env.ADOC_LENS_RUNTIME;
  else process.env.ADOC_LENS_RUNTIME = originalRuntime;
});

afterAll(() => {
  for (const dir of dirs) rmSync(dir, { recursive: true, force: true });
});

describe("portable marker", () => {
  test("adds and strips the marker idempotently", () => {
    const source = "= Title\n\nBody\n";
    const marked = addPortableMarker(source);
    expect(marked).toBe(`${PORTABLE_MARKER}\n${source}`);
    expect(addPortableMarker(marked)).toBe(marked);
    expect(stripPortableMarker(marked)).toBe(source);
    expect(stripPortableMarker(source)).toBe(source);
  });

  test("strips marker followed by CRLF", () => {
    const source = "= Title\r\n\r\nBody\r\n";
    const marked = addPortableMarker(source);
    expect(stripPortableMarker(marked)).toBe(source);
  });
});

describe("markPortable", () => {
  test("marks the document and copies the runtime next to it", () => {
    const dir = tempDir();
    const runtime = join(dir, "runtime-source.js");
    writeFileSync(runtime, "console.log('runtime');\n");
    process.env.ADOC_LENS_RUNTIME = runtime;

    const doc = join(dir, "doc.adoc");
    writeFileSync(doc, "= Doc\n\nHello\n");

    const first = markPortable(doc);
    expect(first.changed).toBe(true);
    expect(readFileSync(doc, "utf8").startsWith(`${PORTABLE_MARKER}\n`)).toBe(true);
    const copied = join(dir, "adoc-lens.js");
    expect(first.runtimePath).toBe(copied);
    expect(existsSync(copied)).toBe(true);
    expect(readFileSync(copied, "utf8")).toBe("console.log('runtime');\n");

    const afterFirst = readFileSync(doc, "utf8");
    const second = markPortable(doc);
    expect(second.changed).toBe(false);
    expect(readFileSync(doc, "utf8")).toBe(afterFirst);
  });

  test("reports missing runtime override", () => {
    const dir = tempDir();
    const doc = join(dir, "doc.adoc");
    writeFileSync(doc, "= Doc\n");
    process.env.ADOC_LENS_RUNTIME = join(dir, "missing.js");
    expect(() => markPortable(doc)).toThrow("Runtime file not found");
  });
});
