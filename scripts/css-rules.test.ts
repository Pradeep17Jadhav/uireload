/**
 * Unit tests for the CSS rule checks.
 *
 * These run before the build does, so a mistake in the rules themselves is caught here
 * rather than as a false pass in `dist/`. The build gate is only as trustworthy as
 * this module.
 */

import { describe, expect, it } from "vitest";

import {
  ALLOW_LITERAL_MARKER,
  checkCss,
  checkLine,
  checkLiterals,
  findLiterals,
  classSelectors,
  stripBlockComments,
  stripNonCode,
  DISABLE_MARKER,
} from "./css-rules.mjs";

const messages = (source: string) =>
  checkCss(source, "probe.css").map((violation) => violation.message);

describe("stripNonCode", () => {
  it("removes @import targets, which contain dots", () => {
    // `@import "./theme/tokens.css"` would otherwise parse `.css` as a class selector.
    expect(stripNonCode('@import "./theme/tokens.css";')).toBe("");
  });

  it("removes url() bodies", () => {
    expect(stripNonCode("background: url(a.b.png);")).toBe("background: ;");
  });

  it("removes quoted strings", () => {
    expect(stripNonCode('content: ".notAClass";')).toBe('content: "";');
  });
});

describe("stripBlockComments", () => {
  it("preserves line numbers", () => {
    const source = ".uir-a {}\n/* one\n   two\n   three */\n.leaked {}\n";
    const stripped = stripBlockComments(source);

    expect(stripped.split("\n")).toHaveLength(source.split("\n").length);
    expect(stripped.split("\n")[4]).toBe(".leaked {}");
  });

  it("removes prose that spans several lines", () => {
    // Regression: per-line stripping cannot match a comment that opens on one line and
    // closes on another, so its contents were parsed as code. This is exactly the shape
    // of a component stylesheet quoting an external design system's generated CSS.
    const source = [
      "/*",
      " * A generated system does:",
      " *   :host([icon-only]) { padding: 0 }",
      " */",
      ".uir-a {}",
      ".leaked {}",
    ].join("\n");

    expect(messages(source)).toHaveLength(1);
    expect(messages(source)[0]).toMatch(/unnamespaced class selector `.leaked`/);
  });

  it("still reports the real violation on the correct line", () => {
    const source = ["/*", " * .commented { margin-left: 0 }", " */", ".leaked {}"].join("\n");
    const found = checkCss(source, "a.css");

    expect(found).toHaveLength(1);
    expect(found[0]?.line).toBe(4);
  });

  it("strips consecutive single-line comments", () => {
    expect(stripBlockComments("/* .a */ /* .b */ .uir-c {}").trim()).toBe(".uir-c {}");
  });
});

describe("classSelectors", () => {
  it("finds a class selector", () => {
    expect(classSelectors(".uir-button")).toEqual(["uir-button"]);
  });

  it("finds a class inside a compound selector", () => {
    expect(classSelectors('[data-state="open"].uir-dialog__title')).toEqual(["uir-dialog__title"]);
  });

  it("finds a class inside :not()", () => {
    expect(classSelectors(":not(.uir-visually-hidden)")).toEqual(["uir-visually-hidden"]);
  });

  it("does not treat a decimal as a class selector", () => {
    expect(classSelectors("width: 0.5rem")).toEqual([]);
  });

  it("does not treat a version number as a class selector", () => {
    expect(classSelectors("font: 1.5rem/2")).toEqual([]);
  });

  it("does not treat a number in a property name as a class", () => {
    // `.5` cannot start a class selector, and must not appear as one.
    expect(classSelectors("grid-template-columns: repeat(3, 1fr)")).toEqual([]);
  });
});

describe("checkLine: namespace", () => {
  it("accepts a prefixed class", () => {
    expect(messages(".uir-button { color: red; }")).toEqual([]);
  });

  it("rejects an unprefixed class", () => {
    expect(messages(".button { color: red; }")).toHaveLength(1);
    expect(messages(".button { color: red; }")[0]).toMatch(/unnamespaced class/);
  });

  it("reports each unprefixed class on a line once", () => {
    expect(messages(".a .b { color: red; }")).toHaveLength(2);
  });

  it("rejects a prefixed-looking but wrong namespace", () => {
    expect(messages(".uirbutton { color: red; }")).toHaveLength(1);
    expect(messages(".ui-button { color: red; }")).toHaveLength(1);
  });
});

