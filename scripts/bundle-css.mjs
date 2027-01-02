#!/usr/bin/env node
/**
 * Assemble the published stylesheet.
 *
 * ## Why this exists instead of letting tsup copy CSS
 *
 * tsup's `copy` loader renames a component stylesheet to a content-hashed file
 * (`widget-BHSVXUOB.css`) and drops it at the output root. That is fine for
 * applications, where the bundler resolves the import, but it makes the file
 * unreachable from the single published stylesheet: a consumer who imports
 * `uireload/styles.css` would silently get tokens and base styles with none of the
 * component rules, and the component would render unstyled.
 *
 * Silently shipping unstyled components is not an acceptable failure mode, so the
 * stylesheet is assembled here instead.
 *
 * ## Output
 *
 * `dist/baseline.css` and `dist/tones.css`, each from one file, and one self-contained `dist/index.css`:
 *
 *   1. `@layer` order declaration. Must come first, or later layers win over it.
 *   2. `src/theme/tokens.css`
 *   3. `src/index.css` (base and utilities)
 *   4. Every `src/components/<name>/*.css`, in sorted order
 *
 * The same again in parts, for an app that uses a few components:
 *
 *   - `dist/core.css`: 1 to 3, which every component needs.
 *   - `dist/components/<name>/styles.css`: the styles of one component and of those it is made of. Two of them
 *     may hold the same rules, which costs bytes and changes nothing.
 *
 * And `dist/shadow.css`, the tokens for the host of a shadow root. See `component-css.mjs`.
 *
 * Both files are published without comments or extra whitespace, which more than halves the download.
 * Selectors, properties and values are not rewritten. The stylesheet to read is `dist/theme/tokens.css`,
 * which keeps its comments.
 *
 * No `@import` survives into the output: the bundle owns ordering, so the published
 * file has no runtime resolution step and no ordering dependency on how the consumer
 * imports it.
 *
 * Component CSS must wrap its rules in `@layer uireload.components`. This script
 * verifies that rather than silently emitting unlayered rules, which would jump the
 * layer stack and beat the declared order.
 */

import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { transformSync } from "esbuild";
import {
  hostTokens,
  missingAnimations,
  stylesPerComponent,
  withDirectionFallback,
  withHostSchemes,
} from "./component-css.mjs";
import { missingClasses } from "./missing-classes.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const SRC = join(ROOT, "src");
const DIST = join(ROOT, "dist");

/**
 * Explicit, not alphabetical. Tokens must precede every rule that consumes them so a
 * consumer overriding a token later in the file still wins on source order alone.
 */
const LAYERS = "uireload.tokens, uireload.base, uireload.utilities, uireload.components";

const COMPONENT_LAYER = "@layer uireload.components";

/** Component stylesheets, in a stable order. Private `_` folders are excluded. */
function componentStylesheets() {
  const dir = join(SRC, "components");
  if (!existsSync(dir)) return [];

  const files = [];

  for (const entry of readdirSync(dir, { withFileTypes: true }).sort((a, b) =>
    a.name < b.name ? -1 : 1
  )) {
    if (!entry.isDirectory() || entry.name.startsWith("_")) continue;

    for (const file of readdirSync(join(dir, entry.name)).sort()) {
      if (file.endsWith(".css")) files.push(join(dir, entry.name, file));
    }
  }

  return files;
}

/** Remove `@import` statements; the bundle resolves ordering itself. */
function stripImports(css) {
  return css.replace(/^\s*@import[^;]+;\s*$/gm, "");
}

/** True when the stylesheet wraps its rules in the component layer. */
function declaresComponentLayer(css) {
  return css.includes(COMPONENT_LAYER);
}

const BANNER = '/* uireload stylesheet. Import it once: import "uireload/styles.css"; */';

/** Removes comments and whitespace only. `esnext` keeps esbuild from rewriting newer syntax. */
function compact(css) {
  return transformSync(css, {
    loader: "css",
    target: "esnext",
    charset: "utf8",
    minifyWhitespace: true,
  }).code;
}

function main() {
  const componentCss = componentStylesheets();

  const problems = componentCss.filter(
    (file) => !declaresComponentLayer(readFileSync(file, "utf8"))
  );
  if (problems.length > 0) {
    console.error(
      "\nEvery component stylesheet must wrap its rules in `@layer uireload.components`.\n" +
        "Unlayered rules jump the declared layer order and would beat consumer overrides.\n\n"
    );
    for (const file of problems) {
      console.error(`  ${relative(ROOT, file).replace(/\\/g, "/")}`);
    }
    console.error("");
    process.exit(1);
  }

  const coreCss = [
    join(SRC, "theme", "tokens.css"),
    join(SRC, "index.css"),
    // Shared by several components (the outline of a floating label), so it is not a component's own.
    join(SRC, "internal", "floating-notch.css"),
    // The same for the colours of a `status`.
    join(SRC, "internal", "field-status.css"),
  ].filter(existsSync);
  const sources = [...coreCss, ...componentCss];

  /** One stylesheet out of several files, with the order of the layers first. */
  const assemble = (/** @type {string[]} */ files) =>
    compact(
      [
        `@layer ${LAYERS};`,
        ...files.map((file) => {
          const css = stripImports(readFileSync(file, "utf8"));
          return withDirectionFallback(withHostSchemes(css)).trim();
        }),
      ].join("\n\n")
    );

  const output = `${BANNER}\n${assemble(sources)}`;

  mkdirSync(DIST, { recursive: true });
  writeFileSync(join(DIST, "index.css"), output, "utf8");

  /* The optional stylesheets are one file each with no imports, so there is nothing to assemble. */
  for (const [name, source] of [
    ["baseline.css", join(SRC, "baseline.css")],
    ["tones.css", join(SRC, "theme", "tones.css")],
  ]) {
    writeFileSync(join(DIST, name), compact(readFileSync(source, "utf8")), "utf8");
  }

  const core = assemble(coreCss);
  writeFileSync(
    join(DIST, "core.css"),
    `/* uireload core. Import it once, before the styles of single components. */\n${core}`,
    "utf8"
  );
  writeFileSync(
    join(DIST, "shadow.css"),
    compact(hostTokens(coreCss.map((file) => readFileSync(file, "utf8")).join("\n"))),
    "utf8"
  );

  const styles = stylesPerComponent(SRC);
  const unstyled = missingClasses(SRC, styles);
  if (unstyled.size > 0) {
    for (const [name, classes] of unstyled) {
      console.error(`\nThe styles of ${name} do not have the rules for ${classes.join(", ")}.`);
    }
    console.error("\nSee `stylesPerComponent` in scripts/component-css.mjs.\n");
    process.exit(1);
  }

  for (const [name, needed] of styles) {
    const css = assemble(needed.map((other) => join(SRC, "components", other, `${other}.css`)));
    const missing = missingAnimations(`${core}\n${css}`);
    if (missing.length > 0) {
      console.error(
        `\nThe styles of ${name} play ${missing.join(", ")}, which they do not have.\n`
      );
      process.exit(1);
    }
    mkdirSync(join(DIST, "components", name), { recursive: true });
    writeFileSync(join(DIST, "components", name, "styles.css"), css, "utf8");
  }

  const kib = (Buffer.byteLength(output) / 1024).toFixed(2);
  console.log(
    `Bundled dist/index.css from ${sources.length} source file(s) ` +
      `(${componentCss.length} component) -> ${kib} kB`
  );
}

main();
