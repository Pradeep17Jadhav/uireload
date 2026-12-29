#!/usr/bin/env node
/**
 * Command line of the package.
 *
 *   npx uireload codemod v1 src
 *
 * It changes files in place, so run it on a clean working tree and read the difference afterwards.
 */

import { readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { extname, join } from "node:path";
import process from "node:process";
import { v1 } from "./v1.mjs";
import { valueCallbacks } from "./value-callbacks.mjs";

const CODEMODS = { v1, "value-callbacks": valueCallbacks };
const EXTENSIONS = new Set([".js", ".jsx", ".mdx", ".ts", ".tsx"]);
const SKIPPED = new Set(["node_modules", "dist", "build", "coverage"]);

const USAGE = `Usage: uireload codemod <name> <file or folder>... [--dry]

  v1               Updates code for 0.11.0 or older to the names of 1.0.0. It does what
                   value-callbacks does too, and lists what to look at by hand.
  value-callbacks  Renames \`onChange\` to \`onValueChange\` on Select, Combobox, DateField,
                   MonthPicker and Calendar.
  --dry            Lists the files that would change, and changes none.`;

/** Every source file under a path. */
function* filesIn(path) {
  if (!statSync(path).isDirectory()) {
    yield path;
    return;
  }
  for (const entry of readdirSync(path, { withFileTypes: true })) {
    if (entry.name.startsWith(".") || SKIPPED.has(entry.name) || entry.isSymbolicLink()) continue;
    const full = join(path, entry.name);
    if (entry.isDirectory()) yield* filesIn(full);
    else if (EXTENSIONS.has(extname(entry.name))) yield full;
  }
}

const [command, name, ...rest] = process.argv.slice(2);
const dry = rest.includes("--dry");
const unknown = rest.filter((arg) => arg.startsWith("-") && arg !== "--dry");
const paths = rest.filter((arg) => !arg.startsWith("-"));
const codemod = Object.hasOwn(CODEMODS, name ?? "") ? CODEMODS[name] : undefined;

if (command !== "codemod" || codemod === undefined || paths.length === 0 || unknown.length > 0) {
  console.error(USAGE);
  process.exit(1);
}

let files = 0;
let changes = 0;
const byHand = [];
for (const path of paths) {
  for (const file of filesIn(path)) {
    const before = readFileSync(file, "utf8");
    const { code, count, notes } = codemod(before);
    for (const { line, text } of notes) byHand.push(`${file}:${line}: ${text}`);
    if (count === 0) continue;
    files += 1;
    changes += count;
    if (!dry) writeFileSync(file, code);
    console.log(`${file}: ${count}`);
  }
}
console.log(
  `${dry ? "Would rename" : "Renamed"} ${changes} ${changes === 1 ? "name" : "names"} in ${files} ${files === 1 ? "file" : "files"}.`
);
if (byHand.length > 0) console.log(`\nLook at these by hand:\n${byHand.join("\n")}`);
