import { Markdown } from "@storybook/blocks";
import { ownLinks } from "./links";
import "./guide.css";

/** A guide from `docs/`, or the part of it from one heading to its end, as a page of this documentation. */
export function Guide({ text, from }: { text: string; from?: string }) {
  const lines = text.replace(/\r\n/g, "\n");
  const start = from === undefined ? lines.indexOf("\n# ") : lines.indexOf(`\n## ${from}\n`);
  // The page has a heading of its own, so the one of the file is left out.
  const body = lines.slice(lines.indexOf("\n", start + 1));
  return (
    <div className="guide">
      <Markdown>{ownLinks(body)}</Markdown>
    </div>
  );
}
