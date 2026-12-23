import { describe, expect, it } from "vitest";

import { stripFileHeaders, stripJsComments } from "./compact-dist.mjs";

describe("stripJsComments", () => {
  it("removes line, block and trailing comments, and the lines they were on", () => {
    const code = [
      "// src/a.ts",
      "var a = {",
      "  /** Why. */",
      "  b: 1, // trailing",
      "  /*",
      "   * Long.",
      "   */",
      "  c: 2",
      "};",
      "",
    ].join("\n");

    expect(stripJsComments(code).replace(/ +$/gm, "")).toBe("var a = {\n  b: 1,\n  c: 2\n};\n");
  });

  it("keeps the marks a bundler reads", () => {
    const code = "var a = /* @__PURE__ */ jsx(B, {});\nvar c = /* #__PURE__ */ d();\n";
    expect(stripJsComments(code)).toBe(code);
  });

  it("leaves text that looks like a comment", () => {
    const code = [
      'var a = "https://example.com"; var b = "/* no */";',
      "var c = `// ${a /* yes */} /* no */`;",
      "var d = /\\/\\*x*\\/ /.test(a);",
      "",
    ].join("\n");
    expect(stripJsComments(code)).toBe(code.replace("/* yes */", ""));
  });
});

describe("stripFileHeaders", () => {
  it("removes a header and keeps the comment on the declaration", () => {
    const code = "import a from 'a';\n\n/**\n * File.\n */\n\n/** The type. */\ntype B = 1;\n";
    expect(stripFileHeaders(code)).toBe("import a from 'a';\n\n/** The type. */\ntype B = 1;\n");
  });

  it("never removes code between two comments", () => {
    const code = "/** One. */\ntype A = 1;\n\n/** Two. */\ntype B = 2;\n";
    expect(stripFileHeaders(code)).toBe(code);
  });
});
