/**
 * Source hygiene.
 *
 * Structural checks on the source tree that no compiler performs. Each one corresponds to a real
 * defect that reached the tree and was caught by inspection rather than by a tool.
 */

import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const ROOT = process.cwd();

/** Every source file worth reading, excluding build output and dependencies. */
function sourceFiles(dir = ROOT, out: string[] = []): string[] {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    /*
     * `.consumer-test` is scratch: `published-package.test.ts` creates it and deletes it while
     * these files are being enumerated, so a walk that includes it reads a file that has just
     * been removed. It is generated, so there is nothing in it worth checking.
     */
    if (
      ["node_modules", "dist", ".git", "storybook-static", "coverage", ".consumer-test"].includes(
        entry.name
      )
    ) {
      continue;
    }

    const path = join(dir, entry.name);

    if (entry.isDirectory()) {
      sourceFiles(path, out);
    } else if (/\.(ts|tsx|css|md|mjs|cjs)$/.test(entry.name)) {
      out.push(path);
    }
  }

  return out;
}

const FILES = sourceFiles().map((path) => ({
  path: path.slice(ROOT.length + 1).replace(/\\/g, "/"),
  text: readFileSync(path, "utf8"),
}));

/** Strips comments, so commented-out markup does not count as live. */
const strip = (text: string): string =>
  text.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");

describe("encoding", () => {
  it("has no Unicode replacement characters anywhere in the tree", () => {
    /*
     * Found the hard way: a lossy encoding pass turned every em dash in the repository into
     * U+FFFD, including two inside a `console.error` message a developer would have read while
     * debugging. Nothing in the toolchain complains about U+FFFD — it is a valid code point — so
     * without this check the corruption is invisible until a human notices.
     */
    const offenders = FILES.filter((file) => file.text.includes("\uFFFD")).map((file) => file.path);

    expect(offenders).toEqual([]);
  });

  it("has no mojibake sequences from a mis-decoded read", () => {
    /*
     * Built from escapes rather than written literally, because the pattern itself contains the
     * sequences being searched for and would otherwise match this file.
     *
     * These are the UTF-8 bytes of a character re-read as Latin-1 and written back out.
     */
    const MOJIBAKE = /\u00e2\u20ac|\u00c3[\u0080-\u00bf]|\u00c2[\u0080-\u00bf]/;

    const offenders = FILES.filter((file) => MOJIBAKE.test(file.text)).map((file) => file.path);

    expect(offenders).toEqual([]);
  });

  it("writes every file as UTF-8 without a BOM", () => {
    const offenders = FILES.filter((file) => file.text.charCodeAt(0) === 0xfeff).map(
      (file) => file.path
    );

    // A BOM is invisible in a diff and breaks a shebang in `scripts/*.mjs`.
    expect(offenders).toEqual([]);
  });
});

