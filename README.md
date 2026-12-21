# uireload

Accessible, themeable React components with no runtime dependencies.

**0.4.0** ships 43 components, 644 icon modules, typed theming, light, dark and
high-contrast schemes, RTL and per-instance i18n. Styling is plain CSS in cascade layers,
driven by `--uir-*` custom properties: no CSS-in-JS, no provider required.

The 0.4.0 design is new: an indigo and zinc palette, 8px controls and 12px surfaces, layered
shadows, short motion that respects reduced motion, and a dark scheme designed in its own
right. Every part of every component has a stable `uir-<component>__<part>` class, state is
exposed as `data-*` attributes, and components take a `classNames` map so you can restyle
one part without fighting specificity.

- [Install](#install)
- [Quick start](#quick-start)
- [Components](#components)
- [Icons](#icons)
- [Theming](#theming)
- [Styling a component](#styling-a-component)
- [Defaults, hooks and polymorphism](#defaults-hooks-and-polymorphism)
- [Guarantees](#guarantees)
- [Browser support](#browser-support)
- [Documentation](#documentation)

## Install

```bash
npm install uireload
```

`react` is a peer dependency (`>=18.2 <20`); `react-dom` is an optional peer with the same
range. Node `>=20.11` for tooling. ESM and CommonJS builds both ship, each with its own
types.

## Quick start

Import the stylesheet once, at your application root:

```ts
import "uireload/styles.css";
```

Then import components, either one at a time or from the barrel. Both tree-shake the same way.

```tsx
import { Button } from "uireload/components/button";
import { Textbox, Switch, Snackbar } from "uireload";

export function Settings() {
  return (
    <form>
      <Textbox label="Display name" defaultValue="Ada" />
      <Switch label="Email notifications" defaultChecked />
      <Button variant="solid" tone="primary" type="submit">
        Save
      </Button>
    </form>
  );
}
```

Emphasis (`variant`) and intent (`tone`) are separate axes, so every tone exists at every
emphasis:

- **Variants:** `solid`, `soft`, `outline`, `ghost`.
- **Tones:** `primary`, `secondary`, `success`, `warning`, `danger`, `info`, `neutral`.
- **Sizes:** `sm`, `md`, `lg`.

|           | `neutral` | `primary`      | `success` | `danger`              |
| --------- | --------- | -------------- | --------- | --------------------- |
| `solid`   |           | Primary action | Confirm   | Destructive primary   |
| `soft`    | Filter    | Quiet primary  | Status    | Quiet destructive     |
| `outline` |           | Secondary      |           | Destructive secondary |
| `ghost`   | Tertiary  | Quiet accent   |           | Quiet destructive     |

Every component works controlled (`value` / `checked` / `open` with an `on…Change`) or
uncontrolled (`default…`).

## Components

### Actions

| Component           | What it is                                                       |
| ------------------- | ---------------------------------------------------------------- |
| `Button`            | Every variant and tone, three sizes, icons, loading, full width. |
| `IconButton`        | A square icon-only button, with a required accessible name.      |
| `ToggleButton`      | A pressed / not-pressed button.                                  |
| `ToggleButtonGroup` | A segmented control: single or multiple selection, roving focus. |
| `Link`              | An anchor with tone, underline modes and external-link handling. |

### Forms

| Component                          | What it is                                                          |
| ---------------------------------- | ------------------------------------------------------------------- |
| `FormField`, `Label`, `HelperText` | Wires a label, helper and error text to any control.                |
| `Textbox`                          | Text input and multi-line text area, with adornments and a counter. |
| `Select`                           | A single-select listbox, with rich options and groups.              |
| `Combobox`                         | An editable listbox with filtering and async search.                |
| `Checkbox`                         | Checked, unchecked and mixed, with a label and helper text.         |
| `RadioGroup`                       | A group of radios with arrow-key navigation.                        |
| `Switch`                           | An on/off switch with `role="switch"`.                              |
| `Slider`                           | One or two thumbs, marks, steps, value labels, vertical.            |

### Dates

Native `Date` and `Intl`, no date library.

| Component     | What it is                                         |
| ------------- | -------------------------------------------------- |
| `DateField`   | A typed date input with a calendar popup.          |
| `Calendar`    | A month grid with day, month and year views.       |
| `MonthPicker` | A month-and-year field for statements and billing. |

### Overlays

| Component                                                    | What it is                                             |
| ------------------------------------------------------------ | ------------------------------------------------------ |
| `Dialog` (+ `DialogTitle`, `DialogContent`, `DialogActions`) | A modal dialog with a focus trap and scroll lock.      |
| `Drawer`                                                     | An edge panel, modal or not, on any logical edge.      |
| `Popover`                                                    | An anchored, positioned, dismissible surface.          |
| `Menu`                                                       | An action menu with keyboard navigation and typeahead. |
| `Tooltip`                                                    | A hover and focus description.                         |
| `Snackbar`                                                   | A transient message that pauses on hover and focus.    |

### Display

| Component  | What it is                                                     |
| ---------- | -------------------------------------------------------------- |
| `Text`     | Typography roles, truncation and line clamping.                |
| `Alert`    | A status message in every tone and variant, dismissible.       |
| `Avatar`   | An image, initials or icon, with a fallback.                   |
| `Chip`     | A compact label: selectable, removable or clickable.           |
| `Divider`  | A horizontal or vertical separator, with an optional label.    |
| `Skeleton` | A loading placeholder.                                         |
| `Spinner`  | An indeterminate progress indicator.                           |
| `Loader`   | A determinate or indeterminate progress bar.                   |
| `Tile`     | A raised surface for grouping content.                         |
| `Icon`     | The generic SVG wrapper, and `createIcon` for your own glyphs. |

### Data

| Component                                                                                                      | What it is                                            |
| -------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------- |
| `Table` (+ `TableHead`, `TableBody`, `TableFoot`, `TableRow`, `TableCell`, `TableContainer`, `TableSortLabel`) | A styled native table with sticky header and sorting. |
| `List` (+ `ListItem`, `ListItemButton`, …)                                                                     | Plain, interactive and selectable lists.              |

### Layout

| Component  | What it is                                        |
| ---------- | ------------------------------------------------- |
| `Grid`     | A responsive 12-column grid.                      |
| `Stack`    | A flex row or column with gap and dividers.       |
| `Box`      | A polymorphic box with spacing and surface props. |
| `Collapse` | An animated show and hide.                        |

### Navigation

| Component    | What it is                                                      |
| ------------ | --------------------------------------------------------------- |
| `Navbar`     | An application bar with links, actions and the current page.    |
| `TabBar`     | Tabs with automatic or manual activation.                       |
| `Pagination` | Page numbers with a fixed-width window and first/last controls. |
| `Stepper`    | A horizontal or vertical progress sequence.                     |
| `Accordion`  | Expandable sections, single or multiple open.                   |

Each component's README (props, parts, CSS variables, keyboard, accessibility) is in
[`src/components/<name>/README.md`](https://github.com/Pradeep17Jadhav/uireload/tree/main/src/components).

## Icons

644 modules on one 24-unit grid at one stroke weight: a `Filled` and an `Outlined` form for
every glyph with a solid body, and one bare module for line-only glyphs. Each is its own
entry point, so you only ship what you import.

```ts
import Add from "uireload/icons/Add";
import HomeOutlined from "uireload/icons/HomeOutlined";
import CandlestickChartFilled from "uireload/icons/CandlestickChartFilled";
```

```tsx
// 1em by default, so it matches the text beside it; token or length sizes.
<HomeOutlined size="lg" />

// Decorative unless named. Name an icon that is the only content of a control.
<Add title="Add item" />
```

The set covers navigation, actions, status, files and data, communication, media and devices,
finance and commerce, and trading and charts. For your own glyphs, use `Icon` or `createIcon`
with the same contract:

```tsx
import { Icon, createIcon } from "uireload";

const Candle = createIcon("Candle", <path d="M11 4h2v16h-2z" />);
```

Naming, sizing, the full list and a migration name map are in the
[icon README](https://github.com/Pradeep17Jadhav/uireload/blob/main/src/icons/README.md).
0.4.0 renamed some icons; the table is in the [changelog](./CHANGELOG.md).

## Theming

Every visual decision is a `--uir-*` custom property in the
`@layer uireload.tokens` layer. Override any of them at any scope:

```css
:root {
  --uir-primary: #7959f7;
  --uir-radius-md: 10px;
}
```

Or generate a full theme, light and dark, from one typed object. `createTheme` derives the
hover, active, soft and contrast colours for each tone and checks contrast:

```ts
import { createTheme } from "uireload";

const theme = createTheme({
  colors: { primary: "#7959f7", secondary: "#18b7a0" },
  background: "#f3f5fb",
  radius: { sm: 10, md: 16, lg: 20 },
  controls: { radius: 999, fontWeight: 600 },
  dark: { colors: { primary: "#8c71ff" }, background: "#07080b", surface: "#11131a" },
});

const css = theme.css(); // a stylesheet for the whole app …
<section style={theme.style}>…</section>; // … or variables for one subtree
```

**Schemes.** Light by default; dark follows `prefers-color-scheme` unless you pin one.
Set `data-uir-scheme` on any element to choose for that subtree:

```html
<html data-uir-scheme="dark">
  <!-- "light", "dark" or "high-contrast" -->
</html>
```

**Density.** `data-uir-density="compact"` or `"comfortable"` scales control heights and
padding for a subtree.

**Backdrop blur is opt-in.** Modal backdrops and the navbar are opaque by default, because a
backdrop filter costs GPU on every frame. Turn it on with
`--uir-backdrop-filter: blur(4px)` (Dialog, Drawer) or `--uir-navbar-backdrop-filter`.

The token reference is in
[`docs/theming.md`](https://github.com/Pradeep17Jadhav/uireload/blob/main/docs/theming.md).

## Styling a component

Three hooks, from the lightest touch to the most specific:

1. **Component variables.** Each component reads its own `--uir-<component>-*` variables,
   listed in its README:

   ```css
   .settings .uir-switch {
     --uir-switch-duration: 100ms;
   }
   ```

2. **Part classes and state attributes.** Every part has a stable class and every state a
   `data-*` attribute, so CSS can target exactly what it means:

   ```css
   .uir-select__option[data-active] {
     background: var(--uir-primary-soft);
   }
   ```

3. **`classNames`.** Add your own class to any named part:

   ```tsx
   <Slider classNames={{ root: "price", track: "price-track", thumb: "price-thumb" }} />
   ```

Library rules live in `@layer uireload.components`, so an unlayered rule of yours always
wins, whatever its specificity.

## Defaults, hooks and polymorphism

**Default props.** `UIReloadConfigProvider` sets default props per component for a subtree.
It is optional: nothing about styling depends on it.

```tsx
import { UIReloadConfigProvider } from "uireload";

<UIReloadConfigProvider defaults={{ Button: { variant: "solid" }, Tile: { padding: "lg" } }}>
  <App />
</UIReloadConfigProvider>;
```

**Hooks.** SSR-safe media queries:

```ts
import {
  useBreakpoint,
  useMediaQuery,
  usePrefersDark,
  usePrefersReducedMotion,
  up,
  BREAKPOINTS,
} from "uireload";

const breakpoint = useBreakpoint(); // "xs" | "sm" | "md" | "lg" | "xl"
const wide = useMediaQuery(up("md")); // BREAKPOINTS: xs 0, sm 600, md 900, lg 1200, xl 1536
```

**`as`.** Layout and text components (`Box`, `Stack`, `Grid`, `Text`, `Tile`, `List`, `Table`)
and `Button`, `IconButton` and `Link` take an `as` prop to render a different element or
component, such as a router link.

## Guarantees

- **Accessible.** WAI-ARIA Authoring Practices patterns, shared focus management, visible
  focus rings, 24px minimum targets, axe checks in every story.
- **RTL.** Logical CSS properties throughout, enforced by a lint rule; glyphs that point
  mirror, and Storybook has an RTL toolbar and high-contrast RTL stories.
- **i18n.** Every built-in string comes from a message catalog that can be overridden per
  instance, with per-key fallback.
- **SSR.** No DOM access during render; hydration is tested.
- **Reduced motion.** Every transition and animation turns off under
  `prefers-reduced-motion`.
- **Forced colours.** Controls keep their boundaries, checked states and focus rings in
  Windows High Contrast, through the base layer and per-component rules.

## Browser support

Current evergreen browsers: Chrome and Edge 111+, Firefox 121+, Safari 16.4+. The styles use
cascade layers, `color-mix()`, `:has()`, logical properties and the `lh` unit.

## Documentation

- [Architecture](https://github.com/Pradeep17Jadhav/uireload/blob/main/docs/architecture.md):
  every decision and the alternatives rejected
- [Theming](https://github.com/Pradeep17Jadhav/uireload/blob/main/docs/theming.md) and
  [foundations](https://github.com/Pradeep17Jadhav/uireload/blob/main/docs/foundations.md)
- [Accessibility](https://github.com/Pradeep17Jadhav/uireload/blob/main/docs/accessibility.md),
  [RTL](https://github.com/Pradeep17Jadhav/uireload/blob/main/docs/rtl.md) and
  [i18n](https://github.com/Pradeep17Jadhav/uireload/blob/main/docs/i18n.md)
- [Changelog](./CHANGELOG.md), including the migration guide from 0.3.0
- [Contributing](https://github.com/Pradeep17Jadhav/uireload/blob/main/CONTRIBUTING.md) and
  the [development guide](https://github.com/Pradeep17Jadhav/uireload/blob/main/DEVELOPMENT.md)

## License

MIT
