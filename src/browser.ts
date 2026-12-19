import { convertToHtml } from "./convert.ts";

async function renderPortableDocument(): Promise<void> {
  const sourceElement = document.querySelector("textarea[data-adoc-lens-source]");
  const raw = sourceElement?.textContent ?? document.body.textContent ?? "";
  const source = raw.replace(/^\r?\n/, "");
  try {
    const html = await convertToHtml(source);
    document.open();
    document.write(html);
    document.close();
  } catch (error) {
    document.body.textContent = `adoc-lens: ${
      error instanceof Error ? error.message : String(error)
    }`;
  }
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", () => {
    void renderPortableDocument();
  });
} else {
  void renderPortableDocument();
}