describe("checkLine: physical properties", () => {
  it("accepts logical properties", () => {
    expect(messages(".uir-a { margin-inline-start: 4px; padding-inline-end: 2px; }")).toEqual([]);
  });

  it("rejects margin-left", () => {
    expect(messages(".uir-a { margin-left: 4px; }")[0]).toMatch(/margin-inline-start/);
  });

  it("rejects inset shorthand positions", () => {
    expect(messages(".uir-a { left: 0; }")[0]).toMatch(/inset-inline-start/);
  });

  it("rejects physical border radii", () => {
    expect(messages(".uir-a { border-top-left-radius: 2px; }")[0]).toMatch(
      /border-start-start-radius/
    );
  });

  it("does not flag the word inside a value", () => {
    // `border-left` is a property; a `content` string is not.
    expect(messages('.uir-a { content: "left"; }')).toEqual([]);
  });
});

describe("checkLine: physical values", () => {
  it("accepts start and end", () => {
    expect(messages(".uir-a { text-align: start; }")).toEqual([]);
    expect(messages(".uir-a { text-align: end; }")).toEqual([]);
  });

  it("rejects left and right for text-align", () => {
    expect(messages(".uir-a { text-align: right; }")).toHaveLength(1);
  });

  it("rejects float: left", () => {
    expect(messages(".uir-a { float: left; }")).toHaveLength(1);
  });

  it("reports text-align once, not twice", () => {
    // It is only in VALUE_CHECKS, never in PHYSICAL_PROPERTIES.
    expect(messages(".uir-a { text-align: right; }")).toHaveLength(1);
  });
});

describe("checkLine: box-shadow symmetry", () => {
  it("accepts a shadow with no x-offset", () => {
    expect(messages(".uir-a { box-shadow: 0 2px 4px rgb(0 0 0 / 20%); }")).toEqual([]);
  });

  it("accepts a symmetric horizontal shadow", () => {
    expect(
      messages(".uir-a { box-shadow: 2px 0 4px rgb(0 0 0 / 20%), -2px 0 4px rgb(0 0 0 / 20%); }")
    ).toEqual([]);
  });

  it("accepts an inset shadow with no x-offset", () => {
    expect(messages(".uir-a { box-shadow: inset 0 -1px 0 rgb(0 0 0 / 10%); }")).toEqual([]);
  });

  it("rejects a single asymmetric x-offset", () => {
    expect(messages(".uir-a { box-shadow: -2px 0 4px rgb(0 0 0 / 20%); }")).toHaveLength(1);
  });

  it("does not reject a shadow with a y-offset", () => {
    expect(messages(".uir-a { box-shadow: 0 -4px 8px rgb(0 0 0 / 20%); }")).toEqual([]);
  });
});

describe("checkLine: suppression", () => {
  it("suppresses a line carrying the marker", () => {
    expect(messages(`.leaked { margin-left: 0; } /* ${DISABLE_MARKER}: audited */`)).toEqual([]);
  });

  it("still reports the next line", () => {
    const source = `.leaked { color: red; }\n.leaked2 { color: blue; }`;
    expect(checkCss(source, "probe.css")).toHaveLength(2);
  });
});

describe("checkCss", () => {
  it("records the file and a 1-based line number", () => {
    const found = checkCss(".uir-a {}\n\n.leaked {}\n", "src/x.css");

    expect(found).toHaveLength(1);
    expect(found[0]?.file).toBe("src/x.css");
    expect(found[0]?.line).toBe(3);
  });

  it("returns nothing for clean CSS", () => {
    expect(
      checkCss("@layer uireload.components { .uir-a { margin-inline-end: 0; } }", "a.css")
    ).toEqual([]);
  });

  it("handles an empty file", () => {
    expect(checkCss("", "a.css")).toEqual([]);
  });
});

describe("checkLine: custom options", () => {
  it("accepts a different namespace", () => {
    expect(checkLine(".acme-button { color: red; }", { prefix: "acme-" })).toEqual([]);
  });

  it("still rejects the default namespace under a custom one", () => {
    expect(checkLine(".uir-button { color: red; }", { prefix: "acme-" })).toHaveLength(1);
  });
});

