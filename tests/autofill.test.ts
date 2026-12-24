/**
 * What the browser fills in has one colour over the whole field. Read from the stylesheet: a test DOM never fills in a
 * field.
 */

import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const read = (path: string): string => readFileSync(join(process.cwd(), "src", path), "utf8");
const BASE = read("index.css");

/** The fields that draw a box around an input. */
const FIELDS = readdirSync(join(process.cwd(), "src/components")).filter((name) => {
  const path = `components/${name}/${name}.css`;
  if (!existsSync(join(process.cwd(), "src", path))) return false;
  const css = read(path);
  return css.includes(`.uir-${name}__control {`) && css.includes(`.uir-${name}__input {`);
});

describe("autofill", () => {
  it.each(FIELDS.filter((name) => !["one-time-code-field", "pagination"].includes(name)))(
    "%s takes the colour over its whole box",
    (name) => {
      expect(BASE).toContain(`.uir-${name}__control`);
    }
  );

  it("is found in the known fields", () => {
    expect(FIELDS).toEqual(expect.arrayContaining(["textbox", "combobox", "date-field"]));
  });

  /* Until the first click or key the page sees an empty field, so only `:autofill` can tell. */
  it.each(["textbox", "combobox"])("moves the floating label of a %s up", (name) => {
    const css = read(`components/${name}/${name}.css`).replace(/\s+/g, " ");
    expect(css).toMatch(
      new RegExp(
        `__control:has\\(:is\\(:autofill, :-webkit-autofill\\)\\) \\.uir-${name}__label,[^{]*\\{[^}]*inset-block-start`
      )
    );
  });

  it("shows the value in the font of the field before the first click", () => {
    expect(BASE).toContain(":is(:autofill, :-webkit-autofill)::first-line");
  });

  it("leaves forced colours alone", () => {
    expect(BASE).toMatch(/@media \(forced-colors: none\) \{\s*\[class\*="uir-"\]/);
  });
});
