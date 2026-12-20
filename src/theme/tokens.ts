/**
 * Design token contract.
 *
 * UIReload ships *tokens*, not a theme. Tokens are CSS custom properties on the
 * `:root` selector with `inherit` semantics, so consumers override them at any
 * scope they choose: `:root`, a `[data-theme]` selector, a class, or inline on a
 * subtree. The library never writes these values itself, and never reads them in
 * JavaScript, so there is no provider to mount and nothing to hydrate.
 *
 * Naming contract:
 * - `--uir-*`       stable public tokens. Changing these is a breaking change.
 * - `--uir-ref-*`   internal references built on top of primitives.
 *
 * Layers are declared with `@layer` so consumer CSS can override without
 * specificity wars.
 */

import type { Tone, ToneRole } from "../foundations";

export const TOKEN_PREFIX = "--uir";

/**
 * The global token contract, documented as a type so a mismatch between the
 * documentation and `tokens.css` is caught in review.
 *
 * Tone colours are not listed one by one here: every tone supplies the same eleven roles,
 * enumerated by `TONE_ROLES` in `src/foundations.ts`, and `toneToken()` builds the names.
 */
export interface ThemeTokens {
  /* ---- Surfaces and text ----------------------------------------------- */
  background: string;
  surface: string;
  surfaceRaised: string;
  surfaceSunken: string;
  backdrop: string;
  border: string;
  borderStrong: string;
  text: string;
  textMuted: string;
  textDisabled: string;

  /* ---- Shape ----------------------------------------------------------- */
  shape: string;
  radiusNone: string;
  radiusSm: string;
  radiusMd: string;
  radiusLg: string;
  radiusXl: string;
  radiusPill: string;
  radius: string;
  radiusSmall: string;
  radiusLarge: string;

  /* ---- Border ---------------------------------------------------------- */
  borderWidth: string;
  borderStyle: string;

  /* ---- Elevation ------------------------------------------------------- */
  shadowXs: string;
  shadowSm: string;
  shadowMd: string;
  shadowLg: string;
  shadowXl: string;
  shadow: string;
  shadowLarge: string;

  /* ---- Typography ------------------------------------------------------ */
  fontFamily: string;
  fontFamilyHeading: string;
  fontFamilyMono: string;
  fontSizeXs: string;
  fontSizeSm: string;
  fontSizeMd: string;
  fontSizeLg: string;
  fontSizeXl: string;
  fontSize2xl: string;
  fontSize3xl: string;
  fontSize: string;
  lineHeight: string;
  lineHeightTight: string;
  fontWeightRegular: string;
  fontWeightMedium: string;
  fontWeightSemibold: string;
  fontWeightBold: string;
  fontWeight: string;
  letterSpacing: string;
  headingLetterSpacing: string;

  /* ---- Space ----------------------------------------------------------- */
  spacingUnit: string;
  spaceXs: string;
  spaceSm: string;
  space: string;
  spaceMd: string;
  spaceLg: string;
  spaceXl: string;
  space2xl: string;

  /* ---- Motion ---------------------------------------------------------- */
  /** Duration tokens collapse under `prefers-reduced-motion`. */
  durationFast: string;
  duration: string;
  durationSlow: string;
  easing: string;
  easingEmphasized: string;

  /* ---- Focus ----------------------------------------------------------- */
  focusRingWidth: string;
  focusRingOffset: string;
  focusRingStyle: string;
  focusRingColor: string;

  /* ---- Layers ---------------------------------------------------------- */
  zIndexOverlay: string;
  zIndexToast: string;
  zIndexTooltip: string;
}

/**
 * Root CSS custom property names, derived from {@link ThemeTokens}.
 *
 * Exported so tooling and tests can assert the contract without duplicating string literals.
 */
