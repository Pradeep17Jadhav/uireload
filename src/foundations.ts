/**
 * Shared foundations.
 *
 * Every interactive component styles from the same control tokens and the same
 * `variant` / `tone` ladder. That is what makes components consistent by
 * construction rather than by review: a new component has no decisions left to make
 * about its own size, emphasis or state colours.
 *
 * The rationale, the dimensions, and the state machine are documented in
 * `docs/foundations.md`. This module is the machine-readable half of that contract.
 */

import type { Size } from "./types";

export type { Size };

/**
 * Emphasis ladder, weakest to strongest.
 *
 * `ghost` / `outline` / `soft` / `solid` describe what the component *looks like*, which is
 * the only thing a variant controls here. Intent is the separate `tone` axis, so a
 * component never has to invent a `variant="danger"` that quietly means "both louder and
 * destructive".
 *
 * `soft` is a tonal fill: the tone's pale `--uir-<tone>-soft` background with the tone's
 * own dark text. It sits between `outline` and `solid` — clearly filled, never shouting.
 *
 * `outline` is the default rather than `ghost` because a control with no border is
 * ambiguous against an arbitrary background, and ambiguity is the wrong default for
 * something a user has to identify before clicking.
 */
export const VARIANTS = ["ghost", "outline", "soft", "solid"] as const;
export type Variant = (typeof VARIANTS)[number];

/**
 * The outline of a control. `rounded` is the corner of the theme, `pill` is round at the ends (a circle, when
 * the control is as wide as it is high), and `square` has no rounding.
 */
export const SHAPES = ["rounded", "pill", "square"] as const;
export type Shape = (typeof SHAPES)[number];

/**
 * Intent. Independent of emphasis, so every tone exists at every variant.
 *
 * | Tone        | Meaning                                         |
 * | ----------- | ----------------------------------------------- |
 * | `primary`   | The affirmative path; the brand colour.         |
 * | `secondary` | A second brand colour for a parallel path.      |
 * | `success`   | Confirms something worked.                      |
 * | `warning`   | Needs attention before going on.                |
 * | `danger`    | Destructive or irreversible.                    |
 * | `info`      | Neutral information that still wants noticing.  |
 * | `neutral`   | No intent. The default.                         |
 *
 * Every tone resolves through the same eleven `--uir-tone-*` roles (see `src/index.css`),
 * so a component never enumerates tones and cannot support six of them by accident.
 */
export const TONES = [
  "primary",
  "secondary",
  "success",
  "warning",
  "danger",
  "info",
  "neutral",
] as const;
export type Tone = (typeof TONES)[number];

/**
 * The eleven colour roles every tone supplies, as CSS custom property suffixes.
 *
 * `--uir-${tone}${role}`: `--uir-primary`, `--uir-primary-hover`, …
 */
export const TONE_ROLES = [
  "",
  "-hover",
  "-active",
  "-contrast",
  "-text",
  "-border",
  "-soft",
  "-on-soft",
  "-wash",
  "-wash-active",
  "-on-wash",
] as const;
export type ToneRole = (typeof TONE_ROLES)[number];

/**
 * Layout breakpoints, in CSS pixels: the minimum viewport width at which each tier begins.
 *
 * The same five tiers and values as the most common React layout grid, so a responsive
 * prop such as `size={{ xs: 12, md: 6 }}` ports across unchanged. `Grid`, `Stack`,
 * `useBreakpoint` and `useMediaQuery` helpers all read this one table.
 */
export const BREAKPOINTS = {
  xs: 0,
  sm: 600,
  md: 900,
  lg: 1200,
  xl: 1536,
} as const;
export type Breakpoint = keyof typeof BREAKPOINTS;
export const BREAKPOINT_KEYS = [
  "xs",
  "sm",
  "md",
  "lg",
  "xl",
] as const satisfies readonly Breakpoint[];

/**
 * A value that may differ per breakpoint: either one value for every width, or an object
 * keyed by the breakpoint at which each value starts to apply (mobile first).
 */
export type Responsive<T> = T | Partial<Record<Breakpoint, T>>;

/** `min-width` media query for a breakpoint, e.g. `(min-width: 900px)`. */
export function breakpointQuery(breakpoint: Breakpoint): string {
  return `(min-width: ${BREAKPOINTS[breakpoint]}px)`;
}

