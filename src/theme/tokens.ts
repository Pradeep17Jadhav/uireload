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

  /* ---- Charts ---------------------------------------------------------- */
  chart1: string;
  chart2: string;
  chart3: string;
  chart4: string;
  chart5: string;
  chart6: string;
  chart7: string;
  chart8: string;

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
  fontSize4xl: string;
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

  /* ---- Shape (0.4.0 scales) ---- */
  radius3xs: string;
  radius2xs: string;
  radiusXs: string;

  /* ---- Border (0.4.0 scales) ---- */
  borderWidthMedium: string;
  borderWidthThick: string;
  borderWidthHeavy: string;
  strokeWidth: string;
  strokeWidthThick: string;

  /* ---- Elevation (0.4.0 scales) ---- */
  shadowNone: string;
  shadowHandle: string;
  shadowThumb: string;
  shadowInset: string;

  /* ---- Typography (0.4.0 scales) ---- */
  letterSpacingTight: string;
  letterSpacingWide: string;
  letterSpacingCaps: string;
  lineHeightNone: string;
  lineHeightSnug: string;
  heading1FontSize: string;
  heading1FontWeight: string;
  heading1LineHeight: string;
  heading2FontSize: string;
  heading2FontWeight: string;
  heading2LineHeight: string;
  heading3FontSize: string;
  heading3FontWeight: string;
  heading3LineHeight: string;
  heading4FontSize: string;
  heading4FontWeight: string;
  heading4LineHeight: string;
  heading5FontSize: string;
  heading5FontWeight: string;
  heading5LineHeight: string;
  heading6FontSize: string;
  heading6FontWeight: string;
  heading6LineHeight: string;
  overlineFontSize: string;
  overlineFontWeight: string;
  overlineLineHeight: string;
  underlineThickness: string;
  underlineOffset: string;
  underlineOffsetHover: string;
  measureNarrow: string;
  measure: string;
  measureWide: string;
  glyphSizeXs: string;
  glyphSizeSm: string;
  glyphSizeMd: string;
  glyphSizeLg: string;
  glyphGap: string;
  iconBaselineOffset: string;

  /* ---- Space (0.4.0 scales) ---- */
  space1: string;
  space2: string;
  space3: string;
  space4: string;
  space5: string;
  space6: string;
  space7: string;
  space8: string;
  space10: string;
  space12: string;
  space14: string;
  space16: string;
  space18: string;
  space20: string;
  space22: string;
  space24: string;
  space28: string;
  space32: string;
  space36: string;
  space40: string;
  space44: string;
  space48: string;
  space56: string;
  space64: string;

  /* ---- Sizes (0.4.0 scales) ---- */
  size2xs: string;
  sizeXs: string;
  sizeSm: string;
  sizeMd: string;
  sizeLg: string;
  sizeXl: string;
  size2xl: string;
  size3xl: string;
  columnMin: string;
  edgeMix: string;
  breakpointSm: string;
  breakpointMd: string;
  breakpointLg: string;
  breakpointXl: string;
  containerXs: string;
  containerSm: string;
  containerMd: string;
  containerLg: string;
  containerXl: string;
  iconSizeSm: string;
  iconSizeMd: string;
  iconSizeLg: string;

  /* ---- Touch, nothing with a mouse ---- */
  touchRow: string;
  touchPart: string;
  fieldFontSizeMin: string;

  /* ---- Motion (0.4.0 scales) ---- */
  durationQuick: string;
  durationSpinFast: string;
  durationSpin: string;
  durationLoop: string;
  durationLoopSlow: string;
  easingOut: string;

  /* ---- Focus (0.4.0 scales) ---- */
  zIndexFocus: string;
  focusRingOffsetTight: string;
  focusHaloWidth: string;
  haloWidthSm: string;
  haloWidthMd: string;
  haloWidthLg: string;

  /* ---- Layers (0.4.0 scales) ---- */
  zIndexRaised: string;

  /* ---- Opacity (0.4.0 scales) ---- */
  disabledOpacity: string;
  opacity50: string;
  opacity60: string;
  opacity80: string;
  opacity85: string;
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
  chart1: "--uir-chart-1",
  chart2: "--uir-chart-2",
  chart3: "--uir-chart-3",
  chart4: "--uir-chart-4",
  chart5: "--uir-chart-5",
  chart6: "--uir-chart-6",
  chart7: "--uir-chart-7",
  chart8: "--uir-chart-8",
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
  fontSize4xl: "--uir-font-size-4xl",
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
  radius3xs: "--uir-radius-3xs",
  radius2xs: "--uir-radius-2xs",
  radiusXs: "--uir-radius-xs",
  borderWidthMedium: "--uir-border-width-medium",
  borderWidthThick: "--uir-border-width-thick",
  borderWidthHeavy: "--uir-border-width-heavy",
  strokeWidth: "--uir-stroke-width",
  strokeWidthThick: "--uir-stroke-width-thick",
  shadowNone: "--uir-shadow-none",
  shadowHandle: "--uir-shadow-handle",
  shadowThumb: "--uir-shadow-thumb",
  shadowInset: "--uir-shadow-inset",
  letterSpacingTight: "--uir-letter-spacing-tight",
  letterSpacingWide: "--uir-letter-spacing-wide",
  letterSpacingCaps: "--uir-letter-spacing-caps",
  lineHeightNone: "--uir-line-height-none",
  lineHeightSnug: "--uir-line-height-snug",
  heading1FontSize: "--uir-heading-1-font-size",
  heading1FontWeight: "--uir-heading-1-font-weight",
  heading1LineHeight: "--uir-heading-1-line-height",
  heading2FontSize: "--uir-heading-2-font-size",
  heading2FontWeight: "--uir-heading-2-font-weight",
  heading2LineHeight: "--uir-heading-2-line-height",
  heading3FontSize: "--uir-heading-3-font-size",
  heading3FontWeight: "--uir-heading-3-font-weight",
  heading3LineHeight: "--uir-heading-3-line-height",
  heading4FontSize: "--uir-heading-4-font-size",
  heading4FontWeight: "--uir-heading-4-font-weight",
  heading4LineHeight: "--uir-heading-4-line-height",
  heading5FontSize: "--uir-heading-5-font-size",
  heading5FontWeight: "--uir-heading-5-font-weight",
  heading5LineHeight: "--uir-heading-5-line-height",
  heading6FontSize: "--uir-heading-6-font-size",
  heading6FontWeight: "--uir-heading-6-font-weight",
  heading6LineHeight: "--uir-heading-6-line-height",
  overlineFontSize: "--uir-overline-font-size",
  overlineFontWeight: "--uir-overline-font-weight",
  overlineLineHeight: "--uir-overline-line-height",
  underlineThickness: "--uir-underline-thickness",
  underlineOffset: "--uir-underline-offset",
  underlineOffsetHover: "--uir-underline-offset-hover",
  measureNarrow: "--uir-measure-narrow",
  measure: "--uir-measure",
  measureWide: "--uir-measure-wide",
  glyphSizeXs: "--uir-glyph-size-xs",
  glyphSizeSm: "--uir-glyph-size-sm",
  glyphSizeMd: "--uir-glyph-size-md",
  glyphSizeLg: "--uir-glyph-size-lg",
  glyphGap: "--uir-glyph-gap",
  iconBaselineOffset: "--uir-icon-baseline-offset",
  space1: "--uir-space-1",
  space2: "--uir-space-2",
  space3: "--uir-space-3",
  space4: "--uir-space-4",
  space5: "--uir-space-5",
  space6: "--uir-space-6",
  space7: "--uir-space-7",
  space8: "--uir-space-8",
  space10: "--uir-space-10",
  space12: "--uir-space-12",
  space14: "--uir-space-14",
  space16: "--uir-space-16",
  space18: "--uir-space-18",
  space20: "--uir-space-20",
  space22: "--uir-space-22",
  space24: "--uir-space-24",
  space28: "--uir-space-28",
  space32: "--uir-space-32",
  space36: "--uir-space-36",
  space40: "--uir-space-40",
  space44: "--uir-space-44",
  space48: "--uir-space-48",
  space56: "--uir-space-56",
  space64: "--uir-space-64",
  size2xs: "--uir-size-2xs",
  sizeXs: "--uir-size-xs",
  sizeSm: "--uir-size-sm",
  sizeMd: "--uir-size-md",
  sizeLg: "--uir-size-lg",
  sizeXl: "--uir-size-xl",
  size2xl: "--uir-size-2xl",
  size3xl: "--uir-size-3xl",
  columnMin: "--uir-column-min",
  edgeMix: "--uir-edge-mix",
  breakpointSm: "--uir-breakpoint-sm",
  breakpointMd: "--uir-breakpoint-md",
  breakpointLg: "--uir-breakpoint-lg",
  breakpointXl: "--uir-breakpoint-xl",
  containerXs: "--uir-container-xs",
  containerSm: "--uir-container-sm",
  containerMd: "--uir-container-md",
  containerLg: "--uir-container-lg",
  containerXl: "--uir-container-xl",
  iconSizeSm: "--uir-icon-size-sm",
  iconSizeMd: "--uir-icon-size-md",
  iconSizeLg: "--uir-icon-size-lg",
  touchRow: "--uir-touch-row",
  touchPart: "--uir-touch-part",
  fieldFontSizeMin: "--uir-field-font-size-min",
  durationQuick: "--uir-duration-quick",
  durationSpinFast: "--uir-duration-spin-fast",
  durationSpin: "--uir-duration-spin",
  durationLoop: "--uir-duration-loop",
  durationLoopSlow: "--uir-duration-loop-slow",
  easingOut: "--uir-easing-out",
  zIndexFocus: "--uir-z-index-focus",
  focusRingOffsetTight: "--uir-focus-ring-offset-tight",
  focusHaloWidth: "--uir-focus-halo-width",
  haloWidthSm: "--uir-halo-width-sm",
  haloWidthMd: "--uir-halo-width-md",
  haloWidthLg: "--uir-halo-width-lg",
  zIndexRaised: "--uir-z-index-raised",
  disabledOpacity: "--uir-disabled-opacity",
  opacity50: "--uir-opacity-50",
  opacity60: "--uir-opacity-60",
  opacity80: "--uir-opacity-80",
  opacity85: "--uir-opacity-85",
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
