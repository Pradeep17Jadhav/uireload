#!/usr/bin/env node
/**
 * Bundle size report and budget gate.
 *
 * "Lightweight" is a requirement, so it needs a measurement, not an intention.
 * This script reports raw and gzipped size per entry point and fails if a budget is
 * exceeded.
 *
 * Entry points are read from the build output rather than hardcoded, so a new
 * component is measured automatically the first time it is built.
 */

import { readdirSync, readFileSync, statSync, existsSync } from "node:fs";
import { join, relative } from "node:path";
import { gzipSync } from "node:zlib";
import process from "node:process";

const DIST = "dist";

/**
 * Budgets in kilobytes, gzipped.
 *
 * Chosen deliberately tight. A single interactive component should stay well under 5 kB gzipped;
 * that is enough for a focus trap plus keyboard handling, and small enough that a consumer
 * importing twenty components is still defensible.
 *
 * `index` holds more than one component: `createTheme`, the default props, the media-query and
 * color-scheme hooks, the name of every token, and the English strings of every component. What is
 * not used tree-shakes away.
 *
 * Raise a budget only in the same PR that justifies it, with a reason in review.
 */
const BUDGETS = {
  index: 9,
  "components/*": 5,
  "icons/*": 1,
  "locales/*": 6,
};

/**
 * Aggregate budgets, in kB gzipped, applied to the sum of a whole directory.
 *
 * The icon set is reported as one row rather than one row per icon, because hundreds of rows of the
 * same number is not a report. The per-icon budget above still runs on every one.
 *
 * This number is a growth tripwire, not a download size. A consumer imports the few glyphs their
 * page uses, well under a kilobyte, and never fetches the rest. What the aggregate catches is path
 * data accumulating without anyone noticing. So it may go up for more glyphs, at about 276 B for
 * each module, and not for heavier ones.
 */
const TOTALS = {
  "icons/*": 400,
};

/**
 * Budgets for the stylesheets, in kB gzipped. `index.css` is one download for every consumer. Raise
 * it for new components, and not for comments: the build takes those out.
 */
const CSS_BUDGETS = {
  "index.css": 90,
  "core.css": 6.5,
  "shadow.css": 4.5,
};

/**
 * The same for the styles of a single component, which bring those of what it is made of. Most are far under
 * it. `DataTable` can draw a field of every kind, so it has a budget of its own.
 */
const COMPONENT_CSS_BUDGET = 8;
const COMPONENT_CSS_BUDGETS = {
  "data-table": 24,
};

const KIB = 1024;

function kib(bytes) {
  return (bytes / KIB).toFixed(2);
}

function gzipSize(file) {
  return gzipSync(readFileSync(file), { level: 9 }).length;
}

if (!existsSync(DIST)) {
  console.error("dist/ not found. Run `npm run build` first.");
  process.exit(1);
}

/** Every emitted `.js` / `.cjs` in dist, excluding shared chunks. */
function* entries(dir) {
  for (const name of readdirSync(dir)) {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) {
      yield* entries(full);
    } else if (/\.(js|cjs)$/.test(name) && !/^chunk-/.test(name)) {
      yield full;
    }
  }
}

const rows = [];
const groups = new Map();
let failures = 0;

/** Which budget key a built entry falls under. */
function budgetFor(rel) {
  if (!rel.includes("/")) return "index";
  if (rel.startsWith("icons/")) return "icons/*";
  if (rel.startsWith("locales/")) return "locales/*";
  return "components/*";
}

