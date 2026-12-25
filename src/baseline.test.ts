import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const css = readFileSync(join(process.cwd(), "src", "baseline.css"), "utf8").replace(
  /\/\*[\s\S]*?\*\//g,
  ""
);

describe("baseline.css", () => {
  it("only styles the page, at zero specificity in the base layer", () => {
    expect(css).toContain("@layer uireload.base {");
    const selectors = [...css.matchAll(/([^{};]+)\{/g)]
      .map((match) => (match[1] ?? "").trim())
      .filter((selector) => !selector.startsWith("@"));
    expect(selectors).toEqual([":where(html)", ":where(body)"]);
  });

  it("declares the library's layer order, so it can be imported first", () => {
    const index = readFileSync(join(process.cwd(), "scripts", "bundle-css.mjs"), "utf8");
    const layers = /const LAYERS = "([^"]+)"/.exec(index)?.[1];
    expect(css).toContain(`@layer ${layers};`);
  });

  it("paints the page from theme tokens", () => {
    expect(css).toContain("background-color: var(--uir-background)");
    expect(css).toContain("color: var(--uir-text)");
    expect(css).toMatch(/margin: 0/);
  });
});
