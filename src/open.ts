import { spawn } from "node:child_process";
import { pathToFileURL } from "node:url";

export interface BrowserCommand {
  command: string;
  args: string[];
}

export function browserCommand(previewPath: string, platform: NodeJS.Platform = process.platform): BrowserCommand {
  const url = pathToFileURL(previewPath).href;
  if (platform === "win32") {
    return { command: "cmd.exe", args: ["/c", "start", "", url] };
  }
  if (platform === "darwin") {
    return { command: "open", args: [url] };
  }
  return { command: "xdg-open", args: [url] };
}

export function openInBrowser(previewPath: string): Promise<void> {
  const { command, args } = browserCommand(previewPath);
  return new Promise((resolve, reject) => {
    const child = spawn(command, args, { stdio: "ignore", windowsHide: true });
    child.once("error", reject);
    child.once("spawn", () => {
      child.unref();
      resolve();
    });
  });
}
