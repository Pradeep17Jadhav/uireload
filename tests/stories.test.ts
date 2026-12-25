/**
 * Storybook hygiene.
 *
 * These are the rules that keep a story a faithful preview of the published package.
 * None of them fails today; they exist because each one has already been got wrong.
 */

import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

import { GROUPS } from "../.storybook/groups";

const root = process.cwd();

/** Every `*.stories.tsx` outside the authoring template. */
function libraryStories(): string[] {
  const found: string[] = [];

  for (const base of ["src/components", "src/icons"]) {
    const dir = join(root, base);
    if (!existsSync(dir)) continue;

    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      if (!entry.isDirectory() || entry.name.startsWith("_")) continue;

      for (const file of readdirSync(join(dir, entry.name))) {
        if (file.endsWith(".stories.tsx")) found.push(join(dir, entry.name, file));
      }
    }
  }

  return found;
}

describe("which stories Storybook publishes", () => {
  /**
   * The leak this exists to prevent.
   *
   * `_template/example.stories.tsx` was published as a component: `index.json` listed
   * `template-example--*` alongside the nine real ones, and it appeared in the sidebar as
   * "Template/Example". `libraryStories()` above already skipped `_template`, which is exactly why
   * nothing caught it - the test suite and Storybook had two different definitions of "a component".
   *
   * The fix is the filename: `example.stories.template.tsx` cannot be matched by `*.stories.@(ts|tsx)`.
   * Storybook's `!`-negated globs were tried in two forms and neither excluded anything, so this
   * asserts the thing that actually holds rather than the thing that was tried.
   */
  it("has no discoverable story file under the authoring template", () => {
    const dir = join(root, "src", "components", "_template");
    const offenders = readdirSync(dir).filter(
      (file) => file.endsWith(".stories.tsx") || file.endsWith(".stories.ts")
    );

    expect(offenders).toEqual([]);
  });

  it("still ships a complete copyable template", () => {
    const dir = join(root, "src", "components", "_template");

    // AGENTS.md section 5 step 5 copies this directory wholesale, so every part has to be here even
    // though the stories file is no longer discoverable by Storybook.
    for (const required of [
      "example.tsx",
      "example.types.ts",
      "example.css",
      "example.test.tsx",
      "example.stories.template.tsx",
      "index.ts",
    ]) {
      expect(readdirSync(dir), `_template is missing ${required}`).toContain(required);
    }
  });

  it("publishes exactly the components the test suite checks", () => {
    // Every story file on disk that Storybook's glob would match, template included.
    // `src/icons` is included because its gallery story matches the same glob: an
    // unlisted directory would put a published story outside this assertion.
    const onDisk: string[] = [];
    for (const base of ["src/components", "src/icons"]) {
      const dir = join(root, base);
      for (const entry of readdirSync(dir, { withFileTypes: true })) {
        if (!entry.isDirectory()) continue;
        for (const file of readdirSync(join(dir, entry.name))) {
          if (file.endsWith(".stories.tsx")) onDisk.push(`${entry.name}/${file}`);
        }
      }
    }

    // Agreement between the glob and this suite is the invariant: nothing Storybook shows goes
    // unchecked, and nothing this suite checks is invisible in Storybook.
    expect(
      libraryStories()
        .map((path) => path.split(/[\\/]/).slice(-2).join("/"))
        .sort()
    ).toEqual(onDisk.sort());

    const config = readFileSync(join(root, ".storybook", "main.ts"), "utf8");
    const globs = /stories: \[([^\]]*)\]/.exec(config)?.[1]?.match(/"[^"]+"/g);
    expect(globs).toEqual([
      '"./pages/*.mdx"',
      '"../src/**/*.mdx"',
      '"../src/**/*.stories.@(ts|tsx)"',
      '"./examples/*.stories.tsx"',
    ]);
  });
});

describe("the sidebar", () => {
  it("has every component in one section", () => {
    const pages = libraryStories()
      .map(
        (path) =>
          /title: "((?:(?:Secondary c|C)omponents|Charts)\/[^"]+)"/.exec(
            readFileSync(path, "utf8")
          )?.[1]
      )
      .filter((title) => title !== undefined);
    const roots = {
      components: "Components",
      charts: "Charts",
      "secondary-components": "Secondary components",
    };
    const listed = GROUPS.flatMap(({ section, names }) =>
      names.map((name) => `${roots[section]}/${name}`)
    );
    expect(listed.sort(), "add new components to .storybook/groups.ts").toEqual(pages.sort());
  });
});

