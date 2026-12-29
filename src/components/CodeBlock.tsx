import { readFileSync } from "node:fs";
import { codeToHtml } from "shiki";

// Renders the lines between `#region <name>` and `#endregion` of a real source
// file at build time, so the page cannot drift from the code that runs.
export async function CodeBlock({
  file,
  region,
}: {
  file: string;
  region: string;
}) {
  const lines = readFileSync(file, "utf8").split("\n");
  const start = lines.findIndex((l) => l.includes(`#region ${region}`));
  const end = lines.findIndex((l, i) => i > start && l.includes("#endregion"));
  if (start === -1 || end === -1) {
    throw new Error(`Region "${region}" not found in ${file}`);
  }
  const slice = lines.slice(start + 1, end);
  const indent = Math.min(
    ...slice.filter((l) => l.trim()).map((l) => l.search(/\S/)),
  );
  const html = await codeToHtml(slice.map((l) => l.slice(indent)).join("\n"), {
    lang: "tsx",
    theme: "github-light-high-contrast",
  });
  return (
    <figure className="code-block mt-4" translate="no">
      <div dangerouslySetInnerHTML={{ __html: html }} />
      <figcaption className="mt-1 text-sm text-muted">
        From <code className="break-all">{file}</code>
      </figcaption>
    </figure>
  );
}
