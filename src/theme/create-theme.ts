/**
 * `createTheme`: one typed object in, CSS custom properties out.
 *
 * Tokens stay the source of truth. This function only *writes* them: it turns a config
 * object into `--uir-*` declarations and hands them back as a style object, a stylesheet
 * string, or a plain record. There is no provider and nothing reads the result at runtime,
 * so it is SSR safe by construction — call it at module scope, render the string into a
 * `<style>` tag on the server, or spread `style` onto any subtree.
 *
 * ```ts
 * const theme = createTheme({
 *   colors: { primary: "#0b6e4f", danger: { base: "#c81e1e", contrast: "#fff" } },
 *   shape: 0.5,
 *   fonts: { body: "'IBM Plex Sans', sans-serif" },
 *   components: { button: { radius: "999px" } },
 *   dark: { colors: { primary: "#3ddc97" }, background: "#0a0f0d" },
 * });
 *
 * <style>{theme.css(":root")}</style>      // whole app, light + dark blocks
 * <section style={theme.style}>…</section> // one subtree, light values only
 * ```
 */

import type { CSSProperties } from "react";
import type { Size, Tone } from "../foundations";
import { TONES } from "../foundations";

/** A length: a number is pixels, a string is used as written. */
export type ThemeLength = number | string;

/** Every role of one tone. Only `base` is required; the rest are derived when omitted. */
export interface ToneColors {
  base: string;
  hover?: string;
  active?: string;
  /** Text and icons on the solid fill. Picked from black/white by luminance when omitted. */
  contrast?: string;
  /** The tone used as text on the page. */
  text?: string;
  /** The tone used as a 3:1 boundary. */
  border?: string;
  soft?: string;
  onSoft?: string;
  wash?: string;
  washActive?: string;
  onWash?: string;
}

/** A tone as one colour (the rest is derived) or as a full role set. */
export type ToneInput = string | ToneColors;

/** Values that differ per colour scheme. */
export interface ThemeSchemeConfig {
  /** Tone colours. Unlisted tones keep the shipped palette. */
  colors?: Partial<Record<Tone, ToneInput>> | undefined;
  background?: string | undefined;
  surface?: string | undefined;
  surfaceRaised?: string | undefined;
  surfaceSunken?: string | undefined;
  backdrop?: string | undefined;
  /** Hairline borders and dividers (`--uir-border`). */
  borderColor?: string | undefined;
  borderStrong?: string | undefined;
  text?: string | undefined;
  textMuted?: string | undefined;
  textDisabled?: string | undefined;
  shadows?:
    | Partial<Record<"xs" | "sm" | "md" | "lg" | "xl" | "handle" | "thumb" | "inset", string>>
    | undefined;
  focusRingColor?: string | undefined;
  /** The colours of the series in a chart, in order. Up to eight. */
  chartColors?: readonly string[] | undefined;
  /** Raw custom properties, written last. The escape hatch for anything not modelled here. */
  vars?: Record<`--${string}`, string | number> | undefined;
}

export type RadiusScale = Partial<
  Record<"3xs" | "2xs" | "xs" | "sm" | "md" | "lg" | "xl", ThemeLength>
>;

/** Steps of the fixed length scale, named for their size in pixels at a 16px root. */
export type SpaceStep =
  | 1
  | 2
  | 3
  | 4
  | 5
  | 6
  | 7
  | 8
  | 10
  | 12
  | 14
  | 16
  | 18
  | 20
  | 22
  | 24
  | 28
  | 32
  | 36
  | 40
  | 44
  | 48
  | 56
  | 64;

type Scale<K extends string | number> = Partial<Record<K, ThemeLength>> | undefined;

