import { afterAll, describe, expect, test } from "bun:test";
import { spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { PORTABLE_MARKER } from "../src/portable.ts";

const dirs: string[] = [];
const cli = resolve(import.meta.dir, "..", "src", "cli.ts");

function tempDir(): string {
  const dir = mkdtempSync(join(tmpdir(), "adoc-lens-cli-"));
  dirs.push(dir);
  return dir;
}

function runCli(args: string[], env?: NodeJS.ProcessEnv) {
  return spawnSync(process.execPath, ["run", cli, ...args], {
    encoding: "utf8",
    env: env ? { ...process.env, ...env } : process.env,
  });
}

afterAll(() => {
  for (const dir of dirs) rmSync(dir, { recursive: true, force: true });
});

describe("cli", () => {
  test("prints the version", () => {
    const res = runCli(["--version"]);
    expect(res.status).toBe(0);
    expect(res.stdout.trim()).toBe("adoc-lens 0.1.0");
  });

  test("renders a file with --no-open and prints the preview path", () => {
    const dir = tempDir();
    const file = join(dir, "doc.adoc");
    writeFileSync(file, "= CLI Doc\n\nRendered by cli\n");

    const res = runCli(["--no-open", file]);
    expect(res.status).toBe(0);
    const match = res.stdout.match(/Preview written: (.+)/);
    expect(match).not.toBeNull();
    const previewPath = match![1].trim();
    expect(readFileSync(previewPath, "utf8")).toContain("Rendered by cli");
  });

  test("fails with a non-zero exit code and message for missing files", () => {
    const res = runCli(["--no-open", join(tempDir(), "missing.adoc")]);
    expect(res.status).toBe(1);
    expect(res.stderr).toContain("File not found");
  });

  test("exports complete HTML with --out and does not open a browser", () => {
    const dir = tempDir();
    const file = join(dir, "doc.adoc");
    const out = join(dir, "out", "doc.html");
    writeFileSync(file, "= Out Doc\n\nExported body\n");

    const res = runCli(["--out", out, file]);
    expect(res.status).toBe(0);
    expect(res.stdout).toContain(`Exported: ${out}`);
    expect(existsSync(out)).toBe(true);
    const html = readFileSync(out, "utf8");
    expect(html).toContain("<style>");
    expect(html).toContain("Exported body");
    expect(html).toContain("<title>Out Doc</title>");
  });

  test("prepares portable rename-to-HTML mode with --portable", () => {
    const dir = tempDir();
    const runtime = join(dir, "source-runtime.js");
    writeFileSync(runtime, "console.log('runtime');\n");
    const file = join(dir, "doc.adoc");
    writeFileSync(file, "= Portable Doc\n\nPortable body\n");

    const res = runCli(["--portable", file], { ADOC_LENS_RUNTIME: runtime });
    expect(res.status).toBe(0);
    expect(res.stdout).toContain("Portable ready:");
    expect(readFileSync(file, "utf8").startsWith(`${PORTABLE_MARKER}\n`)).toBe(true);
    expect(existsSync(join(dir, "adoc-lens.js"))).toBe(true);

    const preview = runCli(["--no-open", file]);
    expect(preview.status).toBe(0);
    const match = preview.stdout.match(/Preview written: (.+)/);
    expect(match).not.toBeNull();
    const html = readFileSync(match![1].trim(), "utf8");
    expect(html).not.toContain("data-adoc-lens-runtime");
    expect(html).toContain("Portable body");
  });

  test("rejects combining --out and --portable", () => {
    const dir = tempDir();
    const file = join(dir, "doc.adoc");
    writeFileSync(file, "= Doc\n");
    const res = runCli(["--out", join(dir, "out.html"), "--portable", file]);
    expect(res.status).toBe(1);
    expect(res.stderr).toContain("cannot be combined");
  });

  test("prints usage for --help", () => {
    const res = runCli(["--help"]);
    expect(res.status).toBe(0);
    expect(res.stdout).toContain("adoc-lens");
    expect(res.stdout).toContain("adoc-lens mcp");
    expect(res.stdout).toContain("--portable");
    expect(res.stdout).toContain("--out");
  });
});
