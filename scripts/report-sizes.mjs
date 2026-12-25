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
 * Chosen deliberately tight. A single interactive component should stay well under
 * 5 kB gzipped; that is enough for a focus trap plus keyboard handling, and small
 * enough that a consumer importing twenty components is still defensible.
 *
 * Raise a budget only in the same PR that justifies it, with a reason in review.
 *
 * index: 4 -> 6 in 0.4.0. The barrel gained createTheme (a typed theme -> CSS variables
 * compiler with colour derivation), the default-props provider and the media-query
 * hooks: 4.4 kB ESM / 5.1 kB CJS. Every one of them tree-shakes away when unused.
 *
 * index: 6 -> 7 in 0.4.0. `TOKENS` gained the 112 tokens of the complete scale (length, size,
 * stroke, heading, motion, layer and opacity steps), and `createTheme` the keys that set them:
 * 6.1 kB ESM / 7.0 kB CJS. Both still tree-shake away when unused.
 *
 * index: 7 -> 8 in 0.5.0. `useColorScheme` and `colorSchemeScript`, the saved theme choice every
 * application with a theme switch otherwise writes itself. Unused, they tree-shake away.
 *
 * index: 8 -> 9 in 0.6.0, for its 12 new components. Every export adds its name to the barrel, and the
 * English strings of the new components are part of `BASE_MESSAGES`.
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
 * The icon set is reported as one row rather than one row per icon, because 452 rows of
 * the same number is not a report. The per-icon budget above still runs on every one.
 *
 * This number is a growth tripwire, not a download size. A consumer imports the four
 * glyphs their page uses - well under a kilobyte - and never fetches the rest, because
 * every icon is its own module behind one export pattern. What the aggregate catches is
 * path data accumulating without anyone noticing, which is the one way an icon set gets
 * expensive.
 *
 * Raised three times, and every raise are the same argument: more glyphs, same per-glyph cost.
 *
 *   120 -> 200  129 icons, 108 -> 195 kB. 344 B per module.
 *   200 -> 320  167 icons, 195 -> 306 kB. 347 B per module.
 *   320 -> 400  0.4.0 redraw: 388 glyphs, 644 modules, 356 kB. 276 B per module, down
 *               from 347, because each module is now one call with its path data and the
 *               shared renderer lives in one chunk.
 *
 * The per-module figure is the part that matters and it has not moved: a hundred more
 * glyphs cost the same as the last hundred did, which is what says the path data is not
 * accumulating per glyph. The ceiling sits just above the current total rather than being
 * removed, so it still bites if a future batch starts emitting heavier paths.
 */
const TOTALS = {
  "icons/*": 400,
};

/**
 * Budgets for the stylesheets, in kB gzipped. `index.css` is one download for every consumer, and its
 * comments once made it more than twice this size without anyone noticing.
 *
 * index.css: 55 -> 64 after 0.7.2, for 14 new components and `Transition`: 60.4 kB. The two pickers with a
 * popup and the two viewers that cover the page are the large ones.
 *
 * index.css: 64 -> 70 after 0.7.2, for `Chat`, `ChatComposer`, `CommandPalette`, `Sparkline`, and the filters,
 * marks and groups in eight others: 65.9 kB.
 *
 * index.css: 70 -> 80 for 0.8.0, for six components and the advanced tables: 70.5 kB.
 *
 * index.css: 80 -> 90 after 0.9.0, for the seven charts: 81.5 kB. The colour tokens, axes, legend and tooltip are one
 * set of rules for all of them.
 */
const CSS_BUDGETS = {
  "index.css": 90,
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
if (css.length > 0) {
  console.log("");
  console.log("CSS (opt-in, with its own budget):");
  for (const row of css) {
    const budget = CSS_BUDGETS[row.entry];
    const over = budget !== undefined && row.gzip / KIB > budget;
    if (over) failures += 1;
    console.log(
      `${pad(row.entry, 46)} ${pad(kib(row.raw), 10)} ${pad(kib(row.gzip), 10)} ${budget ?? "-"} ${
        over ? "OVER BUDGET" : ""
      }`.trimEnd()
    );
  }
}

console.log("");

if (failures > 0) {
  console.error(`${failures} file(s) exceeded their gzip budget.`);
  process.exit(1);
}
