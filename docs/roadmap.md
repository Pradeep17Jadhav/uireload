# Roadmap

This records intent and, more usefully, the conditions under which a decision should
be revisited. Everything here is deliberately conditional: a design system's
architecture should be re-examined when evidence contradicts it, not when a
quarter passes.

## Done: 0.4.0, a full replacement kit

0.4.0 has 43 components and 644 icon modules, enough to move the two applications it was
measured against (one trading dashboard, one personal-finance site) off a general-purpose
kit entirely: forms with field wiring, a combobox, dates on native `Date`, overlays with
parts, tables, lists, a responsive grid, and a typed theme. It also redrew every component
on a new design, added `classNames` for every part, and raised coverage thresholds to
85/90/85/85 (lines, functions, branches, statements).

## Done: 0.5.0, page-level pieces

0.5.0 has 44 components and 666 icon modules. It fixes system dark mode and adds what a whole page needs around the
components: a Navbar that collapses, `useColorScheme`, `uireload/baseline.css` and `Container`.

## Done: 0.7.0, the rest of the list

0.7.0 brings the library to 95 components, 67 primary and 28 secondary. It adds the other 29 of the plan in
[`new-components.md`](./new-components.md): what an app is framed with (`AppShell`, `PageHeader`, `UserMenu`), more
ways to enter and show data (`TimeField`, `DateTimeField`, `ColorPicker`, `Rating`, `Tree`, `Timeline`), actions in
groups (`ButtonGroup`, `SplitButton`, `Toolbar`), and submenus in `Menu`.

## Done: 0.8.0, the second to the fourth round of components

Twenty-five new components, and advanced tables. In the order they were made:

