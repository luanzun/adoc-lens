import { afterAll, describe, expect, test } from "bun:test";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { InMemoryTransport } from "@modelcontextprotocol/sdk/inMemory.js";
import { mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createMcpServer } from "../src/mcp.ts";

const dirs: string[] = [];

function tempDir(): string {
  const dir = mkdtempSync(join(tmpdir(), "adoc-lens-mcp-"));
  dirs.push(dir);
  return dir;
}

afterAll(() => {
  for (const dir of dirs) rmSync(dir, { recursive: true, force: true });
});

describe("mcp server", () => {
  test("exposes adoc_preview and returns the preview path", async () => {
    const dir = tempDir();
    mkdirSync(join(dir, "chapters"));
    writeFileSync(join(dir, "chapters", "c1.adoc"), "== Included Chapter\n");
    const file = join(dir, "book.adoc");
    writeFileSync(file, "= MCP Book\n\ninclude::chapters/c1.adoc[]\n");

    const opened: string[] = [];
    const server = createMcpServer({
      openInBrowser: async (previewPath) => {
        opened.push(previewPath);
      },
    });
    const client = new Client({ name: "test-client", version: "0.0.0" });
    const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();
    await Promise.all([server.connect(serverTransport), client.connect(clientTransport)]);

    const list = await client.listTools();
    expect(list.tools.map((tool) => tool.name)).toContain("adoc_preview");

    const result = await client.callTool({ name: "adoc_preview", arguments: { path: file } });
    expect(result.isError).toBeFalsy();
    const text = (result.content as Array<{ type: string; text?: string }>)[0]?.text ?? "";
    expect(text).toContain("Preview opened in browser:");
    expect(opened.length).toBe(1);
    const previewPath = opened[0];
    expect(readFileSync(previewPath, "utf8")).toContain("Included Chapter");

    const missing = await client.callTool({
      name: "adoc_preview",
      arguments: { path: join(dir, "missing.adoc") },
    });
    expect(missing.isError).toBe(true);
    expect(JSON.stringify(missing.content)).toContain("File not found");

    await client.close();
    await server.close();
  });
});