export interface ThemeConfig extends ThemeSchemeConfig {
  /** Multiplies the whole radius scale: `0` square, `1` default, `2` twice as round. */
  shape?: number | undefined;
  /** The radius scale, or one length for every step. */
  radius?: ThemeLength | RadiusScale | undefined;
  border?:
    | {
        width?: ThemeLength | undefined;
        /** Small control outlines (checkbox, radio, step marker). */
        medium?: ThemeLength | undefined;
        thick?: ThemeLength | undefined;
        heavy?: ThemeLength | undefined;
        style?: string | undefined;
      }
    | undefined;
  /** Strokes of glyphs drawn in CSS: chevrons, ticks, close marks. */
  stroke?: { width?: ThemeLength | undefined; thick?: ThemeLength | undefined } | undefined;
  fonts?: { body?: string | undefined; heading?: string | undefined; mono?: string | undefined };
  typography?:
    | {
        fontSize?: ThemeLength | undefined;
        sizes?: Partial<Record<"xs" | "sm" | "md" | "lg" | "xl" | "2xl" | "3xl", ThemeLength>>;
        lineHeight?: number | string | undefined;
        weights?: Partial<Record<"regular" | "medium" | "semibold" | "bold", number>>;
        letterSpacing?: string | undefined;
        letterSpacings?: Partial<Record<"tight" | "wide" | "caps", string>> | undefined;
        headingLetterSpacing?: string | undefined;
        lineHeights?: Partial<Record<"none" | "tight" | "snug", number | string>> | undefined;
        /** Per heading level, and the overline. */
        headings?:
          | Partial<
              Record<
                1 | 2 | 3 | 4 | 5 | 6 | "overline",
                {
                  fontSize?: ThemeLength | undefined;
                  fontWeight?: number | undefined;
                  lineHeight?: number | string | undefined;
                }
              >
            >
          | undefined;
        underline?:
          | {
              thickness?: ThemeLength | undefined;
              offset?: string | undefined;
              offsetHover?: string | undefined;
            }
          | undefined;
        /** Line lengths for running text, e.g. `"65ch"`. */
        measures?: Partial<Record<"narrow" | "default" | "wide", string>> | undefined;
        /** Inline glyph sizes, in `em` so they follow the text. */
        glyphs?: Partial<Record<"xs" | "sm" | "md" | "lg" | "gap", string>> | undefined;
      }
    | undefined;
  /** The multiplier behind numeric `spacing` props. A number is pixels. */
  spacing?: ThemeLength | undefined;
  /** The named steps (`xs` to `2xl`) or any step of the fixed length scale (`{ 8: "0.5rem" }`). */
  space?: Scale<"xs" | "sm" | "md" | "lg" | "xl" | "2xl" | SpaceStep>;
  /** Panel dimensions: menus, popovers, drawers, dialogs, toasts. */
  sizes?: Scale<"2xs" | "xs" | "sm" | "md" | "lg" | "xl" | "2xl" | "3xl">;
  /** Container widths, used by `Dialog maxWidth`. */
  containers?: Scale<"xs" | "sm" | "md" | "lg" | "xl">;
  zIndex?:
    Partial<Record<"raised" | "focus" | "overlay" | "toast" | "tooltip", number>> | undefined;
  opacity?: Partial<Record<"disabled" | 50 | 60 | 80 | 85, number>> | undefined;
  controls?:
    | {
        height?: Partial<Record<Size, ThemeLength>> | undefined;
        fontSize?: Partial<Record<Size, ThemeLength>> | undefined;
        paddingInline?: Partial<Record<Size, ThemeLength>> | undefined;
        paddingBlock?: Partial<Record<Size, ThemeLength>> | undefined;
        iconSize?: Partial<Record<Size, ThemeLength>> | undefined;
        gap?: ThemeLength | undefined;
        radius?: ThemeLength | undefined;
        fontWeight?: number | undefined;
        letterSpacing?: string | undefined;
        /** `uppercase` for all-caps control labels. */
        textTransform?: string | undefined;
      }
    | undefined;
  motion?:
    | {
        duration?: number | string | undefined;
        durationFast?: number | string | undefined;
        durationSlow?: number | string | undefined;
        durationQuick?: number | string | undefined;
        durationSpin?: number | string | undefined;
        durationSpinFast?: number | string | undefined;
        durationLoop?: number | string | undefined;
        durationLoopSlow?: number | string | undefined;
        easing?: string | undefined;
        easingOut?: string | undefined;
        easingEmphasized?: string | undefined;
      }
    | undefined;
  focusRing?:
    | {
        width?: ThemeLength | undefined;
        offset?: ThemeLength | undefined;
        offsetTight?: ThemeLength | undefined;
        style?: string | undefined;
        color?: string | undefined;
      }
    | undefined;
  /** Soft rings: a field's focus halo (`sm`), a current step (`md`), a hovered thumb (`lg`). */
  halo?: Scale<"sm" | "md" | "lg">;
  /**
   * Component tokens: `{ button: { radius: 999 } }` writes `--uir-button-radius: 999px`.
   * Keys are the component's kebab-case name and the token suffix its README lists.
   */
  components?: Record<string, Record<string, ThemeLength> | undefined> | undefined;
  /** Overrides written under `[data-uir-scheme="dark"]` (and the auto-dark media query). */
  dark?: ThemeSchemeConfig | undefined;
  /** Overrides written under `[data-uir-scheme="high-contrast"]`. */
  highContrast?: ThemeSchemeConfig | undefined;
}

