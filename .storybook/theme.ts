/** The documentation's look: the library's own default tokens, light and dark. */
const shared = {
  brandTitle: "UIReload",
  brandUrl: "/",
  brandTarget: "_self",
  fontBase: '"Inter", system-ui, -apple-system, "Segoe UI", sans-serif',
  fontCode: 'ui-monospace, "SF Mono", Menlo, Consolas, monospace',
  appBorderRadius: 8,
  inputBorderRadius: 6,
};

export const light = {
  ...shared,
  base: "light" as const,
  brandImage: "./brand-light.svg",
  colorPrimary: "#4f46e5",
  colorSecondary: "#4f46e5",
  appBg: "#fafafa",
  appContentBg: "#ffffff",
  appPreviewBg: "#ffffff",
  appBorderColor: "#e4e4e7",
  textColor: "#18181b",
  textInverseColor: "#ffffff",
  textMutedColor: "#5c5c66",
  barTextColor: "#5c5c66",
  barSelectedColor: "#4338ca",
  barHoverColor: "#4338ca",
  barBg: "#ffffff",
  inputBg: "#ffffff",
  inputBorder: "#8a8a94",
  inputTextColor: "#18181b",
};

export const dark = {
  ...shared,
  base: "dark" as const,
  brandImage: "./brand-dark.svg",
  colorPrimary: "#818cf8",
  colorSecondary: "#6366f1",
  appBg: "#111113",
  appContentBg: "#09090b",
  appPreviewBg: "#09090b",
  appBorderColor: "#27272a",
  textColor: "#fafafa",
  textInverseColor: "#09090b",
  textMutedColor: "#a1a1aa",
  barTextColor: "#a1a1aa",
  barSelectedColor: "#a5b4fc",
  barHoverColor: "#a5b4fc",
  barBg: "#09090b",
  inputBg: "#18181b",
  inputBorder: "#71717a",
  inputTextColor: "#fafafa",
};

/** The scheme picked on the website, which shares this origin and so its storage. */
export function savedScheme(): "light" | "dark" | "high-contrast" {
  let saved: string | null = null;
  try {
    saved = localStorage.getItem("uir-color-scheme");
  } catch {
    // Storage is blocked. Follow the system.
  }
  if (saved === "light" || saved === "dark" || saved === "high-contrast") return saved;
  return matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}
