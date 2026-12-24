/**
 * The cursor rule of docs/foundations.md, section 5.5, read from the stylesheets: a test DOM does not
 * work out which cursor shows.
 */

import { readFileSync, readdirSync, existsSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const ROOT = join(process.cwd(), "src/components");

/** The rules of a component's stylesheet that set a cursor, as `selector -> cursor`. */
function cursors(component: string): { selector: string; cursor: string }[] {
  const css = readFileSync(join(ROOT, component, `${component}.css`), "utf8").replace(
    /\/\*[\s\S]*?\*\//g,
    ""
  );
  return [...css.matchAll(/([^{};]+)\{([^{}]*)\}/g)].flatMap(([, selector = "", body = ""]) => {
    const cursor = /(?:^|[;\s])cursor:\s*([\w-]+)/.exec(body)?.[1];
    return cursor === undefined ? [] : [{ selector: selector.replace(/\s+/g, " ").trim(), cursor }];
  });
}

const cursorOf = (component: string, part: string): string | undefined =>
  cursors(component).find(({ selector }) => selector.split(", ").includes(part))?.cursor;

const COMPONENTS = readdirSync(ROOT).filter((name) => existsSync(join(ROOT, name, `${name}.css`)));

describe("cursors", () => {
  it.each(COMPONENTS)("%s shows `not-allowed` on what is disabled", (component) => {
    const wrong = cursors(component).filter(
      ({ selector, cursor }) =>
        /\[data-disabled\]$|\[data-disabled\] \.[\w-]+$/.test(selector) &&
        !selector.includes(":not([data-disabled])") &&
        cursor !== "not-allowed" &&
        /* A splitter that is off is only a line. */
        component !== "splitter"
    );
    expect(wrong).toEqual([]);
  });

  it.each([
    "combobox",
    "date-field",
    "date-range-field",
    "date-time-field",
    "mention-field",
    "multi-combobox",
    "number-field",
    "time-field",
  ])("%s says so on the input and the buttons of a disabled field too", (component) => {
    const root = `.uir-${component}`;
    expect(
      cursors(component).find(({ selector }) =>
        selector.includes(`${root}[data-disabled] ${root}__control :is(input, textarea, button)`)
      )?.cursor
    ).toBe("not-allowed");
  });

  it("puts a slider's cursor on the rail, since its thumbs and inputs let the pointer through", () => {
    expect(cursorOf("slider", ".uir-slider__rail")).toBe("pointer");
    expect(cursorOf("slider", ".uir-slider[data-disabled] .uir-slider__rail")).toBe("not-allowed");
  });

  it("shows that a chip and a link on a button can be pressed", () => {
    expect(cursorOf("chip", '.uir-chip[data-intent="button"]')).toBe("pointer");
    expect(cursorOf("link", "button.uir-link")).toBe("pointer");
  });

  it.each([
    ["data-table", ".uir-data-table__row[data-dragging]"],
    ["list", ".uir-list__item[data-dragging]"],
    ["tab-bar", ".uir-tab-bar__tab[data-dragging]"],
    ["tree", ".uir-tree__item[data-dragging]"],
  ])("shows a closed hand on what %s moves", (component, part) => {
    expect(cursorOf(component, part)).toBe("grabbing");
  });
});