export type ThemeVars = Record<`--${string}`, string>;

export interface Theme {
  /** Scheme-independent and light values. */
  vars: ThemeVars;
  /** Dark-scheme values, if the config had any. */
  darkVars: ThemeVars;
  /** High-contrast values, if the config had any. */
  highContrastVars: ThemeVars;
  /** `vars` as a React style object, for scoping a theme to one subtree. */
  style: CSSProperties;
  /**
   * A stylesheet. The light block targets `selector`; the dark block targets
   * `[data-uir-scheme="dark"]` on or inside it, plus the auto-dark media query when the selector
   * is `:root`. `:host` is the root of a shadow root, and gets the same blocks as `:root`.
   */
  css: (selector?: string) => string;
}

const px = (value: ThemeLength): string => (typeof value === "number" ? `${value}px` : value);
const ms = (value: number | string): string => (typeof value === "number" ? `${value}ms` : value);

/* ---- Colour helpers ----------------------------------------------------- */

function parseRgb(value: string): [number, number, number] | null {
  const hex = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(value.trim());
  if (hex !== null) {
    const digits = hex[1] as string;
    const full =
      digits.length === 3
        ? digits
            .split("")
            .map((d) => d + d)
            .join("")
        : digits;
    return [0, 2, 4].map((i) => Number.parseInt(full.slice(i, i + 2), 16)) as [
      number,
      number,
      number,
    ];
  }
  const fn = /^rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)/i.exec(value.trim());
  if (fn !== null) return [Number(fn[1]), Number(fn[2]), Number(fn[3])];
  return null;
}