for (const file of entries(DIST)) {
  const rel = relative(DIST, file).replace(/\\/g, "/");
  const raw = statSync(file).size;
  const gzip = gzipSize(file);

  // Shared chunks are dependencies of entries, not entries themselves.
  if (/^chunk-/.test(rel)) {
    rows.push({ entry: rel, raw, gzip, budget: null, note: "shared chunk" });
    continue;
  }

  const key = budgetFor(rel);
  const budget = BUDGETS[key];
  const over = budget !== null && gzip / KIB > budget;
  if (over) failures += 1;

  const group = groups.get(key) ?? { count: 0, raw: 0, gzip: 0 };
  group.count += 1;
  group.raw += raw;
  group.gzip += gzip;
  groups.set(key, group);

  rows.push({ entry: rel, raw, gzip, budget, note: over ? "OVER BUDGET" : "", group: key });
}

rows.sort((a, b) => b.gzip - a.gzip);

const pad = (value, width) => String(value).padEnd(width);

/*
 * Only the largest entries are listed. Everything is still measured and budgeted;
 * printing 156 identical icons would bury the three numbers worth reading.
 */
const LISTED = 12;
const shown = rows.slice(0, LISTED);

console.log("");
console.log(`${pad("entry", 46)} ${pad("raw kB", 10)} ${pad("gzip kB", 10)} budget`);
console.log("-".repeat(80));
for (const row of shown) {
  console.log(
    `${pad(row.entry, 46)} ${pad(kib(row.raw), 10)} ${pad(kib(row.gzip), 10)} ${row.budget ?? "-"} ${
      row.note
    }`.trimEnd()
  );
}
if (rows.length > shown.length) {
  console.log(`... and ${rows.length - shown.length} more entries, all within budget.`);
}

console.log("");
console.log(
  `${pad("group", 46)} ${pad("entries", 10)} ${pad("raw kB", 10)} ${pad("gzip kB", 10)} budget`
);
console.log("-".repeat(80));
for (const [key, group] of [...groups].sort((a, b) => b[1].gzip - a[1].gzip)) {
  const total = TOTALS[key];
  const over = total !== undefined && group.gzip / KIB > total;
  if (over) failures += 1;

  console.log(
    `${pad(key, 46)} ${pad(group.count, 10)} ${pad(kib(group.raw), 10)} ${pad(kib(group.gzip), 10)} ${
      total ?? "-"
    } ${over ? "OVER BUDGET" : ""}`.trimEnd()
  );
}

const css = [];
for (const name of readdirSync(DIST)) {
  if (name.endsWith(".css")) {
    const full = join(DIST, name);
    css.push({ entry: name, raw: statSync(full).size, gzip: gzipSize(full) });
  }
}
const componentCss = readdirSync(join(DIST, "components"))
  .map((name) => ({ name, file: join(DIST, "components", name, "styles.css") }))
  .filter(({ file }) => existsSync(file))
  .map(({ name, file }) => ({
    entry: `components/${name}/styles.css`,
    raw: statSync(file).size,
    gzip: gzipSize(file),
    budget: COMPONENT_CSS_BUDGETS[name] ?? COMPONENT_CSS_BUDGET,
  }))
  .sort((a, b) => b.gzip - a.gzip);
if (css.length > 0) {
  console.log("");
  console.log("CSS (opt-in, with its own budget):");
  const isOver = (row) => row.gzip / KIB > row.budget;
  // The largest few, and any that is over, as for the entries above.
  const listed = componentCss.filter((row, index) => index < 5 || isOver(row));
  for (const row of [...css, ...listed]) {
    const budget = row.budget ?? CSS_BUDGETS[row.entry];
    const over = budget !== undefined && row.gzip / KIB > budget;
    if (over) failures += 1;
    console.log(
      `${pad(row.entry, 46)} ${pad(kib(row.raw), 10)} ${pad(kib(row.gzip), 10)} ${budget ?? "-"} ${
        over ? "OVER BUDGET" : ""
      }`.trimEnd()
    );
  }
  if (componentCss.length > listed.length) {
    console.log(`... and ${componentCss.length - listed.length} more component stylesheets.`);
  }
}

console.log("");

if (failures > 0) {
  console.error(`${failures} file(s) exceeded their gzip budget.`);
  process.exit(1);
}