describe("findLiterals", () => {
  it.each([
    ["color", "#18181b", "hex colour"],
    ["color", "rgb(0 0 0 / 8%)", "colour function"],
    ["background-color", "white", "named colour"],
    ["padding", "0.5rem", "length `0.5rem`"],
    ["border", "1px solid var(--uir-border)", "length `1px`"],
    ["inset", "-4px", "length `-4px`"],
    ["letter-spacing", "0.08em", "length `0.08em`"],
    ["transition", "opacity 140ms ease", "duration `140ms`"],
    ["animation", "spin 1.4s linear infinite", "duration `1.4s`"],
    ["transition", "transform cubic-bezier(0.2, 0.8, 0.2, 1)", "easing curve"],
    ["font-weight", "600", "font-weight `600`"],
    ["font-weight", "bold", "font-weight keyword"],
    ["line-height", "1.35", "line-height `1.35`"],
    ["z-index", "2", "z-index `2`"],
    ["opacity", "0.6", "opacity `0.6`"],
  ])("reports %s: %s", (property, value, what) => {
    expect(findLiterals(property, value)).toContain(what);
  });

  it("reports a literal inside a var() fallback, because the fallback is what renders", () => {
    expect(findLiterals("transition", "transform var(--uir-switch-duration, 140ms)")).toEqual([
      "duration `140ms`",
    ]);
    expect(findLiterals("background-color", "var(--uir-handle, #ffffff)")).toEqual(["hex colour"]);
  });

  it.each([
    ["margin", "0"],
    ["inset", "0 auto"],
    ["inline-size", "100%"],
    ["block-size", "60vh"],
    ["font-size", "1em"],
    ["transform", "rotate(45deg) scale(0.95)"],
    ["grid-template-columns", "minmax(0, 1fr) auto"],
    ["inset-inline-start", "calc(50% - var(--uir-space-4) / 2)"],
    ["margin-block", "calc(var(--uir-space-4) * -1)"],
    ["opacity", "0"],
    ["opacity", "1"],
    ["z-index", "0"],
    ["z-index", "calc(var(--uir-z-index-overlay) + var(--uir-z-index-raised))"],
    ["transition", "visibility 0s linear var(--uir-duration)"],
    ["color", "CanvasText"],
    ["background-color", "transparent"],
    ["border-color", "currentcolor"],
    ["font-weight", "var(--uir-font-weight-semibold)"],
    ["line-height", "var(--uir-line-height-tight)"],
    ["flex", "1 1 0"],
    ["order", "2"],
  ])("accepts %s: %s", (property, value) => {
    expect(findLiterals(property, value)).toEqual([]);
  });

  it("does not read a selector-like name or an identifier as a length", () => {
    expect(findLiterals("grid-area", "icon")).toEqual([]);
    expect(findLiterals("animation-name", "uir-button-spin")).toEqual([]);
    expect(findLiterals("color", "var(--uir-space-2xl)")).toEqual([]);
  });
});

describe("checkLiterals", () => {
  const css = (body: string) => `@layer uireload.components {\n  .uir-a {\n${body}\n  }\n}\n`;

  it("reports each literal with its line", () => {
    const found = checkLiterals(css("    padding: 0.5rem;\n    color: #000000;"), "a.css");
    expect(found.map((v) => [v.line, v.file])).toEqual([
      [3, "a.css"],
      [4, "a.css"],
    ]);
    expect(found[0]?.message).toContain("use a `--uir-*` token");
  });

  it("reads a declaration that spans several lines", () => {
    const found = checkLiterals(
      css("    box-shadow:\n      var(--uir-shadow-sm),\n      0 0 0 1px var(--uir-border);"),
      "a.css"
    );
    expect(found).toHaveLength(1);
    expect(found[0]?.line).toBe(3);
  });

  it("allows a literal with a reason on the line above", () => {
    const source = css(`    /* ${ALLOW_LITERAL_MARKER}: optical centring */\n    padding: 0.1em;`);
    expect(checkLiterals(source, "a.css")).toEqual([]);
  });

  it("allows a literal with a reason on the same line", () => {
    const source = css(`    padding: 0.1em; /* ${ALLOW_LITERAL_MARKER}: optical centring */`);
    expect(checkLiterals(source, "a.css")).toEqual([]);
  });

  it("does not accept the marker without a reason", () => {
    const source = css(`    /* ${ALLOW_LITERAL_MARKER}: */\n    padding: 0.1em;`);
    expect(checkLiterals(source, "a.css")).toHaveLength(1);
  });

  it("does not let an allow comment reach past the next declaration", () => {
    const source = css(
      `    /* ${ALLOW_LITERAL_MARKER}: only this one */\n    padding: 0.1em;\n    margin: 0.5rem;`
    );
    expect(checkLiterals(source, "a.css").map((v) => v.line)).toEqual([5]);
  });

  it("skips media queries, which cannot read a custom property", () => {
    const source =
      "@media (max-width: 599.98px) {\n  .uir-a {\n    padding: var(--uir-space-4);\n  }\n}\n";
    expect(checkLiterals(source, "a.css")).toEqual([]);
  });

  it("ignores literals in comments and url() bodies", () => {
    const source = css(
      "    /* was 0.5rem, #fff */\n    mask: url(\"data:image/svg+xml,<svg width='16px' fill='%23fff'/>\") center;"
    );
    expect(checkLiterals(source, "a.css")).toEqual([]);
  });

  it("does not mistake a pseudo-class selector for a declaration", () => {
    const source = "@layer x {\n  .uir-a:hover {\n    color: var(--uir-text);\n  }\n}\n";
    expect(checkLiterals(source, "a.css")).toEqual([]);
  });

  it("checks custom property declarations too", () => {
    expect(checkLiterals(css("    --_gap: 0.625rem;"), "a.css")).toHaveLength(1);
  });
});