describe("story stylesheets", () => {
  /**
   * `.storybook/preview.tsx` imports the assembled `dist/index.css`, which is what a
   * consumer loads. A story that also imports its own stylesheet looks correct while
   * depending on an import a consumer will not have.
   *
   * The real cost is the inverse: a story that imports only its *own* CSS silently loses
   * everything it composes. `toggle-button-group` rendered three unstyled grey buttons
   * because `Button`'s stylesheet was never loaded. The bundled stylesheet hides exactly
   * that class of mistake in production, so the story is the only place it shows up — and
   * the only place it can be caught.
   */
  it("does not import a stylesheet directly", () => {
    const offenders = libraryStories().filter((file) =>
      /^import\s+"\.\/[a-z-]+\.css";$/m.test(readFileSync(file, "utf8"))
    );

    expect(
      offenders,
      `these stories import their own CSS, so they will not reflect the published ` +
        `stylesheet: ${offenders.join(", ")}`
    ).toEqual([]);
  });

  it("has a preview that loads the assembled stylesheet", () => {
    const preview = readFileSync(join(root, ".storybook", "preview.tsx"), "utf8");

    // The assembled stylesheet, not a source file: layer order is the bundler's job, and
    // a story must show the result of that ordering rather than reimplement it.
    expect(preview).toContain('import "../dist/index.css"');
  });

  it("rebuilds the stylesheet before Storybook starts", () => {
    const scripts = JSON.parse(readFileSync(join(root, "package.json"), "utf8")).scripts as Record<
      string,
      string
    >;

    for (const name of ["storybook", "build-storybook"]) {
      expect(scripts[name], `${name} must build the CSS first`).toContain("build:css");
    }
  });
});

describe("component stories", () => {
  it("declares the shared control vocabulary in its controls", () => {
    /*
     * A story whose controls offer values the component does not accept teaches the wrong
     * API. The option lists are the contract a reader copies, so they are checked against
     * the values the component actually takes.
     */
    const expectations: Array<[string, RegExp[]]> = [
      [
        "button/button.stories.tsx",
        [
          /ghost.*outline.*soft.*solid/s,
          /primary.*secondary.*success.*warning.*danger.*info.*neutral/s,
        ],
      ],
      [
        "icon-button/icon-button.stories.tsx",
        [
          /ghost.*outline.*soft.*solid/s,
          /primary.*secondary.*success.*warning.*danger.*info.*neutral/s,
        ],
      ],
      [
        "toggle-button/toggle-button.stories.tsx",
        [
          /ghost.*outline.*soft.*solid/s,
          /primary.*secondary.*success.*warning.*danger.*info.*neutral/s,
        ],
      ],
      [
        "toggle-button-group/toggle-button-group.stories.tsx",
        [
          /ghost.*outline.*soft.*solid/s,
          /primary.*secondary.*success.*warning.*danger.*info.*neutral/s,
        ],
      ],
      [
        /*
         * `Textbox` is the one component that does **not** offer the shared `ghost`/`outline`/`solid`
         * ladder, and this is the assertion that says so.
         *
         * A field's variant axis is different from a button's: it covers both how the box is drawn and where
         * the label sits, which is why `Textbox` declares its own `TextboxVariant`. Requiring the shared
         * ladder here would have quietly re-forced the old API, and allowing the old values would have
         * documented names the component no longer accepts — so the option list is checked positively
         * against all four current values *and* negatively against the three retired ones.
         */
        "textbox/textbox.stories.tsx",
        [
          /simple.*outlined.*filled.*regular/s,
          /primary.*secondary.*success.*warning.*danger.*info.*neutral/s,
          /text.*email.*number.*password.*search.*tel.*url/s,
        ],
      ],
    ];

    for (const [relative, patterns] of expectations) {
      const source = readFileSync(join(root, "src", "components", relative), "utf8");

      for (const pattern of patterns) {
        expect(source, `${relative} does not offer the shared option list ${pattern}`).toMatch(
          pattern
        );
      }
    }
  });

  it("offers no retired variant value in the Textbox controls", () => {
    /*
     * The inverse of the check above, and the reason it is worth having.
     *
     * `Textbox`'s variant axis was redesigned: `outline` became `simple`, and `ghost` and `solid` were
     * dropped rather than kept as aliases. A Storybook control still listing one of the retired names would
     * set an attribute the component ignores — it renders, it looks plausible, and the consumer's chosen
     * emphasis silently does nothing. That failure is invisible in review, and the positive assertion alone
     * would not catch it because it only checks that the four current names are present.
     *
     * Scoped to `Textbox`, and only to the values retired *from it*. `solid` and `outline` are still current
     * elsewhere — `Button` and `IconButton` take `ghost | outline | solid` and `Alert` takes
     * `subtle | outlined | solid` — so a repo-wide ban would be wrong rather than merely over-eager.
     *
     * Scoped to the `options` list rather than the whole file, so a doc comment may still name a retired
     * value when it explains what the value replaced.
     */
    const source = readFileSync(
      join(root, "src", "components", "textbox", "textbox.stories.tsx"),
      "utf8"
    );
    const retired = /\b(ghost|solid)\b|"outline"/;
    const offenders: string[] = [];

    for (const match of source.matchAll(/options:\s*\[([^\]]*)\]/g)) {
      if (retired.test(match[1] as string)) offenders.push(match[0]);
    }

    expect(
      offenders,
      `the Textbox controls offer a retired variant value: ${offenders.join(", ")}`
    ).toEqual([]);
  });

  it("names every IconButton in the story, directly or through args", () => {
    /*
     * IconButton has no `label` prop, so `aria-label` is the only way to name it. A story
     * that omits it teaches the one mistake the component cannot prevent.
     *
     * A tag that spreads `{...args}` inherits the name from the story's `args`, so that
     * counts — but only if `args` really does declare one, which is asserted separately.
     */
    const source = readFileSync(
      join(root, "src", "components", "icon-button", "icon-button.stories.tsx"),
      "utf8"
    );

    const rendered = source.match(/<IconButton\b[^>]*>/g) ?? [];
    const unnamed = rendered.filter(
      (tag) => !tag.includes("aria-label") && !tag.includes("{...args}")
    );

    expect(rendered.length, "no IconButton found in the story file").toBeGreaterThan(0);
    expect(
      unnamed,
      `these <IconButton> tags have no accessible name: ${unnamed.join(" ")}`
    ).toEqual([]);
  });

  it("declares an accessible name in the IconButton story args", () => {
    const source = readFileSync(
      join(root, "src", "components", "icon-button", "icon-button.stories.tsx"),
      "utf8"
    );

    // Required, and documented as such in the component README. The spread in most of the
    // story's tags is only correct because this exists.
    expect(source).toMatch(/"aria-label":\s*"[^"]+"/);
  });
});

