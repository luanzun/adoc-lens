import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import { openInBrowser } from "./open.ts";
import { writePreview } from "./render.ts";
import pkg from "../package.json" with { type: "json" };

export interface McpDeps {
  openInBrowser?: (previewPath: string) => Promise<void>;
  writePreview?: typeof writePreview;
}

export function createMcpServer(deps: McpDeps = {}): McpServer {
  const open = deps.openInBrowser ?? openInBrowser;
  const write = deps.writePreview ?? writePreview;
  const server = new McpServer({ name: "adoc-lens", version: pkg.version });

  server.registerTool(
    "adoc_preview",
    {
      title: "Preview AsciiDoc",
      description:
        "Render an .adoc or .asciidoc file to styled HTML and open it in the system browser. Use after creating or editing an AsciiDoc document.",
      inputSchema: {
        path: z.string().describe("Path to the .adoc or .asciidoc file"),
      },
    },
    async ({ path }) => {
      try {
        const result = await write(path);
        await open(result.previewPath);
        return {
          content: [
            {
              type: "text" as const,
              text: `Preview opened in browser: ${result.previewPath}`,
            },
          ],
        };
      } catch (error) {
        return {
          isError: true,
          content: [
            {
              type: "text" as const,
              text: error instanceof Error ? error.message : String(error),
            },
          ],
        };
      }
    },
  );

  return server;
}

export async function runMcp(): Promise<void> {
  const server = createMcpServer();
  await server.connect(new StdioServerTransport());
}
