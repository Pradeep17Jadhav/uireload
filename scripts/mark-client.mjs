#!/usr/bin/env node
/**
 * Marks the component entry points as client code, so that a Next.js server component can import from
 * `uireload/components/<name>` directly.
 *
 * Not the barrel and not `color-scheme-script`: a server calls their plain functions, such as
 * `createTheme`, and a marked module has only components to offer it. An entry that has a plain function
 * of its own, such as `toCsv` next to `DataTable`, is split for the same reason: the components move to a
 * marked `client.js` beside it, and `index.js` passes both on.
 *
 * Runs after `compact-dist.mjs`, which must not see a directive as code to keep in place.
 */

import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

const DIRECTIVE = '"use client";\n';

/** What the build writes for an entry: imports for their effect, and one list of names from one chunk. */
const EXPORTS = /export \{ ([^}]+) \} from ['"]([^'"]+)['"];/g;

/**
 * @param {string} code An entry point as the build wrote it.
 * @returns {{ index: string, client?: string }}
 */
export function markClient(code) {
  if (code.startsWith(DIRECTIVE)) return { index: code };

  const lists = [...code.matchAll(EXPORTS)].map(([, names = "", from = ""]) => ({
    names: names.split(", "),
    from,
  }));
  if (lists.length === 0) throw new Error("No list of exports in a component entry point.");

  const isComponent = (/** @type {string} */ name) => /^[A-Z]/.test(name);
  const plain = lists.flatMap(({ names, from }) =>
    names.filter((name) => !isComponent(name)).map((name) => ({ name, from }))
  );
  if (plain.length === 0) return { index: DIRECTIVE + code };

  const components = lists.flatMap(({ names }) => names).filter(isComponent);
  return {
    client: DIRECTIVE + code,
    index: [
      `export { ${components.join(", ")} } from './client.js';`,
      ...plain.map(({ name, from }) => `export { ${name} } from '${from}';`),
      "",
    ].join("\n"),
  };
}

function main() {
  const root = join(process.cwd(), "dist", "components");
  let count = 0;
  for (const name of readdirSync(root)) {
    const path = join(root, name, "index.js");
    if (!existsSync(path)) continue;
    const { index, client } = markClient(readFileSync(path, "utf8"));
    writeFileSync(path, index, "utf8");
    if (client !== undefined) writeFileSync(join(root, name, "client.js"), client, "utf8");
    count += 1;
  }
  console.log(`Marked ${count} component entry points as client code.`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main();