describe("CSS data attributes", () => {
  const COMPONENT_DIRS = readdirSync(join(ROOT, "src/components"), { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && entry.name !== "_template")
    .map((entry) => entry.name);

  /** Each component's own emitted attributes, keyed by directory. */
  const EMITTED_BY_COMPONENT = new Map<string, Set<string>>(
    COMPONENT_DIRS.map((dir) => [
      dir,
      new Set(
        readdirSync(join(ROOT, "src/components", dir))
          .filter(
            (file) =>
              file.endsWith(".tsx") && !file.includes(".test.") && !file.includes(".stories.")
          )
          .flatMap((file) => {
            const source = strip(readFileSync(join(ROOT, "src/components", dir, file), "utf8"));

            return [
              /*
               * Both spellings matter. Most components write JSX (`data-size={size}`), but
               * `ToggleButtonGroup` builds its members through an overrides record
               * (`"data-grouped": ""`), and a scan that only matches the first form reports
               * `Button`'s seam rules as dead CSS when they very much are live.
               */
              ...source.matchAll(/data-([a-z0-9-]+)\s*=/g),
              ...source.matchAll(/["']data-([a-z0-9-]+)["']\s*:/g),
            ].map((match) => match[1] as string);
          })
      ),
    ])
  );

  /**
   * Every `data-*` attribute emitted anywhere in `src/components`.
   *
   * Deliberately *not* per component. A composed component styles its base's attributes —
   * `IconButton` renders a `Button` and so keys on `Button`'s `data-size`; `ToggleButtonGroup`
   * marks its members `data-grouped` for `Button`'s seam rules — and scoping the check per component
   * reports every one of those as dead. What has to hold is the weaker, and correct, claim that
   * nothing in the library styles an attribute that nothing in the library emits.
   */
  /*
   * Shared markup in `src/internal` (the calendar surface behind `Calendar`, `DateField` and
   * `MonthPicker`) emits attributes too, and its stylesheet lives with the component that
   * documents it.
   */
  const EMITTED_BY_INTERNAL = readdirSync(join(ROOT, "src/internal"))
    .filter((file) => /\.tsx?$/.test(file) && !file.includes(".test."))
    .flatMap((file) =>
      [
        ...strip(readFileSync(join(ROOT, "src/internal", file), "utf8")).matchAll(
          /data-([a-z0-9-]+)\s*=|\.dataset\["([a-z0-9]+)"\]\s*=/g
        ),
      ].map((match) => (match[1] ?? match[2]) as string)
    );

  const EMITTED_ANYWHERE = new Set([
    ...[...EMITTED_BY_COMPONENT.values()].flatMap((set) => [...set]),
    ...EMITTED_BY_INTERNAL,
    // Set on the page by `useColorScheme` and `colorSchemeScript`, or by the application.
    "uir-scheme",
  ]);

  it("has no stylesheet rule keyed on an attribute nothing in the library emits", () => {
    const report: string[] = [];

    for (const dir of COMPONENT_DIRS) {
      const path = join(ROOT, "src/components", dir, `${dir}.css`);
      if (!existsSync(path)) continue;

      const css = strip(readFileSync(path, "utf8"));
      const dead = [
        ...new Set([...css.matchAll(/\[data-([a-z0-9-]+)/g)].map((m) => m[1] as string)),
      ]
        .filter((attribute) => !EMITTED_ANYWHERE.has(attribute))
        .sort();

      if (dead.length > 0) report.push(`${dir}.css: ${dead.join(", ")}`);
    }

    expect(report).toEqual([]);
  });

  it("documents every styling data attribute a component emits", () => {
    /*
     * `data-uir-*` is the namespace for attributes a component reads back out of the DOM as part of
     * its own behaviour, and needs no documentation. A bare `data-*` is a styling hook, which is
     * legitimate — but it is also public surface, so it has to appear in the component's README.
     */
    const undocumented: string[] = [];

    for (const dir of COMPONENT_DIRS) {
      for (const attribute of EMITTED_BY_COMPONENT.get(dir) ?? []) {
        if (attribute.startsWith("uir-")) continue;

        const readme = FILES.find((file) => file.path === `src/components/${dir}/README.md`);
        if (readme === undefined || !readme.text.includes(`data-${attribute}`)) {
          undocumented.push(`${dir}: data-${attribute}`);
        }
      }
    }

    expect(undocumented.sort()).toEqual([]);
  });

  /*
   * Tokens that a stylesheet in `src/internal` reads. Only those stylesheets are read, so a token that
   * nothing in the library reads anywhere is still an orphan.
   */
  const SHARED_CSS_READS = readdirSync(join(ROOT, "src/internal"))
    .filter((file) => file.endsWith(".css"))
    .flatMap((file) =>
      [
        ...strip(readFileSync(join(ROOT, "src/internal", file), "utf8")).matchAll(
          /var\(\s*(--uir-[a-z0-9-]+)/g
        ),
      ].map((match) => match[1] as string)
    );

  const NOTCH_CSS = strip(readFileSync(join(ROOT, "src/internal/floating-notch.css"), "utf8"));

  it("consumes every component-local token its stylesheet declares", () => {
    /*
     * The bug this exists to prevent: `Popover` declared `--uir-popover-border` in each of its four
     * `data-tone` blocks, and the surface's `border` rule read `--uir-border` directly. Every tone
     * therefore rendered identically and the prop had no visual effect whatsoever — a documented,
     * tested, entirely inert prop.
     *
     * A per-component local token that nothing reads is either a typo, an abandoned experiment, or
     * exactly that bug, and all three are invisible in review because the declaration looks
     * plausible. `docs/foundations.md` §11 step 7 scopes these tokens to the component that declares
     * them, so requiring each to be consumed within its own stylesheet is the whole contract.
     */
    const orphans: string[] = [];

    for (const dir of COMPONENT_DIRS) {
      const path = join(ROOT, "src/components", dir, `${dir}.css`);
      if (!existsSync(path)) continue;

      const css = strip(readFileSync(path, "utf8"));
      const declared = new Set(
        [...css.matchAll(/^\s*(--uir-[a-z0-9-]+)\s*:/gm)].map((match) => match[1] as string)
      );
      // A component may hand a token to a shared stylesheet in `src/internal` (the outline of a floating
      // label, `floating-notch.css`), which then reads it. That read counts as a consumer.
      const consumed = new Set([
        ...[...css.matchAll(/var\(\s*(--uir-[a-z0-9-]+)/g)].map((match) => match[1] as string),
        ...SHARED_CSS_READS,
      ]);

      for (const token of declared) {
        if (!consumed.has(token)) orphans.push(`${dir}.css: ${token}`);
      }
    }

    expect(orphans.sort()).toEqual([]);
  });

  /**
   * The inverse of the check above, and the one that actually caught bugs.
   *
   * `consumes every component-local token its stylesheet declares` only looks at declarations a
   * stylesheet makes for itself. It says nothing about a token a stylesheet *reads* that nothing ever
   * declares — and an undeclared custom property does not throw, does not warn, and does not fail the
   * build. It simply resolves to nothing, so the declaration that read it quietly stops existing:
   *
   * - `Skeleton` read `--uir-skeleton-fill` and `--uir-skeleton-sheen`. Neither was declared, so the
   *   bars had no background at all and the whole component was invisible on screen.
   * - `Slider` read `--uir-slider-fill` and `--uir-slider-bubble`. The rail rendered transparent and
   *   the value bubble had no background.
   * - `Avatar` read `--uir-avatar-hover`, so `:hover` did nothing.
   *
   * Every one of those was green in review, green in the build and green in the test suite, because
   * a missing variable is not an error — it is a smaller rendering. Tests cannot see it, lint cannot
   * see it, and the only symptom is a component that is not there.
   *
   * A few tokens are legitimately declared at runtime rather than in source, as inline custom
   * properties on the elements that use them, so they are listed rather than allowed by a pattern.
   * Adding to that list is a decision to write one in this file and explain it here; the default is
   * that a token must exist in source.
   */
  const RUNTIME_PROPS = new Set([
    "--uir-calendar-day-strength",
    "--uir-carousel-per-view",
    "--uir-checkbox-group-columns",
    "--uir-expandable-text-lines",
    "--uir-mention-field-max-rows",
    "--uir-mention-field-min-rows",
    "--uir-notification-list-max-height",
    "--uir-slider-at",
    "--uir-slider-from",
    "--uir-slider-to",
  ]);

  it("declares every custom property its stylesheets read", () => {
    const declared = new Set<string>();
    const read = new Map<string, string[]>();

    for (const dir of COMPONENT_DIRS) {
      const path = join(ROOT, "src/components", dir, `${dir}.css`);
      if (!existsSync(path)) continue;

      const css = strip(readFileSync(path, "utf8"));

      for (const match of css.matchAll(/(--uir-[a-z0-9-]+)\s*:/g)) {
        declared.add(match[1] as string);
      }

      /*
       * Only a read with no fallback can silently resolve to nothing. A read with a fallback —
       * `var(--uir-button-radius, var(--uir-control-radius))` — is the public component-token
       * pattern: the token is deliberately undeclared so a consumer can set it at any scope, and
       * the fallback is what renders until they do.
       *
       * A token handed to `floating-notch.css` has its fallback there, where `--_notch-border` is read. Not
       * setting it leaves that one without a value too.
       */
      const own = css.replace(/^\s*(--_notch-[a-z]+): var\([^;]*;$/gm, (line, name: string) =>
        NOTCH_CSS.includes(`${name},`) ? "" : line
      );
      for (const match of own.matchAll(/var\(\s*(--uir-[a-z0-9-]+)\s*\)/g)) {
        const token = match[1] as string;
        if (!read.has(token)) read.set(token, []);
        read.get(token)?.push(`${dir}.css`);
      }
    }

    // The theme is where the library-wide tokens live, so it is part of "declared".
    // The theme is where the library-wide tokens live, and the base layer resolves the shared
    // `--uir-tone-*` roles, so both are part of "declared".
    for (const file of ["src/theme/tokens.css", "src/index.css"]) {
      const theme = strip(readFileSync(join(ROOT, file), "utf8"));
      for (const match of theme.matchAll(/(--uir-[a-z0-9-]+)\s*:/g)) {
        declared.add(match[1] as string);
      }
    }

    const undeclared = [...read.entries()]
      .filter(([token]) => !declared.has(token) && !RUNTIME_PROPS.has(token))
      .map(([token, files]) => `${token} (read in ${[...new Set(files)].join(", ")})`);

    expect(undeclared.sort()).toEqual([]);
  });
});
