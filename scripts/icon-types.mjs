/**
 * Writes the declaration of every icon from the one that tsup made.
 *
 * All icons have the same type, so their declarations differ only in the comment. Bundling 668 of them
 * took most of the time and more than 8 GB of memory.
 */

import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const source = join(root, "src/icons");
const output = join(root, "dist/icons");

/** The icon that is an entry for declarations in `tsup.config.ts`. */
const MODEL = "Add";
const COMMENT = /\/\*\*[\s\S]*?\*\//;

const names = readdirSync(source)
  .filter((file) => /^[^_].*\.tsx$/.test(file) && !/\.(test|stories)\./.test(file))
  .map((file) => file.slice(0, -".tsx".length));

for (const extension of [".d.ts", ".d.cts"]) {
  const model = readFileSync(join(output, MODEL + extension), "utf8");
  if (!COMMENT.test(model)) throw new Error(`${MODEL}${extension} has no comment to replace.`);
  for (const name of names) {
    const comment = COMMENT.exec(readFileSync(join(source, `${name}.tsx`), "utf8"))?.[0];
    if (comment === undefined) throw new Error(`${name}.tsx has no comment above its icon.`);
    writeFileSync(
      join(output, name + extension),
      model.replace(COMMENT, () => comment)
    );
  }
}

console.log(`Wrote the types of ${names.length} icons.`);
