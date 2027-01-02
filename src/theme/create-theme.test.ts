import { describe, expect, it } from "vitest";
import { contrastRatio, createTheme } from "./create-theme";
import { TONE_ROLES } from "../foundations";

describe("createTheme", () => {
  it("produces nothing for an empty config", () => {
    const theme = createTheme();
    expect(theme.vars).toEqual({});
    expect(theme.css()).toBe("");
  });

  it("derives every role of a tone from one colour", () => {
    const { vars } = createTheme({ colors: { primary: "#0b6e4f" } });
    for (const role of TONE_ROLES) {
      expect(vars[`--uir-primary${role}`], role).toBeDefined();
    }
    expect(vars["--uir-primary"]).toBe("#0b6e4f");
    expect(vars["--uir-primary-contrast"]).toBe("#ffffff");
    expect(vars["--uir-primary-hover"]).toContain("color-mix(");
  });

  it("picks a dark on-colour for a light fill", () => {
    const { vars } = createTheme({ colors: { warning: "#fde047" } });
    expect(vars["--uir-warning-contrast"]).toBe("#111111");
  });

  it("keeps explicit roles and derives only the missing ones", () => {
    const { vars } = createTheme({
      colors: { danger: { base: "#c81e1e", contrast: "#fffafa", soft: "#fff0f0" } },
    });
    expect(vars["--uir-danger-contrast"]).toBe("#fffafa");
    expect(vars["--uir-danger-soft"]).toBe("#fff0f0");
    expect(vars["--uir-danger-wash"]).toContain("color-mix(");
  });

  it("maps shape, radius, border, fonts, typography, spacing, motion and focus", () => {
    const { vars } = createTheme({
      shape: 0.5,
      radius: { md: 6, xl: "2rem" },
      border: { width: 2, style: "dashed" },
      fonts: { body: "Inter", mono: "JetBrains Mono" },
      typography: { fontSize: 14, sizes: { sm: 12 }, lineHeight: 1.4, weights: { bold: 800 } },
      spacing: 4,
      space: { lg: "1.25rem" },
      controls: { height: { md: 40 }, textTransform: "uppercase", fontWeight: 600 },
      motion: { duration: 200, easing: "linear" },
      focusRing: { width: 3, color: "hotpink" },
    });
    expect(vars).toMatchObject({
      "--uir-shape": "0.5",
      "--uir-radius-md": "6px",
      "--uir-radius-xl": "2rem",
      "--uir-border-width": "2px",
      "--uir-border-style": "dashed",
      "--uir-font-family": "Inter",
      "--uir-font-family-mono": "JetBrains Mono",
      "--uir-font-size": "14px",
      "--uir-font-size-sm": "12px",
      "--uir-line-height": "1.4",
      "--uir-font-weight-bold": "800",
      "--uir-spacing-unit": "4px",
      "--uir-space-lg": "1.25rem",
      "--uir-control-height-md": "40px",
      "--uir-control-text-transform": "uppercase",
      "--uir-control-font-weight": "600",
      "--uir-duration": "200ms",
      "--uir-easing": "linear",
      "--uir-focus-ring-width": "3px",
      "--uir-focus-ring-color": "hotpink",
    });
  });

  it("applies one radius to every step", () => {
    const { vars } = createTheme({ radius: 0 });
    expect(vars["--uir-radius-sm"]).toBe("0px");
    expect(vars["--uir-radius-xl"]).toBe("0px");
  });

  it("writes component tokens in kebab case", () => {
    const { vars } = createTheme({
      components: { button: { radius: 999, textTransform: "none" } },
    });
    expect(vars["--uir-button-radius"]).toBe("999px");
    expect(vars["--uir-button-text-transform"]).toBe("none");
  });

  it("emits light, dark, auto-dark and high-contrast blocks for :root", () => {
    const theme = createTheme({
      shape: 0.5,
      background: "#fafafa",
      colors: { primary: "#123456" },
      dark: { background: "#000000", colors: { primary: "#88aaff" } },
      highContrast: { text: "#000000" },
    });
    const css = theme.css();
    expect(css).toContain(':root, [data-uir-scheme="light"] {');
    expect(css).toContain("--uir-background: #fafafa;");
    expect(css).toContain('[data-uir-scheme="dark"] {');
    expect(css).toContain("@media (prefers-color-scheme: dark)");
    expect(css).toContain(":root:where(:not([data-uir-scheme]))");
    expect(css).toContain('[data-uir-scheme="high-contrast"] {');
    expect(theme.darkVars["--uir-primary-contrast"]).toBe("#111111");
  });

  it("keeps light colours and shadows out of high contrast, and everything else in", () => {
    const css = createTheme({
      shape: 0.5,
      colors: { primary: "#123456" },
      borderColor: "#eeeeee",
      shadows: { sm: "0 1px 2px red" },
      vars: { "--uir-custom": 3 },
    }).css();
    const [shared = "", colors = ""] = css.split("}\n");

    expect(shared).toContain(':root, [data-uir-scheme="light"] {');
    expect(shared).toContain("--uir-shape: 0.5;");
    expect(shared).toContain("--uir-custom: 3;");
    expect(colors).toContain(':root:where(:not([data-uir-scheme="high-contrast"]))');
    expect(colors).toContain("--uir-primary: #123456;");
    expect(colors).toContain("--uir-border: #eeeeee;");
    expect(colors).toContain("--uir-shadow-sm: 0 1px 2px red;");
    expect(shared).not.toContain("--uir-primary");
  });

  it("scopes the stylesheet to a selector", () => {
    const theme = createTheme({
      shape: 0.5,
      colors: { primary: "#123456" },
      dark: { background: "#000" },
    });
    const css = theme.css(".brand");
    expect(css).toContain(".brand {");
    expect(css).toContain('.brand[data-uir-scheme="dark"], .brand [data-uir-scheme="dark"] {');
    expect(css).not.toContain("@media");
  });

  it("writes the blocks of a page for the host of a shadow root", () => {
    const css = createTheme({
      shape: 0.5,
      colors: { primary: "#123456" },
      dark: { background: "#000" },
      highContrast: { text: "#000" },
    }).css(":host");

    expect(css).toContain(':host, [data-uir-scheme="light"] {');
    expect(css).toContain(
      ':host(:where(:not([data-uir-scheme="high-contrast"]))), [data-uir-scheme="light"] {'
    );
    expect(css).toContain(
      ':host(:where([data-uir-scheme="dark"])), [data-uir-scheme="dark"] {\n  --uir-background: #000;'
    );
    expect(css).toContain(
      "@media (prefers-color-scheme: dark) {\n  :host(:where(:not([data-uir-scheme]))) {"
    );
    expect(css).toContain(':host(:where([data-uir-scheme="high-contrast"])), ');
    expect(css).not.toContain(":root");
  });

  it("exposes the light values as a style object", () => {
    const theme = createTheme({ text: "#222222", vars: { "--uir-custom": 3 } });
    expect(theme.style).toEqual({ "--uir-text": "#222222", "--uir-custom": "3" });
  });
});

