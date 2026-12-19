#!/usr/bin/env bun
import { openInBrowser } from "./open.ts";
import { runMcp } from "./mcp.ts";
import { markPortable } from "./portable.ts";
import { exportHtml, writePreview } from "./render.ts";
import pkg from "../package.json" with { type: "json" };

const USAGE = `adoc-lens ${pkg.version} - AsciiDoc preview for AI coding tools

Usage:
  adoc-lens <file.adoc> [--no-open]   Render HTML and open in the browser
  adoc-lens --out <file.html> <file.adoc>
                                      Export complete HTML without opening the browser
  adoc-lens --portable <file.adoc>    Add runtime line + copy adoc-lens.js for rename-to-HTML
  adoc-lens mcp                       Run as a stdio MCP server
  adoc-lens --version                 Print version
  adoc-lens --help                    Show this help

Options:
  --no-open           Write the preview HTML without opening the browser
  --out <path>        Write complete rendered HTML to path and exit
  --portable          Prepare .adoc so renaming it to .html renders offline in a browser
`;

interface ParsedArgs {
  flags: Set<string>;
  positional: string[];
  out?: string;
  error?: string;
}

function parseArgs(argv: string[]): ParsedArgs {
  const flags = new Set<string>();
  const positional: string[] = [];
  let out: string | undefined;
  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    if (arg === "--out") {
      const value = argv[index + 1];
      if (!value || value.startsWith("-")) return { flags, positional, error: "--out requires a path" };
      out = value;
      index += 1;
    } else if (arg.startsWith("--out=")) {
      const value = arg.slice("--out=".length);
      if (!value) return { flags, positional, error: "--out requires a path" };
      out = value;
    } else if (arg.startsWith("-")) {
      flags.add(arg);
    } else {
      positional.push(arg);
    }
  }
  return { flags, positional, out };
}

async function main(argv: string[]): Promise<number> {
  const { flags, positional, out, error } = parseArgs(argv);
  if (error) {
    console.error(`adoc-lens: ${error}`);
    return 1;
  }

  const knownFlags = new Set([
    "--help",
    "-h",
    "--version",
    "-v",
    "--no-open",
    "--portable",
  ]);
  const unknown = [...flags].find((flag) => !knownFlags.has(flag));
  if (unknown) {
    console.error(`adoc-lens: unknown option ${unknown}`);
    return 1;
  }
  if (flags.has("--help") || flags.has("-h")) {
    console.log(USAGE);
    return 0;
  }
  if (flags.has("--version") || flags.has("-v")) {
    console.log(`adoc-lens ${pkg.version}`);
    return 0;
  }
  if (positional[0] === "mcp") {
    if (out || flags.has("--portable") || positional.length > 1) {
      console.error("adoc-lens: mcp cannot be combined with other arguments");
      return 1;
    }
    await runMcp();
    return 0;
  }
  if (out && flags.has("--portable")) {
    console.error("adoc-lens: --out and --portable cannot be combined");
    return 1;
  }
  if (positional.length !== 1) {
    console.log(USAGE);
    return positional.length > 1 ? 1 : 0;
  }

  try {
    if (flags.has("--portable")) {
      const result = markPortable(positional[0]);
      console.log(`Portable ready: ${result.sourcePath}`);
      console.log(`Runtime: ${result.runtimePath}`);
      console.log("Rename .adoc to .html to render offline in a browser.");
      return 0;
    }
    if (out) {
      const result = await exportHtml(positional[0], out);
      console.log(`Exported: ${result.outputPath}`);
      return 0;
    }
    const result = await writePreview(positional[0]);
    if (flags.has("--no-open")) {
      console.log(`Preview written: ${result.previewPath}`);
    } else {
      await openInBrowser(result.previewPath);
      console.log(`Preview opened: ${result.previewPath}`);
    }
    return 0;
  } catch (error) {
    console.error(`adoc-lens: ${error instanceof Error ? error.message : String(error)}`);
    return 1;
  }
}

process.exitCode = await main(process.argv.slice(2));