export const TOKENS = {
  background: "--uir-background",
  surface: "--uir-surface",
  surfaceRaised: "--uir-surface-raised",
  surfaceSunken: "--uir-surface-sunken",
  backdrop: "--uir-backdrop",
  border: "--uir-border",
  borderStrong: "--uir-border-strong",
  text: "--uir-text",
  textMuted: "--uir-text-muted",
  textDisabled: "--uir-text-disabled",
  shape: "--uir-shape",
  radiusNone: "--uir-radius-none",
  radiusSm: "--uir-radius-sm",
  radiusMd: "--uir-radius-md",
  radiusLg: "--uir-radius-lg",
  radiusXl: "--uir-radius-xl",
  radiusPill: "--uir-radius-pill",
  radius: "--uir-radius",
  radiusSmall: "--uir-radius-small",
  radiusLarge: "--uir-radius-large",
  borderWidth: "--uir-border-width",
  borderStyle: "--uir-border-style",
  shadowXs: "--uir-shadow-xs",
  shadowSm: "--uir-shadow-sm",
  shadowMd: "--uir-shadow-md",
  shadowLg: "--uir-shadow-lg",
  shadowXl: "--uir-shadow-xl",
  shadow: "--uir-shadow",
  shadowLarge: "--uir-shadow-large",
  fontFamily: "--uir-font-family",
  fontFamilyHeading: "--uir-font-family-heading",
  fontFamilyMono: "--uir-font-family-mono",
  fontSizeXs: "--uir-font-size-xs",
  fontSizeSm: "--uir-font-size-sm",
  fontSizeMd: "--uir-font-size-md",
  fontSizeLg: "--uir-font-size-lg",
  fontSizeXl: "--uir-font-size-xl",
  fontSize2xl: "--uir-font-size-2xl",
  fontSize3xl: "--uir-font-size-3xl",
  fontSize: "--uir-font-size",
  lineHeight: "--uir-line-height",
  lineHeightTight: "--uir-line-height-tight",
  fontWeightRegular: "--uir-font-weight-regular",
  fontWeightMedium: "--uir-font-weight-medium",
  fontWeightSemibold: "--uir-font-weight-semibold",
  fontWeightBold: "--uir-font-weight-bold",
  fontWeight: "--uir-font-weight",
  letterSpacing: "--uir-letter-spacing",
  headingLetterSpacing: "--uir-heading-letter-spacing",
  spacingUnit: "--uir-spacing-unit",
  spaceXs: "--uir-space-xs",
  spaceSm: "--uir-space-sm",
  space: "--uir-space",
  spaceMd: "--uir-space-md",
  spaceLg: "--uir-space-lg",
  spaceXl: "--uir-space-xl",
  space2xl: "--uir-space-2xl",
  durationFast: "--uir-duration-fast",
  duration: "--uir-duration",
  durationSlow: "--uir-duration-slow",
  easing: "--uir-easing",
  easingEmphasized: "--uir-easing-emphasized",
  focusRingWidth: "--uir-focus-ring-width",
  focusRingOffset: "--uir-focus-ring-offset",
  focusRingStyle: "--uir-focus-ring-style",
  focusRingColor: "--uir-focus-ring-color",
  zIndexOverlay: "--uir-z-index-overlay",
  zIndexToast: "--uir-z-index-toast",
  zIndexTooltip: "--uir-z-index-tooltip",
} as const satisfies Record<keyof ThemeTokens, `--${string}`>;

/** The CSS custom property for one role of one tone: `toneToken("danger", "-soft")`. */
export function toneToken(tone: Tone, role: ToneRole = ""): `--uir-${string}` {
  return `--uir-${tone}${role}`;
}

/** Named color schemes the library ships defaults for. */
export const COLOR_SCHEMES = ["light", "dark", "high-contrast"] as const;
export type ColorScheme = (typeof COLOR_SCHEMES)[number];

/**
 * Attribute the library's CSS keys off for the active color scheme.
 *
 * Consumers can also just set `--uir-*` values directly; this attribute is a
 * convenience, not a requirement.
 */
export const SCHEME_ATTRIBUTE = "data-uir-scheme";

/** Attribute used for density presets. */
export const DENSITY_ATTRIBUTE = "data-uir-density";

export const DENSITIES = ["compact", "comfortable"] as const;
export type Density = (typeof DENSITIES)[number];
