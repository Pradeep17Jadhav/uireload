#!/usr/bin/env node
/**
 * Command line of the package.
 *
 *   npx uireload init
 *   npx uireload codemod v1 src
 *
 * Both change files in place, so run them on a clean working tree and read the difference afterwards.
 */

import { readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { extname, join } from "node:path";
import process from "node:process";
import { init } from "./init.mjs";
import { v1 } from "./v1.mjs";
import { valueCallbacks } from "./value-callbacks.mjs";

const CODEMODS = { v1, "value-callbacks": valueCallbacks };
const EXTENSIONS = new Set([".js", ".jsx", ".mdx", ".ts", ".tsx"]);
const SKIPPED = new Set(["node_modules", "dist", "build", "coverage"]);

/** Where a stylesheet can be imported from, besides the files that the codemods change. */
const WITH_STYLES = new Set([
  ...EXTENSIONS,
  ".astro",
  ".cjs",
  ".css",
  ".html",
  ".less",
  ".mjs",
  ".scss",
  ".svelte",
  ".vue",
]);

const USAGE = `Usage: uireload init [--dry] [--check]

  Tells coding agents where the documentation of the installed version is. It writes that into
  AGENTS.md, and into CLAUDE.md if there is one that does not mention AGENTS.md. Run it again at
  any time: it only changes its own text.

  --dry            Says what would change, and changes nothing.
  --check          Fails when the text is missing or old, and changes nothing. For CI.

Usage: uireload codemod <name> <file or folder>... [--dry]

  v1               Updates code for 0.11.0 or older to the names of 1.0.0. It does what
                   value-callbacks does too, and lists what to look at by hand.
  value-callbacks  Renames \`onChange\` to \`onValueChange\` on Select, Combobox, DateField,
                   MonthPicker and Calendar.
  --dry            Lists the files that would change, and changes none.`;

/** Whether a file here imports the styles. What cannot be read, such as a folder of another user, is left out. */
function importsStyles(folder) {
  const read = (task, otherwise) => {
    try {
      return task();
    } catch {
      return otherwise;
    }
  };
  return read(() => readdirSync(folder, { withFileTypes: true }), []).some((entry) => {
    if (isSkipped(entry)) return false;
    const full = join(folder, entry.name);
    if (entry.isDirectory()) return importsStyles(full);
    if (!entry.isFile() || !WITH_STYLES.has(extname(entry.name))) return false;
    return /uireload\/(styles|core)\.css/.test(read(() => readFileSync(full, "utf8"), ""));
  });
}

const isSkipped = (entry) =>
  entry.name.startsWith(".") || SKIPPED.has(entry.name) || entry.isSymbolicLink();

/** Every source file under a path. */
function* filesIn(path) {
  if (!statSync(path).isDirectory()) {
    yield path;
    return;
  }
  for (const entry of readdirSync(path, { withFileTypes: true })) {
    if (isSkipped(entry)) continue;
    const full = join(path, entry.name);
    if (entry.isDirectory()) yield* filesIn(full);
    else if (EXTENSIONS.has(extname(entry.name))) yield full;
  }
}

function runInit(args) {
  const check = args.includes("--check");
  const dry = args.includes("--dry");
  if (args.some((arg) => arg !== "--check" && arg !== "--dry")) {
    console.error(USAGE);
    process.exit(1);
  }

  let result;
  try {
    result = init(process.cwd(), { write: !check && !dry });
  } catch (error) {
    console.error(error.message);
    process.exit(1);
  }

  const { files: results, docs, found } = result;
  for (const { file, change } of results) {
    if (change === "none") console.log(`${file}: up to date`);
    else if (check) console.error(`${file}: ${change === "added" ? "missing" : "old"} text`);
    else if (dry) console.log(`${file}: would be ${change}`);
    else console.log(`${file}: ${change}`);
  }
  if (check) {
    if (results.every(({ change }) => change === "none")) return;
    console.error("Run `npx uireload init`, and commit the result.");
    process.exit(1);
  }

  if (!found) {
    console.error(
      `\nThere is no ${docs} yet, so agents cannot read it. Install the package here:\n\n  npm install uireload\n`
    );
  }
  if (importsStyles(process.cwd())) return;
  console.log(
    '\nNo file here imports the stylesheet. Add this at the root of the app:\n\n  import "uireload/styles.css";\n'
  );
}

if (process.argv[2] === "init") {
  runInit(process.argv.slice(3));
  process.exit(0);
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
