import { describe, expect, test } from "bun:test";
import { browserCommand } from "../src/open.ts";

describe("browserCommand", () => {
  test("uses the platform browser opener for the preview file", () => {
    const preview = "/tmp/ado c-lens/preview.html";
    const win = browserCommand("C:\\tmp\\adoc-lens\\preview.html", "win32");
    expect(win.command).toBe("cmd.exe");
    expect(win.args.slice(0, 3)).toEqual(["/c", "start", ""]);
    expect(win.args[3]).toMatch(/^file:\/\/\//);

    expect(browserCommand(preview, "darwin").command).toBe("open");
    expect(browserCommand(preview, "linux").command).toBe("xdg-open");
  });

  test("selects a command for the current platform", () => {
    const result = browserCommand("/tmp/preview.html");
    expect(["cmd.exe", "open", "xdg-open"]).toContain(result.command);
  });
});
