import { isValidElement } from "react";
import type { Preview } from "@storybook/react";
/**
 * The published stylesheet, assembled by `scripts/bundle-css.mjs`.
 *
 * Importing the assembled `dist/index.css` rather than the source stylesheets is
 * deliberate:
 *
 * - Stories render exactly what a consumer gets, including cascade layer order. The
 *   bundler owns ordering, and a story must show its result rather than reimplement it.
 * - No story can be under-styled. A story importing only `./button.css` left every
 *   `ToggleButtonGroup` member with the browser's default grey, because the group renders
 *   ToggleButton which renders Button. That is invisible in production — the bundled
 *   stylesheet has everything — and glaring in Storybook.
 * - `npm run storybook` runs `build:css` first, so this is never stale.
 */
import "../dist/index.css";
import { create } from "@storybook/theming";
import { applyMotion, savedMotion, type Motion } from "./motion";
import { presetCss, type PresetName } from "./presets";
import { dark, light, savedScheme } from "./theme";

/*
 * The two library stylesheets are imported here so every story gets tokens and base
 * styles. A story imports its own component stylesheet (`./widget.css`) because
 * component CSS is assembled into `uireload/styles.css` at build time rather than
 * imported from JavaScript.
 */

/*
 * Storybook preview.
 *
 * The toolbar exists to make the library's hard requirements observable:
 * direction, color scheme, and density. A component that only looks right in LTR
 * light mode at one density is not finished, and a Storybook that cannot switch
 * those hides the problem until a user reports it.
 */

type Direction = "ltr" | "rtl";
type Scheme = "light" | "dark" | "high-contrast";
type Density = "compact" | "comfortable";

interface NamedType {
  displayName?: string;
  name?: string;
  render?: { name?: string };
}

function elementName(element: { type: string | NamedType }): string {
  const { type } = element;
  if (typeof type === "string") return type;
  // The bundler may add a number to a function's own name: QRCode2.
  const own = type.render?.name || type.name || "Component";
  return type.displayName ?? own.replace(/\d+$/, "");
}

/**
 * Leaves a prop out of "Show code" when a list or object in it holds elements made while rendering. The
 * printer follows those into React's own data and never comes back, which freezes the tab.
 */
function printable(value: unknown, seen = new Set<unknown>()): boolean {
  if (typeof value !== "object" || value === null || seen.has(value)) return true;
  seen.add(value);
  if (isValidElement(value)) return (value as { _owner?: unknown })._owner == null;
  if (!Array.isArray(value) && Object.getPrototypeOf(value) !== Object.prototype) return true;
  return Object.values(value).every((item) => printable(item, seen));
}

