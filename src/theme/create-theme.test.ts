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
    expect(css).toContain(":root:not([data-uir-scheme])");
    expect(css).toContain('[data-uir-scheme="high-contrast"] {');
    expect(theme.darkVars["--uir-primary-contrast"]).toBe("#111111");
  });

  it("scopes the stylesheet to a selector", () => {
    const theme = createTheme({ colors: { primary: "#123456" }, dark: { background: "#000" } });
    const css = theme.css(".brand");
    expect(css).toContain(".brand {");
    expect(css).toContain('.brand[data-uir-scheme="dark"], .brand [data-uir-scheme="dark"] {');
    expect(css).not.toContain("@media");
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
