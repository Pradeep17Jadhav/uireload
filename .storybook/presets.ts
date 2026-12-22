/**
 * Theme presets for the Storybook "Theme" toolbar.
 *
 * Each preset is a `createTheme` config that reproduces the look of an application being
 * migrated onto the library, so a component can be checked against the look it has to match.
 * The values are taken from those applications' own token files; nothing here ships.
 *
 * - `trading`: violet primary, teal secondary, cool grey canvas, 16px radius, pill buttons.
 * - `money`: green primary, tinted green canvas, 14px radius, pill buttons, weight 650.
 */

import { createTheme, type ThemeConfig } from "../src/theme/create-theme";

export type PresetName = "default" | "trading" | "money";

const trading: ThemeConfig = {
  colors: {
    primary: { base: "#7959f7", hover: "#6948ef", active: "#5637d4", soft: "#ede8ff" },
    secondary: { base: "#18b7a0", soft: "#dbfff9" },
    success: { base: "#1f9d68", soft: "#ddfbea" },
    warning: { base: "#f59e0b", soft: "#fff1cc" },
    danger: { base: "#ef4444", soft: "#ffe1e1" },
    info: { base: "#2563eb", soft: "#dbeafe" },
  },
  background: "#f3f5fb",
  surface: "#ffffff",
  surfaceRaised: "#fbfcff",
  surfaceSunken: "#e9edf7",
  borderColor: "rgba(16, 24, 40, 0.12)",
  borderStrong: "rgba(16, 24, 40, 0.2)",
  text: "#101828",
  textMuted: "#475467",
  focusRingColor: "rgba(121, 89, 247, 0.6)",
  radius: { sm: 10, md: 16, lg: 20, xl: 28 },
  fonts: { body: '"Geist", "Inter", system-ui, sans-serif' },
  controls: { radius: 999, fontWeight: 600, textTransform: "none" },
  dark: {
    colors: {
      primary: { base: "#7959f7", hover: "#8c71ff", active: "#a58fff" },
      secondary: "#2dd4bf",
      success: "#34d399",
      warning: "#fbbf24",
      danger: "#f87171",
      info: "#60a5fa",
    },
    background: "#07080b",
    surface: "#11131a",
    surfaceRaised: "#1c2029",
    surfaceSunken: "#0b0d13",
    borderColor: "rgba(240, 244, 255, 0.1)",
    borderStrong: "rgba(240, 244, 255, 0.18)",
    text: "#f5f7fb",
    textMuted: "#c0c7d4",
  },
};

const money: ThemeConfig = {
  colors: {
    primary: { base: "#06b26b", hover: "#04955a", active: "#04955a", soft: "#e3f7ec" },
    secondary: "#3b82f6",
    success: "#10b26a",
    warning: "#f59e0b",
    danger: "#ef4444",
    info: "#3b82f6",
  },
  background: "#eef2ee",
  surface: "#ffffff",
  surfaceRaised: "#ffffff",
  surfaceSunken: "#f4f7f4",
  borderColor: "#e2e8e3",
  borderStrong: "#cdd6d0",
  text: "#13201b",
  textMuted: "#52615b",
  radius: { sm: 10, md: 14, lg: 20, xl: 28 },
  fonts: { body: '"Inter", system-ui, sans-serif', heading: '"Manrope", "Inter", sans-serif' },
  controls: { radius: 999, fontWeight: 650, textTransform: "none" },
  dark: {
    colors: { primary: { base: "#06b26b", soft: "#0d2a1f" } },
    background: "#070c0a",
    surface: "#0f1714",
    surfaceRaised: "#0f1714",
    surfaceSunken: "#15201b",
    borderColor: "#1e2b25",
    borderStrong: "#2b3a33",
    text: "#e8efec",
    textMuted: "#9fb0a8",
  },
};

const CONFIGS: Record<Exclude<PresetName, "default">, ThemeConfig> = { trading, money };

/** The preset's stylesheet, or an empty string for the library default. */
export function presetCss(name: PresetName): string {
  return name === "default" ? "" : createTheme(CONFIGS[name]).css();
}
