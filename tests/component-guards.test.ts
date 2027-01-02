/**
 * Mistakes this library has made before.
 *
 * Each check is a rule from section 5.6 of `AGENTS.md` that can be read from the source, and runs over
 * every component folder, so a new one is held to it from its first commit. An exception is listed by
 * name with its reason, and one that no longer applies fails.
 */

import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const COMPONENTS = join(process.cwd(), "src/components");

const strip = (text: string): string =>
  text.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");

const folders = readdirSync(COMPONENTS, { withFileTypes: true })
  .filter((entry) => entry.isDirectory())
  .map((entry) => {
    const dir = join(COMPONENTS, entry.name);
    const sheet = join(dir, `${entry.name === "_template" ? "example" : entry.name}.css`);
    return {
      name: entry.name,
      source: readdirSync(dir)
        .filter((file) => /\.tsx?$/.test(file) && !/\.(test|stories|types)\./.test(file))
        .map((file) => strip(readFileSync(join(dir, file), "utf8")))
        .join("\n"),
      css: existsSync(sheet) ? strip(readFileSync(sheet, "utf8")) : "",
    };
  });

/** Components that break a rule. They must be exactly the ones listed as exceptions. */
const breaking = (test: (folder: (typeof folders)[number]) => boolean): string[] =>
  folders.filter(test).map((folder) => folder.name);

describe("mistakes made before", () => {
  it("leaves Enter alone while an input method is composing", () => {
    // Enter accepts the composed text in Japanese, Chinese and Korean. It must not also submit it.
    expect(
      breaking(
        ({ source }) =>
          source.includes("<input") &&
          /(===|case) "Enter"/.test(source) &&
          !source.includes("isComposing")
      )
    ).toEqual([]);
  });

  it("leaves the arrow keys pressed with Alt, Control or Command to the browser", () => {
    // Alt+Left goes back a page. `hasModifier` asks for all three.
    expect(
      breaking(
        ({ source }) =>
          /"Arrow(Left|Right|Up|Down)"/.test(source) && !/altKey|hasModifier/.test(source)
      )
    ).toEqual([]);
  });

  it("asks `isRenderable` whether a slot is filled, and has no copy of its own", () => {
    expect(breaking(({ source }) => /(function|const) isRenderable\b/.test(source))).toEqual([]);
  });

  it("makes no Intl formatter while drawing, which is slow: numberFormat and dateFormat keep them", () => {
    expect(breaking(({ source }) => /new Intl\.|\.toLocaleString\(/.test(source))).toEqual([]);
  });

  it("closes surfaces through useDismiss, so Escape closes one at a time", () => {
    const exceptions = [
      "side-nav", // A name beside a collapsed item, which closes with hover and focus.
      "snackbar", // A message, which must not take Escape from the surface in use.
      "toaster", // The same.
    ];
    expect(
      breaking(({ source }) => source.includes("<Portal") && !source.includes("useDismiss("))
    ).toEqual(exceptions);
  });

  it("asks `src/internal/dom.ts` about the focus and the page, so that it works in a shadow root", () => {
    // In one, `document.activeElement` is the host. In an iframe, nothing is an `instanceof` our `Element`.
    expect(
      breaking(({ source }) =>
        /\.activeElement\b|document\.body\b|instanceof (Element|Node|(HTML|SVG)\w*Element)\b/.test(
          source
        )
      )
    ).toEqual([]);
  });

  it("asks the document that it is in, and not the one of the page around an iframe", () => {
    // `documentOf`, `windowOf`, `selectionOf` or `useSurfaceDocument`. What an element is made with does not matter.
    expect(
      breaking(({ source }) =>
        /\bdocument\.(?!createElement\b)|\bwindow\.(matchMedia|getSelection|visualViewport|(inner|outer)\w+|scroll\w*|(add|remove)EventListener)\b|(?<![.\w])(getSelection|matchMedia)\(/.test(
          source
        )
      )
    ).toEqual([]);
  });

  it("asks for the direction with `:dir()`, which sees past the edge of a shadow root", () => {
    // `[dir="rtl"] .uir-switch` looks for an element around it, and the host is out of sight in there.
    expect(breaking(({ css }) => /\[dir\b/.test(css))).toEqual([]);
  });

  it("takes its `ref` through forwardRef, because React 18 does not pass it as a prop", () => {
    // As a prop it is `undefined` there, without a warning: focus did not go into a popover.
    const takesRef = (name: string): boolean => {
      const types = join(COMPONENTS, name, `${name === "_template" ? "example" : name}.types.ts`);
      return existsSync(types) && /^ {2}ref\?: /m.test(strip(readFileSync(types, "utf8")));
    };
    expect(
      breaking(
        ({ name, source }) =>
          (takesRef(name) && !/forwardRef[<(]/.test(source)) ||
          // Beside parts that do it right, as `Dialog` was beside `DialogTitle`.
          /export function [A-Z]\w*\(inProps/.test(source)
      )
    ).toEqual([]);
  });

  it("reads the FormField around it", () => {
    expect(
      breaking(
        ({ source }) =>
          /<input|role="(combobox|radiogroup|switch|slider)"/.test(source) &&
          !source.includes("useFieldContext(")
      )
    ).toEqual([
      "chat-composer", // Its field is a `Textbox`, which does. The `input` is the hidden one for files.
      "command-palette", // A search over a page, not a question in a form.
      "pagination", // The page to go to, not a question in a form.
    ]);
  });

  it("formats dates through src/internal, which fixes the calendar", () => {
    // A bare formatter follows the locale's calendar, so Persian and Thai get other months and years.
    expect(breaking(({ source }) => source.includes("Intl.DateTimeFormat"))).toEqual([]);
  });

  it("sets the font family wherever a primary component sets a font size", () => {
    // A secondary component takes its text from primaries, which `secondary-components.test.ts` checks.
    const secondary = [
      "call-to-action",
      "check-list",
      "confirm-dialog",
      "confirm-popover",
      "feature-list",
      "password-field",
      "timeline",
      "user-menu",
    ];
    expect(
      breaking(({ css }) => /font-size\s*:/.test(css) && !/font-family\s*:|font\s*:/.test(css))
    ).toEqual(secondary);
  });

  it("measures the screen with `dvh`, which leaves out the bars of a mobile browser", () => {
    // `100vh` is higher than what a phone shows, so the end of a dialog was under the bar.
    expect(breaking(({ css }) => /\dvh\b/.test(css))).toEqual([]);
  });

  it("has no `calc()` in a fallback that another `calc()` goes on from", () => {
    // Common build tools cannot read it, and an app that builds with `CI=true` stops at the warning.
    // Put the value in a private variable first.
    expect(
      breaking(({ css }) =>
        /calc\(\s*var\(--[\w-]+,\s*calc\((?:[^()]|\([^()]*\))*\)\s*\)\s*[-+*/]/.test(css)
      )
    ).toEqual([]);
  });

  it("has shadow tokens that can stand in a list of shadows", () => {
    // `none` in a list makes the whole declaration invalid, so the ring around a selected tab was lost.
    const tokens = readFileSync(join(process.cwd(), "src/theme/tokens.css"), "utf8");
    expect(tokens.match(/--uir-shadow-(?:xs|sm|md|lg|xl):\s*none/g)).toBeNull();
  });
});
