import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

/** Components built from other components. They add layout, and take every design value from a token. */
const SECONDARY = [
  "action-card",
  "call-to-action",
  "check-list",
  "confirm-dialog",
  "data-table",
  "empty-state",
  "feature-list",
  "filter-bar",
  "metric-panel",
  "page-footer",
  "section-header",
  "stat-group",
  "step-cards",
];

const read = (name: string, extension: string) =>
  readFileSync(join(process.cwd(), "src/components", name, `${name}.${extension}`), "utf8");

describe.each(SECONDARY)("secondary component %s", (name) => {
  it("is built from other components", () => {
    expect(read(name, "tsx")).toMatch(/from "\.\.\/[a-z-]+"/);
  });

  it("leaves lists and buttons to the components that own them", () => {
    expect(read(name, "tsx")).not.toMatch(/<(?:ul|ol|li|button|a|input)[\s>]/);
  });

  it("scales no token by a number and uses no viewport unit", () => {
    const css = read(name, "css").replace(/\/\*[\s\S]*?\*\//g, "");
    expect(css).not.toMatch(/var\(--uir-[\w-]+\)\s*\*\s*[\d.]/);
    expect(css).not.toMatch(/\d(?:vw|vh|dvh|svh|lvh|vi|vb)\b/);
    expect(css).not.toMatch(/color-mix\([^;]*\d%/);
  });
});