function luminance([r, g, b]: [number, number, number]): number {
  const channel = (raw: number): number => {
    const c = raw / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
}

/**
 * WCAG 2.x contrast ratio between two `#hex` / `rgb()` colours, or `null` when either is in a
 * notation this helper cannot read (a `var()`, a named colour, `oklch()`).
 */
export function contrastRatio(a: string, b: string): number | null {
  const x = parseRgb(a);
  const y = parseRgb(b);
  if (x === null || y === null) return null;
  const la = luminance(x);
  const lb = luminance(y);
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}

/** Black or white, whichever reads better on `fill`. White when the fill cannot be parsed. */
function onColor(fill: string): string {
  const rgb = parseRgb(fill);
  if (rgb === null) return "#ffffff";
  return luminance(rgb) > 0.36 ? "#111111" : "#ffffff";
}

const mix = (a: string, percent: number, b: string): string =>
  `color-mix(in oklab, ${a} ${percent}%, ${b})`;

/**
 * Derive a tone's role set from one colour.
 *
 * Fills shift toward black in light schemes and toward white in dark ones, so "more
 * emphasis" always reads as "more contrast with the page". The pale fills mix the tone into
 * `--uir-background` rather than into white, so the same rule yields a pale tint on a light
 * page and a deep tint on a dark one. Text on those fills mixes the tone into `--uir-text`.
 *
 * Derived values are a good starting point, not a guarantee: for a brand colour that must
 * meet WCAG exactly, pass the full role set.
 */
function deriveTone(input: ToneInput, dark: boolean): Required<ToneColors> {
  const given: ToneColors = typeof input === "string" ? { base: input } : input;
  const { base } = given;
  const toward = dark ? "white" : "black";
  const readable = (contrastRatio(base, dark ? "#000000" : "#ffffff") ?? 0) >= 4.5;

  return {
    base,
    hover: given.hover ?? mix(base, dark ? 82 : 86, toward),
    active: given.active ?? mix(base, dark ? 68 : 74, toward),
    contrast: given.contrast ?? onColor(base),
    text: given.text ?? (readable ? base : mix(base, 72, "var(--uir-text)")),
    border: given.border ?? base,
    soft: given.soft ?? mix(base, dark ? 18 : 10, "var(--uir-background)"),
    onSoft: given.onSoft ?? mix(base, 55, "var(--uir-text)"),
    wash: given.wash ?? mix(base, dark ? 28 : 18, "var(--uir-background)"),
    washActive: given.washActive ?? mix(base, dark ? 38 : 28, "var(--uir-background)"),
    onWash: given.onWash ?? given.onSoft ?? mix(base, 50, "var(--uir-text)"),
  };
}

const ROLE_SUFFIX: Record<keyof ToneColors, string> = {
  base: "",
  hover: "-hover",
  active: "-active",
  contrast: "-contrast",
  text: "-text",
  border: "-border",
  soft: "-soft",
  onSoft: "-on-soft",
  wash: "-wash",
  washActive: "-wash-active",
  onWash: "-on-wash",
};

const SURFACES: Record<string, string> = {
  background: "--uir-background",
  surface: "--uir-surface",
  surfaceRaised: "--uir-surface-raised",
  surfaceSunken: "--uir-surface-sunken",
  backdrop: "--uir-backdrop",
  borderColor: "--uir-border",
  borderStrong: "--uir-border-strong",
  text: "--uir-text",
  textMuted: "--uir-text-muted",
  textDisabled: "--uir-text-disabled",
};

function schemeVars(config: ThemeSchemeConfig, dark: boolean, out: ThemeVars): void {
  for (const [key, property] of Object.entries(SURFACES)) {
    const value = (config as Record<string, unknown>)[key];
    if (typeof value === "string") out[property as `--${string}`] = value;
  }

  for (const tone of TONES) {
    const input = config.colors?.[tone];
    if (input === undefined) continue;
    const roles = deriveTone(input, dark);
    for (const [role, suffix] of Object.entries(ROLE_SUFFIX)) {
      out[`--uir-${tone}${suffix}`] = roles[role as keyof ToneColors];
    }
  }

  for (const [step, value] of Object.entries(config.shadows ?? {})) {
    out[`--uir-shadow-${step}`] = value;
  }
  if (config.focusRingColor !== undefined) out["--uir-focus-ring-color"] = config.focusRingColor;
  for (const [index, value] of (config.chartColors ?? []).slice(0, 8).entries()) {
    out[`--uir-chart-${index + 1}`] = value;
  }
  for (const [name, value] of Object.entries(config.vars ?? {})) {
    out[name as `--${string}`] = String(value);
  }
}

function kebab(name: string): string {
  return name.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`);
}

/** Build a theme. Every key is optional; an empty object produces no declarations. */
export function createTheme(config: ThemeConfig = {}): Theme {
  const vars: ThemeVars = {};
  const set = (name: `--${string}`, value: string | undefined): void => {
    if (value !== undefined) vars[name] = value;
  };

  if (config.shape !== undefined) set("--uir-shape", String(config.shape));
  if (config.radius !== undefined) {
    const scale: RadiusScale =
      typeof config.radius === "object"
        ? config.radius
        : { sm: config.radius, md: config.radius, lg: config.radius, xl: config.radius };
    for (const [step, value] of Object.entries(scale)) {
      if (value !== undefined) set(`--uir-radius-${step}`, px(value));
    }
  }

  const border = config.border;
  if (border?.width !== undefined) set("--uir-border-width", px(border.width));
  if (border?.medium !== undefined) set("--uir-border-width-medium", px(border.medium));
  if (border?.thick !== undefined) set("--uir-border-width-thick", px(border.thick));
  if (border?.heavy !== undefined) set("--uir-border-width-heavy", px(border.heavy));
  set("--uir-border-style", border?.style);
  if (config.stroke?.width !== undefined) set("--uir-stroke-width", px(config.stroke.width));
  if (config.stroke?.thick !== undefined) set("--uir-stroke-width-thick", px(config.stroke.thick));

  set("--uir-font-family", config.fonts?.body);
  set("--uir-font-family-heading", config.fonts?.heading);
  set("--uir-font-family-mono", config.fonts?.mono);

  const type = config.typography;
  if (type?.fontSize !== undefined) set("--uir-font-size", px(type.fontSize));
  for (const [step, value] of Object.entries(type?.sizes ?? {})) {
    set(`--uir-font-size-${step}`, px(value));
  }
  if (type?.lineHeight !== undefined) set("--uir-line-height", String(type.lineHeight));
  for (const [weight, value] of Object.entries(type?.weights ?? {})) {
    set(`--uir-font-weight-${weight}`, String(value));
  }
  set("--uir-letter-spacing", type?.letterSpacing);
  for (const [step, value] of Object.entries(type?.letterSpacings ?? {})) {
    set(`--uir-letter-spacing-${step}`, value);
  }
  set("--uir-heading-letter-spacing", type?.headingLetterSpacing);
  for (const [step, value] of Object.entries(type?.lineHeights ?? {})) {
    set(`--uir-line-height-${step}`, String(value));
  }
  for (const [level, heading] of Object.entries(type?.headings ?? {})) {
    const prefix = level === "overline" ? "--uir-overline" : `--uir-heading-${level}`;
    if (heading?.fontSize !== undefined)
      set(`${prefix}-font-size` as `--${string}`, px(heading.fontSize));
    if (heading?.fontWeight !== undefined) {
      set(`${prefix}-font-weight` as `--${string}`, String(heading.fontWeight));
    }
    if (heading?.lineHeight !== undefined) {
      set(`${prefix}-line-height` as `--${string}`, String(heading.lineHeight));
    }
  }
  const underline = type?.underline;
  if (underline?.thickness !== undefined) set("--uir-underline-thickness", px(underline.thickness));
  set("--uir-underline-offset", underline?.offset);
  set("--uir-underline-offset-hover", underline?.offsetHover);
  for (const [step, value] of Object.entries(type?.measures ?? {})) {
    set(step === "default" ? "--uir-measure" : `--uir-measure-${step}`, value);
  }
  for (const [step, value] of Object.entries(type?.glyphs ?? {})) {
    set(step === "gap" ? "--uir-glyph-gap" : `--uir-glyph-size-${step}`, value);
  }

  if (config.spacing !== undefined) set("--uir-spacing-unit", px(config.spacing));
  for (const [step, value] of Object.entries(config.space ?? {})) {
    if (value !== undefined) set(`--uir-space-${step}`, px(value));
  }
  for (const [step, value] of Object.entries(config.sizes ?? {})) {
    if (value !== undefined) set(`--uir-size-${step}`, px(value));
  }
  for (const [step, value] of Object.entries(config.containers ?? {})) {
    if (value !== undefined) set(`--uir-container-${step}`, px(value));
  }
  for (const [layer, value] of Object.entries(config.zIndex ?? {})) {
    set(`--uir-z-index-${layer}`, String(value));
  }
  for (const [step, value] of Object.entries(config.opacity ?? {})) {
    set(step === "disabled" ? "--uir-disabled-opacity" : `--uir-opacity-${step}`, String(value));
  }
  for (const [step, value] of Object.entries(config.halo ?? {})) {
    if (value !== undefined) set(`--uir-halo-width-${step}`, px(value));
  }

  const controls = config.controls;
  for (const [size, value] of Object.entries(controls?.height ?? {})) {
    set(`--uir-control-height-${size}`, px(value));
  }
  for (const [size, value] of Object.entries(controls?.fontSize ?? {})) {
    set(`--uir-control-font-size-${size}`, px(value));
  }
  for (const [size, value] of Object.entries(controls?.paddingInline ?? {})) {
    set(`--uir-control-pad-inline-${size}`, px(value));
  }
  for (const [size, value] of Object.entries(controls?.paddingBlock ?? {})) {
    set(`--uir-control-pad-block-${size}`, px(value));
  }
  for (const [size, value] of Object.entries(controls?.iconSize ?? {})) {
    set(`--uir-icon-size-${size}`, px(value));
  }
  if (controls?.gap !== undefined) set("--uir-control-gap", px(controls.gap));
  if (controls?.radius !== undefined) set("--uir-control-radius", px(controls.radius));
  if (controls?.fontWeight !== undefined) {
    set("--uir-control-font-weight", String(controls.fontWeight));
  }
  set("--uir-control-letter-spacing", controls?.letterSpacing);
  set("--uir-control-text-transform", controls?.textTransform);

  const motion = config.motion;
  if (motion?.duration !== undefined) set("--uir-duration", ms(motion.duration));
  if (motion?.durationFast !== undefined) set("--uir-duration-fast", ms(motion.durationFast));
  if (motion?.durationSlow !== undefined) set("--uir-duration-slow", ms(motion.durationSlow));
  if (motion?.durationQuick !== undefined) set("--uir-duration-quick", ms(motion.durationQuick));
  if (motion?.durationSpin !== undefined) set("--uir-duration-spin", ms(motion.durationSpin));
  if (motion?.durationSpinFast !== undefined) {
    set("--uir-duration-spin-fast", ms(motion.durationSpinFast));
  }
  if (motion?.durationLoop !== undefined) set("--uir-duration-loop", ms(motion.durationLoop));
  if (motion?.durationLoopSlow !== undefined) {
    set("--uir-duration-loop-slow", ms(motion.durationLoopSlow));
  }
  set("--uir-easing", motion?.easing);
  set("--uir-easing-out", motion?.easingOut);
  set("--uir-easing-emphasized", motion?.easingEmphasized);

  const ring = config.focusRing;
  if (ring?.width !== undefined) set("--uir-focus-ring-width", px(ring.width));
  if (ring?.offset !== undefined) set("--uir-focus-ring-offset", px(ring.offset));
  if (ring?.offsetTight !== undefined) set("--uir-focus-ring-offset-tight", px(ring.offsetTight));
  set("--uir-focus-ring-style", ring?.style);
  set("--uir-focus-ring-color", ring?.color);

  schemeVars(config, false, vars);
  // Set for a light page. High contrast keeps its own colours, so `css()` withholds these from it.
  const lightOnly: ThemeVars = {};
  schemeVars({ ...config, vars: undefined }, false, lightOnly);

  for (const [component, tokens] of Object.entries(config.components ?? {})) {
    for (const [token, value] of Object.entries(tokens ?? {})) {
      vars[`--uir-${kebab(component)}-${kebab(token)}`] = px(value);
    }
  }

  const darkVars: ThemeVars = {};
  if (config.dark !== undefined) schemeVars(config.dark, true, darkVars);
  const highContrastVars: ThemeVars = {};
  if (config.highContrast !== undefined) schemeVars(config.highContrast, false, highContrastVars);

  const block = (selector: string, record: ThemeVars, indent = ""): string =>
    Object.keys(record).length === 0
      ? ""
      : `${indent}${selector} {\n${Object.entries(record)
          .map(([name, value]) => `${indent}  ${name}: ${value};`)
          .join("\n")}\n${indent}}\n`;

  const css = (selector = ":root"): string => {
    const host = selector === ":host";
    const root = selector === ":root" || host;
    /* Weighs as much as `:host` or `:root` alone, so what comes later still wins. */
    const rootWhen = (condition: string): string =>
      host ? `:host(:where(${condition}))` : `:root:where(${condition})`;
    const scoped = (scheme: string): string =>
      root
        ? `${host ? `${rootWhen(`[data-uir-scheme="${scheme}"]`)}, ` : ""}[data-uir-scheme="${scheme}"]`
        : `${selector}[data-uir-scheme="${scheme}"], ${selector} [data-uir-scheme="${scheme}"]`;

    const entries = Object.entries(vars);
    const shared = Object.fromEntries(entries.filter(([name]) => !(name in lightOnly)));
    const colors = Object.fromEntries(entries.filter(([name]) => name in lightOnly));

    let out = block(root ? `${selector}, [data-uir-scheme="light"]` : selector, shared);
    out += block(
      root
        ? `${rootWhen(`:not([data-uir-scheme="high-contrast"])`)}, [data-uir-scheme="light"]`
        : `${selector}:where(:not([data-uir-scheme="high-contrast"], [data-uir-scheme="high-contrast"] *))`,
      colors
    );
    out += block(scoped("dark"), darkVars);
    if (root && Object.keys(darkVars).length > 0) {
      out += `@media (prefers-color-scheme: dark) {\n${block(
        rootWhen(":not([data-uir-scheme])"),
        darkVars,
        "  "
      )}}\n`;
    }
    out += block(scoped("high-contrast"), highContrastVars);
    return out;
  };

  return { vars, darkVars, highContrastVars, style: vars, css };
}