14 components, `Transition` and nine hooks, found by reading a third component list. The reasons are in
[`new-components.md`](./new-components.md#the-second-round). The mark of a selection now glides, and Storybook opens on an
overview of everything.

`Chat`, `ChatComposer`, `CommandPalette`, `Sparkline` and `ErrorBoundary`, and more in eight components that existed:
filters, resizing and loading more in `DataTable`, marked days and periods in `Calendar`, and others. The list is in
[`new-components.md`](./new-components.md#the-third-round).

Then the two apps that will move to this library were read. That gave 31 icons, `TrendValue`, `Meter`,
`CalendarHeatmap`, `BarList`, `RecordCard` and `PeriodNavigator`, submenus in `Navbar`, a panel of filters in `FilterBar`,
and a `DataTable` for apps that live in their tables: search, groups, rows in rows, editing, pinned columns, saved views
and thousands of rows. See [`new-components.md`](./new-components.md#the-fourth-round).

## Done: 0.7.2, a smaller package

0.7.2 cuts the download from 2.1 MB to 0.9 MB by publishing without source maps and internal comments. `npm run size`
now has a budget for the stylesheet too, so comments cannot fill it again.

## Done: 0.6.0, the everyday components

0.6.0 brings the library to 66 components. It adds the 12 that most products need and the library did not
have: `Badge`, `NumberField`, `SearchField`, `MultiCombobox`, `DateRangeField`, `FileUpload`, `Toaster`, `SideNav`,
`Breadcrumbs`, `DataTable`, `EmptyState` and `ConfirmDialog`. The 10 secondary components before them, and the docs
for AI coding agents, are in the same release.

## Now: migrate the two applications

| Step                               | Done when                                                                                                         |
| ---------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| Migrate the trading dashboard      | Its old component kit and icon packages are removed from `package.json`, using the `trading` preset as its theme. |
| Migrate the personal-finance site  | The same, with the `money` preset.                                                                                |
| Feed back what the migrations need | Every workaround written in an application becomes an issue here, then a fix or a documented gap.                 |

## Next

| Candidate                                            | Why                                                                                                                                        |
| ---------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| Virtualised `List` and `Table`                       | Only when a consumer's row count makes rendering every row measurable.                                                                     |
| Responsive `spacing` / `direction` on Grid and Stack | Per-breakpoint objects, if inline media queries in consumers keep appearing.                                                               |
| Pasting over several cells in `DataTable`            | Cells are edited one at a time. Add it when a consumer moves work from a spreadsheet.                                                      |
| Split `BASE_MESSAGES` into one per component         | Every component with a built-in string brings all of them, about 2.5 kB gzipped once per app. Splitting them touches every such component. |
| Times in `DateRangeField`                            | It picks whole days. Add it with `TimeField` when a consumer needs it.                                                                     |

## Known gaps

Found while building the secondary components and the agent docs, and not fixed yet.

| Gap                                                                                                                                                                                               | What to do                                                                                                                                                                                                  |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Select`, `Combobox`, `DateField`, `MonthPicker` and `Calendar` have two names for one callback: `onValueChange`, and `onChange` from before                                                      | Remove `onChange` in the next major release. `npx uireload codemod value-callbacks` already renames it.                                                                                                     |
| The six language packs were not reviewed by native speakers                                                                                                                                       | Have each read by someone who speaks it, and note it in `i18n.md`.                                                                                                                                          |
| Reordering has no way to drag with a finger in `TabBar` and `Tree`, where that scrolls                                                                                                            | Add an optional handle, as in `List` and `DataTable`.                                                                                                                                                       |
| Components cannot be imported straight into a Next.js server component, because the build does not mark them as client code                                                                       | Add `"use client"` to the component entry points, not to the barrel or `color-scheme-script`, whose plain functions a server calls. Until then, import them from a file that has it.                        |
| `Tooltip` with `describe="label"` names its own wrapper and not the control in it, and a button in a `Tooltip` has two tab stops                                                                  | Put the name, the description and the handlers on the child when it can take focus. It changes where `ref` and `aria-*` land, so it is a breaking change. Until then, give the button its own `aria-label`. |
| `MetricPanel`, `StatGroup`, `ActionCard`, `CallToAction`, `FeatureList` and `StepCards` always use a flat `Tile`                                                                                  | Add an optional `elevation` that is passed on to `Tile`.                                                                                                                                                    |
| `Textbox`, `Select` and the other older fields with `variant="filled"`, and the chips of `MultiCombobox`, have no edge in the high contrast scheme, where the soft fill is the colour of the page | Draw the edge there, as `TreeSelect` and `MentionField` do.                                                                                                                                                 |
| No measurement of how well an agent uses the library                                                                                                                                              | Give an agent the same few screens to build with and without `dist/docs/`, and compare.                                                                                                                     |

## Secondary components

There are 31 of them. What was built and what was turned down, with the reasons, is in
[`secondary-components.md`](./secondary-components.md). The full order, primary components included, is in
[`new-components.md`](./new-components.md).

## Deferred by design

Each of these has a trigger, not a date.

| Deferred                                                | Revisit when                                                                                                                                                                                                                                                                                                                                                                                              |
| ------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Per-component CSS                                       | Bundle data shows the stylesheet is a real cost for a consumer.                                                                                                                                                                                                                                                                                                                                           |
| i18n extraction tooling                                 | The key count makes manual extraction painful. `BASE_MESSAGES` means extraction is optional, not required.                                                                                                                                                                                                                                                                                                |
| Monorepo packages                                       | Components need independent release cadences, or publishing is slow enough to matter.                                                                                                                                                                                                                                                                                                                     |
| Automated visual regression                             | A specific class of regression is escaping review.                                                                                                                                                                                                                                                                                                                                                        |
| Automated AT testing                                    | A testing vendor or budget becomes available.                                                                                                                                                                                                                                                                                                                                                             |
| Context instead of child cloning in `ToggleButtonGroup` | The group rebuilds each child, so it needs each child's `value` prop. A child that is a _component_ or a fragment hides it, and the group collapses to one empty button. It now logs an error, but the constraint is real. Revisit when a second group component needs the same behaviour: a context plus member registration removes the constraint, and the registration cost is amortised across both. |
| Per-subtree light and dark simultaneously               | Auto dark mode is decided on `:root`, so a `light` pin below the root cannot undo it. Plain CSS cannot express this. Revisit only if a real consumer needs it, and then likely with an explicit opt-out attribute rather than `:has()`.                                                                                                                                                                   |

## Explicitly out of scope

- **A theme provider for styling.** The architecture is CSS custom properties;
  `createTheme` generates them, and `UIReloadConfigProvider` carries default props only.
- **CSS-in-JS.** See `architecture.md` for the reasoning.
- **A monorepo.** See `architecture.md` for the trigger conditions.
- **Shipping a styled `sx` prop.** It would make every component a styling API
  surface to maintain.

## Long-term API stability

- Tokens, message key namespaces, and the export map shape are the stable surface.
  Changes to any of them are breaking.
- Component internals are not. `src/internal` may change in any release.
- Adding a component is a minor release. Adding an optional prop is a minor release.
  Changing or removing a prop, renaming a token, or changing a message namespace is a
  major release.
- `src/components/README.md` holds the conventions that keep a hundred components
  consistent. When it needs changing, change it there first.
