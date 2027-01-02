import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

/*
 * The same thing has the same name in every component. 1.0.0 settled the exceptions, and a new one could only be
 * taken back in the next major version.
 */

const COMPONENTS = "src/components";

const TYPES = readdirSync(COMPONENTS, { withFileTypes: true })
  .filter((entry) => entry.isDirectory() && !entry.name.startsWith("_"))
  .flatMap(({ name }) =>
    readdirSync(join(COMPONENTS, name))
      .filter((file) => file.endsWith(".types.ts"))
      .map((file) => ({
        name,
        text: readFileSync(join(COMPONENTS, name, file), "utf8").replace(/\/\*[\s\S]*?\*\//g, ""),
      }))
  );

/** The components whose types match, by folder. */
const withText = (pattern: RegExp): string[] =>
  TYPES.filter(({ text }) => pattern.test(text)).map(({ name }) => name);

describe("names that are the same everywhere", () => {
  it("reads the types of the components", () => {
    expect(TYPES.length).toBeGreaterThan(100);
  });

  it("calls a line around something `outline`", () => {
    // The icons themselves are called `HomeOutlined` and `HomeFilled`.
    expect(withText(/"outlined"/)).toEqual(["icon"]);
  });

  it("writes the names of parts with dashes", () => {
    const parts = TYPES.flatMap(({ text }) =>
      [...text.matchAll(/export type \w+Part =([^;]*);/g)].flatMap(([, union = ""]) =>
        [...union.matchAll(/"([^"]+)"/g)].map(([, part = ""]) => part)
      )
    );
    expect(parts).toContain("start-icon");
    expect(parts.filter((part) => !/^[a-z]+(-[a-z]+)*$/.test(part))).toEqual([]);
  });

  it("uses one name for a prop that does the same thing", () => {
    expect(withText(/\btitleLevel\??:/)).toEqual([]);
    expect(withText(/\bonInputValueChange\??:/)).toEqual([]);
    expect(withText(/"non-linear"/)).toEqual([]);
  });

  it("gives everything that opens and says why it closed `onOpenChange` too", () => {
    const closes = withText(/\bonClose\?: \(\(reason:/);
    expect(closes).toEqual(expect.arrayContaining(["dialog", "drawer", "popover", "snackbar"]));
    // A toast is shown with `toast()` and has no open state of its own.
    expect(
      closes.filter((name) => name !== "toaster" && !withText(/\bonOpenChange\?:/).includes(name))
    ).toEqual([]);
  });

  it("gives every field the options that a form needs in all of them", () => {
    // `PickFieldOwnProps` has the shared ones of `TreeSelect` and `CascadeSelect`.
    const has = (prop: string) => withText(new RegExp(`\\b${prop}\\?:|PickFieldOwnProps`));
    // A slider always stands on a value that is allowed.
    const sliders = ["slider", "preset-slider"];
    const fields = withText(/\bonValueChange\?:/).filter(
      (name) => has("helperText").includes(name) && !sliders.includes(name)
    );
    expect(fields.length).toBeGreaterThan(15);

    const without = (prop: string) => fields.filter((name) => !has(prop).includes(name));
    expect(without("status")).toEqual([]);
    expect(without("invalid")).toEqual([]);
    expect(without("classNames")).toEqual([]);
  });
});