/**
 * Sizes, shared by every control.
 *
 * Three tiers, named `sm | md | lg` because `Size` was fixed before any component
 * existed.
 *
 * | Size | Height   | Min width | Font size | Use                                    |
 * | ---- | -------- | --------- | --------- | -------------------------------------- |
 * | `sm` | `1.5rem` | `2.25rem` | `0.875rem` | Dense toolbars, table row actions      |
 * | `md` | `2.25rem`| `3rem`    | `1rem`     | Default. Everything else.              |
 * | `lg` | `2.75rem`| `3.75rem` | `1.125rem` | Marketing surfaces, touch-first apps  |
 *
 * `sm` is 24px because that is the floor, not because it is comfortable: it is the
 * smallest a target may be and still satisfy WCAG 2.2 SC 2.5.8. Density is expressed as
 * less horizontal space at the same height, never as a shorter control, so no size tier
 * can produce an unreachable target.
 *
 * All three clear WCAG 2.2 SC 2.5.8 Target Size (Minimum), 24x24 CSS px.
 */
export const SIZES = ["sm", "md", "lg"] as const;

/**
 * Interactive states every control must implement.
 *
 * Documented as a list rather than as a CSS-only concept because each one has a
 * behavioural requirement as well as a visual one.
 */
export const CONTROL_STATES = [
  /** Resting appearance. */
  "rest",
  /** Pointer hover. Must not apply on touch-only devices. */
  "hover",
  /** Pointer or keyboard press. */
  "active",
  /** Keyboard focus only. `:focus-visible`, never `:focus`. */
  "focus-visible",
  /** Not actionable. Must leave the element hoverable so tooltips still work. */
  "disabled",
  /** Action in progress. Interaction is blocked. */
  "loading",
] as const;
export type ControlState = (typeof CONTROL_STATES)[number];

/**
 * Control token names.
 *
 * Exported so components, tests and consumer tooling reference the same strings
 * instead of duplicating literals. These resolve in `src/theme/tokens.css`.
 */
export const CONTROL_TOKENS = {
  /* Height and minimum width, per size. */
  heightSm: "--uir-control-height-sm",
  heightMd: "--uir-control-height-md",
  heightLg: "--uir-control-height-lg",
  minWidth: "--uir-control-min-width",

  /* Inline padding, per size. */
  padInlineSm: "--uir-control-pad-inline-sm",
  padInlineMd: "--uir-control-pad-inline-md",
  padInlineLg: "--uir-control-pad-inline-lg",

  /* Block padding, per size. Used by controls shorter than their content. */
  padBlockSm: "--uir-control-pad-block-sm",
  padBlockMd: "--uir-control-pad-block-md",
  padBlockLg: "--uir-control-pad-block-lg",

  /* Shared shape. */
  radius: "--uir-control-radius",
  borderWidth: "--uir-control-border-width",
  gap: "--uir-control-gap",

  /* Typography, per size. */
  fontSizeSm: "--uir-control-font-size-sm",
  fontSizeMd: "--uir-control-font-size-md",
  fontSizeLg: "--uir-control-font-size-lg",
  fontWeight: "--uir-control-font-weight",

  /* Icon sizing, per size. */
  iconSizeSm: "--uir-icon-size-sm",
  iconSizeMd: "--uir-icon-size-md",
  iconSizeLg: "--uir-icon-size-lg",

  /* States. */
  disabledOpacity: "--uir-disabled-opacity",
  focusRingWidth: "--uir-focus-ring-width",
  focusRingOffset: "--uir-focus-ring-offset",
  focusRingColor: "--uir-focus-ring-color",
} as const satisfies Record<string, `--${string}`>;

/** Token name for a size-specific control property. */
export function controlToken(
  group: "height" | "padInline" | "padBlock" | "fontSize" | "iconSize",
  size: Size
): string {
  const suffix = size === "sm" ? "Sm" : size === "lg" ? "Lg" : "Md";
  return CONTROL_TOKENS[`${group}${suffix}` as keyof typeof CONTROL_TOKENS];
}

/** Whether `value` is a valid emphasis variant. Used by prop parsing and tests. */
export function isVariant(value: unknown): value is Variant {
  return typeof value === "string" && (VARIANTS as readonly string[]).includes(value);
}

/** Whether `value` is a valid tone. */
export function isTone(value: unknown): value is Tone {
  return typeof value === "string" && (TONES as readonly string[]).includes(value);
}

/** Whether `value` is a valid size. */
export function isSize(value: unknown): value is Size {
  return typeof value === "string" && (SIZES as readonly string[]).includes(value);
}

/**
 * What a field has to say about its value when it is not wrong: something to look at again, something that
 * was checked and is fine, or something to know. A wrong value is `invalid`, which goes before all of them.
 */
export type FieldStatus = "warning" | "success" | "info";