describe("contrastRatio", () => {
  it("computes WCAG ratios and declines unreadable notations", () => {
    expect(contrastRatio("#000000", "#ffffff")).toBeCloseTo(21, 5);
    expect(contrastRatio("#fff", "rgb(255, 255, 255)")).toBeCloseTo(1, 5);
    expect(contrastRatio("var(--x)", "#fff")).toBeNull();
  });
});

describe("createTheme: every token scale", () => {
  it("writes each scale to the token it names", () => {
    const { vars } = createTheme({
      radius: { "3xs": 1, "2xs": 2, xs: 4 },
      border: { medium: 1.5, thick: 2, heavy: 3 },
      stroke: { width: 1.5, thick: 2 },
      shadows: { handle: "0 1px 2px black", thumb: "none", inset: "none" },
      typography: {
        letterSpacings: { tight: "-0.02em", caps: "0.1em" },
        lineHeights: { none: 1, snug: 1.3 },
        headings: {
          1: { fontSize: "2.5rem", fontWeight: 800, lineHeight: 1.1 },
          overline: { fontSize: 11 },
        },
        underline: { thickness: 2, offset: "0.2em", offsetHover: "0.3em" },
        measures: { default: "60ch", wide: "80ch" },
        glyphs: { lg: "1.5em", gap: "0.3em" },
      },
      space: { 8: "0.5rem", md: 12 },
      sizes: { xs: "14rem" },
      containers: { sm: 640 },
      zIndex: { raised: 2, overlay: 2000 },
      opacity: { disabled: 0.5, 60: 0.65 },
      halo: { sm: 4 },
      controls: { paddingBlock: { md: 6 }, iconSize: { md: 20 }, gap: 6 },
      motion: { durationQuick: 120, durationSpin: "1s", durationLoop: 1500, easingOut: "ease-out" },
      focusRing: { offsetTight: 0 },
    });

    expect(vars).toMatchObject({
      "--uir-radius-3xs": "1px",
      "--uir-radius-2xs": "2px",
      "--uir-radius-xs": "4px",
      "--uir-border-width-medium": "1.5px",
      "--uir-border-width-thick": "2px",
      "--uir-border-width-heavy": "3px",
      "--uir-stroke-width": "1.5px",
      "--uir-stroke-width-thick": "2px",
      "--uir-shadow-handle": "0 1px 2px black",
      "--uir-letter-spacing-tight": "-0.02em",
      "--uir-letter-spacing-caps": "0.1em",
      "--uir-line-height-none": "1",
      "--uir-line-height-snug": "1.3",
      "--uir-heading-1-font-size": "2.5rem",
      "--uir-heading-1-font-weight": "800",
      "--uir-heading-1-line-height": "1.1",
      "--uir-overline-font-size": "11px",
      "--uir-underline-thickness": "2px",
      "--uir-underline-offset": "0.2em",
      "--uir-underline-offset-hover": "0.3em",
      "--uir-measure": "60ch",
      "--uir-measure-wide": "80ch",
      "--uir-glyph-size-lg": "1.5em",
      "--uir-glyph-gap": "0.3em",
      "--uir-space-8": "0.5rem",
      "--uir-space-md": "12px",
      "--uir-size-xs": "14rem",
      "--uir-container-sm": "640px",
      "--uir-z-index-raised": "2",
      "--uir-z-index-overlay": "2000",
      "--uir-disabled-opacity": "0.5",
      "--uir-opacity-60": "0.65",
      "--uir-halo-width-sm": "4px",
      "--uir-control-pad-block-md": "6px",
      "--uir-icon-size-md": "20px",
      "--uir-control-gap": "6px",
      "--uir-duration-quick": "120ms",
      "--uir-duration-spin": "1s",
      "--uir-duration-loop": "1500ms",
      "--uir-easing-out": "ease-out",
      "--uir-focus-ring-offset-tight": "0px",
    });
  });

  it("only writes tokens that tokens.css declares", async () => {
    const { readFileSync } = await import("node:fs");
    const declared = new Set(
      readFileSync("src/theme/tokens.css", "utf8").match(/--uir-[a-z0-9-]+(?=\s*:)/g) ?? []
    );
    const { vars } = createTheme({
      radius: { "3xs": 1 },
      border: { medium: 1, thick: 1, heavy: 1 },
      stroke: { width: 1, thick: 1 },
      typography: {
        letterSpacings: { tight: "0", wide: "0", caps: "0" },
        lineHeights: { none: 1, tight: 1, snug: 1 },
        headings: { 6: { fontSize: 1, fontWeight: 1, lineHeight: 1 }, overline: { fontSize: 1 } },
        underline: { thickness: 1, offset: "0", offsetHover: "0" },
        measures: { narrow: "1ch", default: "1ch", wide: "1ch" },
        glyphs: { xs: "1em", sm: "1em", md: "1em", lg: "1em", gap: "1em" },
      },
      space: { 1: 1, 64: 1 },
      sizes: { "2xs": 1, "3xl": 1 },
      containers: { xs: 1, xl: 1 },
      zIndex: { raised: 1, focus: 1, overlay: 1, toast: 1, tooltip: 1 },
      opacity: { disabled: 1, 50: 1, 60: 1, 80: 1, 85: 1 },
      halo: { sm: 1, md: 1, lg: 1 },
      motion: {
        durationQuick: 1,
        durationSpin: 1,
        durationSpinFast: 1,
        durationLoop: 1,
        durationLoopSlow: 1,
        easingOut: "x",
        easingEmphasized: "x",
      },
      focusRing: { offsetTight: 1 },
    });
    expect(Object.keys(vars).filter((name) => !declared.has(name))).toEqual([]);
  });
});
