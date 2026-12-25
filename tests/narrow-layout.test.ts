import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

/**
 * Layout rules found by opening every story in a real browser at phone width. jsdom lays nothing out,
 * so each one is held here by the declaration that fixes it.
 */
const css = (name: string) =>
  readFileSync(join(process.cwd(), "src/components", name, `${name}.css`), "utf8").replace(
    /\/\*[\s\S]*?\*\//g,
    ""
  );

/** The declarations of the first rule whose selector is exactly `selector`, ignoring line breaks. */
const rule = (name: string, selector: string) => {
  for (const [, found = "", body = ""] of css(name).matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    if (found.trim().replace(/\s+/g, " ") === selector) return body;
  }
  throw new Error(`${name}.css has no rule for ${selector}`);
};

describe("layout rules that only a browser shows", () => {
  it("does not size a SideNav group label that is visually hidden", () => {
    expect(rule("side-nav", ".uir-side-nav__group-label:not(.uir-visually-hidden)")).toContain(
      "inline-size: 100%"
    );
    expect(() => rule("side-nav", ".uir-side-nav__group-label")).toThrow();
  });

  it("wraps Stepper steps that do not fit beside each other", () => {
    expect(
      rule(
        "stepper",
        '.uir-stepper[data-orientation="horizontal"][data-label-placement="inline-end"] .uir-stepper__strip'
      )
    ).toContain("flex-wrap: wrap");
  });

  it("keeps a Stepper marker on the line when its step has an error", () => {
    expect(
      rule(
        "stepper",
        '.uir-stepper[data-label-placement="block-start"] .uir-stepper__step:has(> .uir-stepper__error) .uir-stepper__marker'
      )
    ).toContain("grid-row: 3");
  });

  it("sets the theme's font on a FormField's label and description", () => {
    expect(rule("form-field", ".uir-label")).toContain("font-family: var(--uir-font-family)");
    expect(rule("form-field", ".uir-helper-text")).toContain("font-family: var(--uir-font-family)");
  });

  it("lets a circular Skeleton's shape fill the size it is given", () => {
    expect(
      rule("skeleton", '.uir-skeleton[data-variant="circular"] .uir-skeleton__shape')
    ).toContain("inline-size: 100%");
  });

  it("scrolls the body of a Tile with a greatest height", () => {
    expect(rule("tile", ".uir-tile[data-bounded] .uir-tile__body")).toContain("overflow: auto");
  });

  it("takes the smallest text of a field from the token, so an iPhone does not zoom in", () => {
    const missing = readdirSync(join(process.cwd(), "src/components"), { withFileTypes: true })
      .filter((entry) => entry.isDirectory() && entry.name !== "_template")
      .map((entry) => entry.name)
      .filter((name) => existsSync(join(process.cwd(), "src/components", name, `${name}.css`)))
      .filter((name) => {
        const sheet = css(name);
        const text = readFileSync(
          join(process.cwd(), "src/components", name, `${name}.tsx`),
          "utf8"
        );
        const isField =
          /<(input|textarea)\b(?![^>]*type="(hidden|checkbox|radio|range|file|color)")/.test(text);
        return isField && !sheet.includes("--uir-field-font-size-min");
      });
    /* Fields in an example, figures that are larger anyway, and a range. */
    expect(missing).toEqual(["form-field", "one-time-code-field", "slider"]);
  });
});
