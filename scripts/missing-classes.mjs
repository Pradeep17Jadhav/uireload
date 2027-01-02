/**
 * The check of `bundle-css.mjs` that no component is published without some of its styles.
 *
 * Apart from `component-css.mjs`, because the bundler does not load where there is a page, as in most tests.
 */

import { existsSync } from "node:fs";
import { basename, join } from "node:path";
import { buildSync } from "esbuild";
import { CLASS, ownersIn } from "./component-css.mjs";

/**
 * Classes that a component uses and that are styled in the file of another one, which its styles do not bring.
 *
 * `stylesPerComponent` reads the imports as text, so this asks the bundler what a component is really made of. It
 * finds a part that is only drawn later as well, such as a menu, which a test that draws a page does not see.
 *
 * @param {string} src The `src` folder.
 * @param {Map<string, string[]>} styles What `stylesPerComponent` found.
 * @returns {Map<string, string[]>} Component name to classes with the files that style them. Empty when all is well.
 */
export function missingClasses(src, styles) {
  const dir = join(src, "components");
  const names = [...styles.keys()].filter((name) => existsSync(join(dir, name, "index.ts")));
  const owners = ownersIn(dir, names);
  const { outputFiles } = buildSync({
    entryPoints: Object.fromEntries(names.map((name) => [name, join(dir, name, "index.ts")])),
    outdir: src,
    write: false,
    bundle: true,
    format: "esm",
    jsx: "automatic",
    packages: "external",
    /* Without the comments, where a class may be named and not used. */
    minifySyntax: true,
    minifyWhitespace: true,
    logLevel: "error",
  });

  const missing = new Map();
  for (const { path, text } of outputFiles) {
    const name = basename(path, ".js");
    const brought = styles.get(name) ?? [];
    const without = [...new Set(text.match(CLASS))].flatMap((used) => {
      const styledIn = [...(owners.get(used) ?? [])];
      const has = styledIn.length === 0 || styledIn.some((owner) => brought.includes(owner));
      return has ? [] : [`${used} (${styledIn.join(" or ")})`];
    });
    if (without.length > 0) missing.set(name, without.sort());
  }
  return missing;
}
