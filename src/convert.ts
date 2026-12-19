import { convert } from "@asciidoctor/core";
import defaultCss from "../assets/asciidoctor-default.css" with { type: "text" };

export async function convertToHtml(source: string, baseDir?: string): Promise<string> {
  const converted = await convert(source, {
    standalone: true,
    safe: "server",
    sourcemap: false,
    ...(baseDir ? { base_dir: baseDir } : {}),
    attributes: {
      stylesheet: false,
      webfonts: false,
      linkcss: false,
      copycss: false,
    },
  });
  if (typeof converted !== "string") {
    throw new Error("Asciidoctor returned a document instead of HTML");
  }
  return converted.replace("</head>", `<style>\n${defaultCss}\n</style>\n</head>`);
}
