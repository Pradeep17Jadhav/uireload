import { readFileSync } from "node:fs";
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
});