describe("component docs pages", () => {
  /**
   * Every component gets a co-located MDX page beside its stories. The page is the
   * consumer-facing documentation, so it has to stay in step with the stories it renders
   * and must not leak internal repository paths or reference-library names.
   */
  function componentDirs(): string[] {
    const dir = join(root, "src", "components");
    return readdirSync(dir, { withFileTypes: true })
      .filter((entry) => entry.isDirectory() && !entry.name.startsWith("_"))
      .map((entry) => entry.name)
      .sort();
  }

  it("has a docs page for every component", () => {
    const missing = componentDirs().filter(
      (name) => !existsSync(join(root, "src", "components", name, `${name}.mdx`))
    );

    expect(missing, `components without a docs page: ${missing.join(", ")}`).toEqual([]);
  });

  it("renders examples, props, usage and styling guidance on every page", () => {
    const problems: string[] = [];

    for (const name of componentDirs()) {
      const path = join(root, "src", "components", name, `${name}.mdx`);
      if (!existsSync(path)) continue;
      const text = readFileSync(path, "utf8");
      const stories = readFileSync(
        join(root, "src", "components", name, `${name}.stories.tsx`),
        "utf8"
      );

      const alias = text.match(/import \* as (\w+) from "\.\/[a-z-]+\.stories";/)?.[1];
      if (!alias) problems.push(`${name}: no stories import`);
      if (!/<Meta of=\{\w+Stories\} \/>/.test(text)) problems.push(`${name}: missing Meta`);
      if (!/<ArgTypes of=\{\w+Stories\} \/>/.test(text)) problems.push(`${name}: missing ArgTypes`);
      if (!/^# /m.test(text)) problems.push(`${name}: missing heading`);
      for (const heading of ["Usage", "Examples", "Props"]) {
        if (!new RegExp(`^## ${heading}$`, "m").test(text)) {
          problems.push(`${name}: missing ${heading} section`);
        }
      }

      for (const match of text.matchAll(/<Canvas of=\{(\w+)\.(\w+)\}\s*\/>/g)) {
        if (match[1] !== alias) problems.push(`${name}: canvas alias ${match[1]} != ${alias}`);
        if (!new RegExp(`export const ${match[2]}\\b`).test(stories)) {
          problems.push(`${name}: missing story export ${match[2]}`);
        }
      }

      // Each example says what it shows and when to use it, between its heading and its canvas.
      for (const match of text.matchAll(/^### (.+)\n+<Canvas /gm)) {
        problems.push(`${name}: no text above the example "${match[1]}"`);
      }

      const prose = text.replace(/```[\s\S]*?```/g, "");
      if (/^\s*\|.*\|\s*$/m.test(prose)) {
        problems.push(`${name}: pipe table outside a code fence`);
      }
      if (/\b(MUI|UI5|Fiori|SAP|Material UI|@mui|@ui5|referenceUILibraries)\b/i.test(text)) {
        problems.push(`${name}: names a reference library`);
      }
      if (/docs\/(foundations|references|accessibility|roadmap|theming)|README\.md/.test(prose)) {
        problems.push(`${name}: points at an internal document`);
      }
    }

    expect(problems).toEqual([]);
  });
});
