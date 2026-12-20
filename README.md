# uireload

Small, composable, accessible React primitives.

Version 0.4.0: 43 components, 644 icon modules, typed theming, no runtime
dependencies. It is built to replace a general-purpose component kit in a real
application: forms, dates, overlays, tables, layout and icons are all here.

The 0.4.0 design is new from the ground up: an indigo and zinc palette, 8px controls and
12px surfaces, layered shadows, short motion that respects reduced motion, and a dark
scheme designed in its own right. Every part of every component has a stable
`uir-<component>__<part>` class, state is exposed as `data-*` attributes, and components
take a `classNames` map so you can restyle one part without fighting specificity.

| Area     | Components                                                                                    |
| -------- | --------------------------------------------------------------------------------------------- |
| Actions  | Button, IconButton, ToggleButton, ToggleButtonGroup, Link                                     |
| Forms    | FormField, Label, HelperText, Textbox, Select, Combobox, Checkbox, RadioGroup, Switch, Slider |
| Dates    | DateField, Calendar, MonthPicker (native `Date` and `Intl`, no date library)                  |
| Overlays | Dialog (+ Title, Content, Actions), Drawer, Popover, Menu, Tooltip, Snackbar                  |
| Display  | Text, Alert, Avatar, Chip, Divider, Skeleton, Spinner, Loader, Tile, Icon                     |
| Data     | Table (+ Head, Body, Foot, Row, Cell, Container, SortLabel), List (+ Item, ItemButton, …)     |
| Layout   | Grid, Stack, Box, Collapse                                                                    |
| Nav      | Navbar, TabBar, Pagination, Stepper, Accordion                                                |

---

## Design goals

- **Lightweight.** No runtime dependencies, zero CSS-in-JS, measured bundle budgets.
- **Independently consumable.** `uireload/components/<name>` per component; the
  barrel is a convenience, not a requirement.
- **Consumer-controlled theming.** CSS custom properties, generated from a typed
  `createTheme` config or written by hand. No provider is required for styling.
- **CSS isolation.** `uir-`-prefixed classes inside `@layer`, so the library is safe
  to drop into any existing build setup.
- **Accessible by construction.** WAI-ARIA APG is the specification, not
  inspiration. Shared focus primitives, not per-component improvisation.
- **SSR safe.** No DOM access during render. Hydration mismatches are a test
  failure, not a production surprise.
- **RTL and i18n ready.** Logical CSS properties enforced by a lint rule;
  per-instance message catalogs with per-key fallback.
- **Predictable.** Every component follows the same conventions: controlled and
  uncontrolled state, `data-*` for visual state, consumer handlers first.

See [`docs/architecture.md`](./docs/architecture.md) for the reasoning, the
alternatives that were rejected, and the known limitations.

## Install

```bash
npm install uireload
```

`react` is a peer dependency (`>=18.2 <20`). `react-dom` is an optional peer.

## Usage

```ts
// One component, smallest possible import.
import { Button } from "uireload/components/button";

// The barrel works too and tree-shakes the same way.
import { Button, ToggleButtonGroup } from "uireload";
```

```ts
// One stylesheet, imported once at your application root.
import "uireload/styles.css";
```

```tsx
<Button variant="solid" tone="primary" size="md">
  Save
</Button>

<ToggleButtonGroup label="View" defaultValue="grid">
  <ToggleButton value="grid">Grid</ToggleButton>
  <ToggleButton value="list">List</ToggleButton>
</ToggleButtonGroup>
```

Emphasis (`variant`) and intent (`tone`) are separate axes, so every tone exists at
every emphasis level. Variants: `solid`, `soft`, `outline`, `ghost`. Tones:
`primary`, `secondary`, `success`, `warning`, `danger`, `info`, `neutral`.

|           | `neutral` | `primary`      | `success` | `danger`              |
| --------- | --------- | -------------- | --------- | --------------------- |
| `solid`   |           | Primary action | Confirm   | Destructive primary   |
| `soft`    | Filter    | Quiet primary  | Status    | Quiet destructive     |
| `outline` |           | Secondary      |           | Destructive secondary |
| `ghost`   | Tertiary  | Quiet accent   |           | Quiet destructive     |

Every component carries stable `uir-<component>__<part>` classes, documented `data-*`
state attributes, and `classNames` / `slotProps` for its parts, so a design can be matched
without fighting specificity.

### Icons

388 glyphs drawn on one 24 unit grid at one stroke weight: 644 modules, a `Filled` and an
`Outlined` form for every glyph with a solid body, one bare module for line-only glyphs. Sizing, colour and the
accessibility contract are documented in [`src/icons/README.md`](./src/icons/README.md).