const preview: Preview = {
  parameters: {
    docs: { theme: create(savedScheme() === "dark" ? dark : light) },
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
    a11y: {
      // "error" makes violations fail the Storybook test run instead of quietly
      // rendering a warning badge nobody reads.
      test: "error",
      config: {
        rules: [{ id: "region", enabled: false }],
      },
    },
    /*
     * The names in "Show code". Storybook takes them from the docs it generates at the start, so a
     * component added while it runs would read `<React.ForwardRef>`.
     */
    jsx: {
      displayName: elementName,
      // An element by itself is printed properly.
      filterProps: (value: unknown) =>
        value !== undefined && (isValidElement(value) || printable(value)),
    },
    options: {
      storySort: {
        // Read from this file without running it, so it has to be written out. The sections are those of
        // `groups.ts`.
        order: [
          "Getting started",
          [
            "Overview",
            "Examples",
            "Changelog",
            "Installation",
            "Usage",
            "Theming",
            "Theme variables",
            "Color schemes",
            "Customizing",
            "Accessibility",
            "Accessibility report",
            "Right-to-left",
            "Translations",
            "AI agents",
            "Browser support",
          ],
          "Components",
          [
            "Overview",
            "Actions",
            "Forms",
            "Dates",
            "Overlays",
            "Display",
            "Data and layout",
            "Navigation",
            "Other",
          ],
          "Secondary components",
          ["Blocks for apps", "Blocks for data", "Blocks for sites", "Other"],
          "Icons",
          "Examples",
        ],
      },
    },
  },

  // Examples open in the scheme chosen on the website, or else that of the system.
  initialGlobals: { scheme: savedScheme(), motion: savedMotion() },

  globalTypes: {
    motion: {
      description: "Motion: what the system asks for, or always on or off",
      toolbar: {
        icon: "lightning",
        items: [
          { value: "system", title: "Motion: as the system" },
          { value: "full", title: "Motion: on" },
          { value: "reduced", title: "Motion: reduced" },
        ],
        dynamicTitle: true,
      },
    },
    theme: {
      description: "Theme preset: the library default, or a migrated application's look",
      defaultValue: "default",
      toolbar: {
        icon: "paintbrush",
        items: [
          { value: "default", title: "UIReload default" },
          { value: "trading", title: "TradingReload look" },
          { value: "money", title: "MoneyReload look" },
        ],
        dynamicTitle: true,
      },
    },
    direction: {
      description: "Text direction",
      defaultValue: "ltr",
      toolbar: {
        icon: "globe",
        items: [
          { value: "ltr", title: "Left to right" },
          { value: "rtl", title: "Right to left" },
        ],
        dynamicTitle: true,
      },
    },
    scheme: {
      description: "Color scheme",
      toolbar: {
        icon: "circlehollow",
        items: [
          { value: "light", title: "Light" },
          { value: "dark", title: "Dark" },
          { value: "high-contrast", title: "High contrast" },
        ],
        dynamicTitle: true,
      },
    },
    density: {
      description: "Density",
      defaultValue: "comfortable",
      toolbar: {
        icon: "sliders",
        items: [
          { value: "compact", title: "Compact" },
          { value: "comfortable", title: "Comfortable" },
        ],
        dynamicTitle: true,
      },
    },
  },

  decorators: [
    /*
     * Wraps every story in the library's theming and direction contract.
     *
     * `dir` goes on a DOM node rather than being provided through React context,
     * which mirrors how the library actually resolves direction. A context-based
     * harness would let a component pass RTL tests while still being broken for
     * real RTL pages.
     *
     * The scheme goes on `<html>`, not on this wrapper, which is where an application puts it. The
     * page's canvas and scrollbar take their colours from there, and so does everything a story
     * renders in a portal outside this wrapper. See `docs/theming.md`.
     */
    (Story, context) => {
      const direction = (context.globals.direction ?? "ltr") as Direction;
      const scheme = (context.globals.scheme ?? "light") as Scheme;
      const density = (context.globals.density ?? "comfortable") as Density;
      const theme = (context.globals.theme ?? "default") as PresetName;

      applyGlobals(scheme, density);
      applyPreset(theme);
      const motion = (context.globals.motion ?? "system") as Motion;
      applyMotion(motion);

      return (
        <div
          // Drawn again for components that asked about motion from JavaScript.
          key={motion}
          dir={direction}
          style={{
            minHeight: "100%",
            padding: "2rem",
            background: "var(--uir-background)",
            color: "var(--uir-text)",
            fontFamily: "var(--uir-font-family)",
          }}
        >
          <Story />
        </div>
      );
    },
  ],
};

export default preview;

/**
 * Set the scheme and density on the document root.
 *
 * Matches how an application themes itself (`<html data-uir-scheme="dark">`), which is
 * the only place the auto-dark rule can be overridden.
 *
 * A Storybook decorator is a plain function returning an element, not a React
 * component, so this is not a write-during-render in the sense `src/internal` bans. It
 * is still applied on every decorator call so the toolbar always wins over a stale
 * value from the previous story.
 */
function applyGlobals(scheme: Scheme, density: Density): void {
  const root = document.documentElement;
  root.setAttribute("data-uir-scheme", scheme);
  root.setAttribute("data-uir-density", density);
}

/**
 * Install the chosen preset's stylesheet, replacing the previous one.
 *
 * A `<style>` element rather than inline variables on a wrapper, because the preset's dark and
 * high-contrast blocks are keyed on `data-uir-scheme` at the root, exactly as an application
 * would install `createTheme(...).css()`.
 */
function applyPreset(name: PresetName): void {
  const id = "uir-storybook-preset";
  let style = document.getElementById(id);
  if (style === null) {
    style = document.createElement("style");
    style.id = id;
    document.head.appendChild(style);
  }
  const css = presetCss(name);
  if (style.textContent !== css) style.textContent = css;
}
