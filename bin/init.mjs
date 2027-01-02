/**
 * `npx uireload init`: tells coding agents in a project where the documentation of the package is.
 *
 * The documentation is in the package, at the version that is installed. An agent only finds it when a file
 * that it reads says so, and this writes that into `AGENTS.md`.
 */

import { existsSync, readFileSync, realpathSync, writeFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";

export const START = "<!-- uireload:start -->";
export const END = "<!-- uireload:end -->";
const DOCS = "node_modules/uireload/dist/docs/llms.txt";

/** What an agent reads. @param {string} docs The path of `llms.txt`, as seen from the file. */
export const textFor = (docs) => `${START}

## UI components

This project uses the \`uireload\` component library. Before writing UI, read
\`${docs}\`. It lists every component and when to use it, and links to a page
with props, defaults and an example for each. Prefer it over what you remember.

${END}`;

/**
 * A file with the text in it. It replaces what is between the markers, and goes to the end without them.
 *
 * @param {string} before
 * @param {string} docs
 * @returns {string}
 */
export function withText(before, docs) {
  const line = before.includes("\r\n") ? "\r\n" : "\n";
  const text = textFor(docs).replaceAll("\n", line);

  const start = before.indexOf(START);
  const end = before.indexOf(END);
  if (start === -1 && end === -1) {
    /* Someone added it by hand, maybe in other words. */
    if (before.includes(DOCS)) return before;
    const kept = before.trimEnd();
    return `${kept}${kept === "" ? "" : line + line}${text}${line}`;
  }
  if (start === -1 || end < start) {
    throw new Error(`has one of "${START}" and "${END}", or both in the wrong order.`);
  }
  return `${before.slice(0, start)}${text}${before.slice(end + END.length)}`;
}

/** The documentation as seen from a folder. It can be further up, in the root of a workspace. */
function docsFrom(/** @type {string} */ folder) {
  for (let at = folder; ; at = dirname(at)) {
    if (existsSync(join(at, "node_modules", "uireload"))) {
      return relative(folder, join(at, DOCS)).replaceAll("\\", "/");
    }
    if (dirname(at) === at) return DOCS;
  }
}

/**
 * Write the text into the files that agents read.
 *
 * `AGENTS.md` always, and `CLAUDE.md` when there is one that does not send its reader to `AGENTS.md`.
 *
 * @param {string} folder The project.
 * @param {{ write: boolean }} options
 * @returns {{ files: { file: string, change: "added" | "updated" | "none" }[], docs: string, found: boolean }}
 *   `found` is whether the documentation is where the text says.
 */
export function init(folder, { write }) {
  const agents = join(folder, "AGENTS.md");
  const claude = join(folder, "CLAUDE.md");
  const files = [agents];
  if (existsSync(claude)) {
    const same = existsSync(agents) && realpathSync(claude) === realpathSync(agents);
    if (!same && !/AGENTS\.md/i.test(readFileSync(claude, "utf8"))) files.push(claude);
  }

  const docs = docsFrom(folder);
  const results = files.map((path) => {
    const file = relative(folder, path);
    const before = existsSync(path) ? readFileSync(path, "utf8") : "";
    let after;
    try {
      after = withText(before, docs);
    } catch (error) {
      throw new Error(`${file} ${error instanceof Error ? error.message : String(error)}`);
    }
    const change = after === before ? "none" : before.includes(START) ? "updated" : "added";
    return { path, file, after, change: /** @type {"added" | "updated" | "none"} */ (change) };
  });

  /* After all of them, so that a file with a broken marker leaves the other one as it was too. */
  for (const { path, after, change } of results) {
    if (write && change !== "none") writeFileSync(path, after);
  }
  return {
    files: results.map(({ file, change }) => ({ file, change })),
    docs,
    found: existsSync(join(folder, docs)),
  };
}