```ts
import Add from "uireload/icons/Add";
import HomeFilled from "uireload/icons/HomeFilled";
import HomeOutlined from "uireload/icons/HomeOutlined";
```

```tsx
// 1em, so it matches the text beside it.
<HomeOutlined />

// A named icon, for one that is the only content of a control.
<Add size="sm" title="Add item" />
```

An icon is decorative unless you give it a `title`: with no name it is removed from the
accessibility tree entirely, which is right for an icon beside a visible label and wrong for
an icon-only button.

## Theming

Generate the custom properties from one typed object:

```ts
import { createTheme } from "uireload";

const theme = createTheme({
  colors: { primary: "#7959f7", secondary: "#18b7a0" },
  background: "#f3f5fb",
  radius: { sm: 10, md: 16, lg: 20 },
  controls: { radius: 999, fontWeight: 600 },
  dark: { colors: { primary: "#8c71ff" }, background: "#07080b", surface: "#11131a" },
});

// A stylesheet for the whole app, light and dark …
const css = theme.css();
// … or a style object for one subtree.
<section style={theme.style}>…</section>;
```

Or set any `--uir-*` property by hand at any scope. Default props for any component go
through the optional `UIReloadConfigProvider`:

```tsx
<UIReloadConfigProvider defaults={{ Button: { variant: "solid" }, Tile: { padding: "lg" } }}>
  <App />
</UIReloadConfigProvider>
```

The token list is in [`src/theme/tokens.css`](./src/theme/tokens.css), typed in
`src/theme/tokens.ts`, and explained in [`docs/theming.md`](./docs/theming.md). Storybook
has a theme toolbar with presets for two real application looks.

## Repository layout

```
src/
  index.ts             public API barrel (re-exports only)
  types.ts             shared public prop types
  foundations.ts       Variant / Tone / Size, control token names
  index.css            base + utility layers, assembled into styles.css
  theme/               token contract, control tokens, interaction colours
  i18n/                message catalog and interpolation
  internal/            private utilities: focus, state, refs, events, RTL
  icons/               one module per glyph, plus the shared icon factory
  config.tsx           UIReloadConfigProvider and default props
  hooks.ts             useMediaQuery, useBreakpoint, usePrefersDark, usePrefersReducedMotion
  components/
    <name>/            one folder per component: tsx, types, css, README, tests, stories
    _template/         authoring template, excluded from the build
tests/
  conventions.test.ts        CSS and token architecture
  package-structure.test.ts  packaging architecture
  published-package.test.ts  real Node + TypeScript resolution of the built package
  ssr.test.tsx               server rendering and hydration
.storybook/            Storybook config, with RTL and scheme toolbars
docs/                  architecture, theming, i18n, RTL, accessibility, testing, roadmap
scripts/
  build-exports.mjs        pure export-map construction (unit tested)
  sync-exports.mjs         regenerates package.json exports from src/components and src/icons
  bundle-css.mjs           assembles the published stylesheet
  check-css.mjs            build gate: namespaced classes, logical properties
  css-rules.mjs            the rules themselves (unit tested)
  report-sizes.mjs         bundle size report and budget gate
```

## Documentation

- [`docs/architecture.md`](./docs/architecture.md) — every decision, the alternatives
  rejected, and the known limitations
- [`docs/theming.md`](./docs/theming.md) — tokens, schemes, density, layers
- [`docs/i18n.md`](./docs/i18n.md) — message contract and placeholders
- [`docs/rtl.md`](./docs/rtl.md) — logical properties, direction, testing
- [`docs/accessibility.md`](./docs/accessibility.md) — focus primitives, keyboard,
  component requirements
- [`docs/testing.md`](./docs/testing.md) — what to test and what is enforced
- [`docs/roadmap.md`](./docs/roadmap.md) — what is deferred, and on what trigger
- [`docs/references.md`](./docs/references.md) — where each component's API came from
- [`CHANGELOG.md`](./CHANGELOG.md) — including the 0.4.0 icon rename table

## Development

```bash
npm install
npm run verify     # format, lint, CSS lint, typecheck, build, tests, size, packaging
npm run storybook  # stories with theme preset / RTL / scheme / density toolbars
npm test           # vitest
```

## Contributing

Read [`CONTRIBUTING.md`](./CONTRIBUTING.md) first. To add a component, copy
`src/components/_template`, then run `npm run sync:exports`.

## License

MIT
