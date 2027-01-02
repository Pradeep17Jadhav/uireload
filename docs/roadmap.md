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

### 0.8.1, a review of the new components

Every prop and part of the 25 components was tried, and what did not work was fixed. `tests/component-props.test.tsx`
keeps it that way.

### 0.8.2, more in the components that exist

No new component, but more options in about 45 of them: bookings by the night in the date components, a `shape` for
buttons, badges and chips, cards and chips in `RadioGroup`, tabs that close, and more. An option was added only when a
common screen needs it, and none of them changes a default. The examples page of the documentation puts them together.

## Done: 1.2.0, search engines

No new component. Every component, hook and icon was read as a search engine reads it, and what it could not see is now in the
HTML: links in closed menus, the steps that `Breadcrumbs` hides, names of links that are only an icon. Closed panels can be
found, and dialogs can be. What each component does is in [`seo.md`](./seo.md).

## Done: 1.1.0 and 1.1.1, a review of every component

No new component. About 25 bugs are fixed, and the looks that people miss first are there: ten for `Spinner`, and more for
`TabBar`, `Navbar`, `Pagination`, `Divider`, `Skeleton`, `Tooltip`, `TrendValue`, `BottomNav` and `Carousel`. A look was added
only where a common screen uses it. The same prop has the same name in more components, with the old name still there. What
could not be done without breaking code is in [`next-major.md`](./next-major.md). 1.1.0 was packed from an older build, so
the work is in 1.1.1.

## Done: 1.0.0, the first stable version

No new component. The API is what it stays until 2.0.0: the old `onChange` name of five components is gone, and
[the rules for what may change](#long-term-api-stability) hold from here on. Every test runs on React 18 as well as 19, which
found eleven components that lost their `ref` on 18. The trading dashboard and the personal-finance site have both moved off
their old component kit. The list is in the [changelog](../CHANGELOG.md).

## Done: 0.11.0, a review of the whole library

No new component. Every component, hook and icon was read again. Keys with Alt, Ctrl or Command are left to the browser, a
dozen components and three hooks have fixes, and charts, popovers and long lists do less work on each redraw. What the
review found is now a list of rules with tests, in section 5.6 of `AGENTS.md`. The list is in the
[changelog](../CHANGELOG.md).

## Done: 0.10.0, charts, and every component on a phone

0.10.0 brings the library to 128 components, 93 primary and 35 secondary. `LineChart`, `BarChart`, `PieChart`,
`ScatterChart`, `HeatmapChart`, `RadarChart` and `GaugeChart` are drawn as SVG, without a chart library. Why they are here,
and what stays out, is in [`new-components.md`](./new-components.md#the-charts).

Controls are larger where the main pointer is a finger, `Pagination` and `Stepper` fit themselves to a narrow screen, and
lists stay clear of the keyboard of a phone. The list is in the [changelog](../CHANGELOG.md).

## Done: 0.9.0, what the migrations asked for

No new component. It closes the gaps that the two applications worked around on 0.8.2: the tooltip on a control itself,
`onInvalidChange`, backdrops and alignment for `Menu` and `Popover`, `floatingLabel`, actions in a row of `CommandPalette`,
one colour for a field that the browser fills in, months apart in `CalendarHeatmap`, cards in `StatGroup`,
`uireload/tones.css` and `"use client"` on the component entry points. It also has 65 more icon modules, with the first
logos. The list is in the [changelog](../CHANGELOG.md).

## Done: 0.7.2, a smaller package

0.7.2 cuts the download from 2.1 MB to 0.9 MB by publishing without source maps and internal comments. `npm run size`
now has a budget for the stylesheet too, so comments cannot fill it again.

## Done: 0.6.0, the everyday components

0.6.0 brings the library to 66 components. It adds the 12 that most products need and the library did not
have: `Badge`, `NumberField`, `SearchField`, `MultiCombobox`, `DateRangeField`, `FileUpload`, `Toaster`, `SideNav`,
`Breadcrumbs`, `DataTable`, `EmptyState` and `ConfirmDialog`. The 10 secondary components before them, and the docs
for AI coding agents, are in the same release.

## Next

| Candidate                                                                                             | Why                                                                                                                                        |
| ----------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| Virtualised `List` and `Table`                                                                        | Only when a consumer's row count makes rendering every row measurable.                                                                     |
| Responsive `spacing` on Grid                                                                          | `Stack` has it. Add it to Grid when a consumer needs it.                                                                                   |
| Pasting over several cells in `DataTable`                                                             | Cells are edited one at a time. Add it when a consumer moves work from a spreadsheet.                                                      |
| Split `BASE_MESSAGES` into one per component                                                          | Every component with a built-in string brings all of them, about 2.5 kB gzipped once per app. Splitting them touches every such component. |
| Times in `DateRangeField`                                                                             | It picks whole days. Add it with `TimeField` when a consumer needs it.                                                                     |
| `status` on `Checkbox`, `Switch`, `ColorPicker` and `FileUpload`                                      | The text fields have it. `Switch` has no `invalid` either.                                                                                 |
| `floatingLabel` on `DateRangeField`, `SearchField`, `NumberField`, `MultiCombobox` and `MentionField` | A form with floating labels has to mix two kinds of label when it uses one of these.                                                       |
| `presets`, `renderDay` and `showWeekNumbers` on `DateTimeField`                                       | `DateField` has them.                                                                                                                      |
| The numbers of a chart as a table that is hidden from sight                                           | A chart has a name and no data in the HTML. It helps screen readers and search engines.                                                    |
| Captions and the rest of the pictures of `ImageViewer` in the HTML                                    | They are there once the viewer is open. Add it when a gallery has to be found by its captions.                                             |
| `fullWidth`, `readOnly` and `slotProps` on `ColorPicker`                                              | The other fields have them.                                                                                                                |

## Known gaps

Found while building the secondary components and the agent docs, and not fixed yet.

| Gap                                                                                                                      | What to do                                                                                                                                                 |
| ------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| The six language packs were not reviewed by native speakers                                                              | Have each read by someone who speaks it, and note it in `i18n.md`.                                                                                         |
| Reordering has no way to drag with a finger in `TabBar` and `Tree`, where that scrolls                                   | Add an optional handle, as in `List` and `DataTable`.                                                                                                      |
| Most AI, social and payment logos are missing from the icons: Claude, OpenAI, Gemini, WhatsApp, Discord, Visa and others | They cannot be drawn exactly by hand. They need a source with the exact shapes, such as Simple Icons. The list is in [`brand-logos.md`](./brand-logos.md). |
| No measurement of how well an agent uses the library                                                                     | Give an agent the same few screens to build with and without `dist/docs/`, and compare.                                                                    |
| Phones and tablets were tried in the device mode of Chrome only                                                          | Try the fields, the lists above the keyboard, the drawers and the messages on a real iPhone and a real Android phone.                                      |

## Secondary components

There are 35 of them. What was built and what was turned down, with the reasons, is in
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

- Components with their props, hooks, tokens, part classes, `data-*` attributes, message key namespaces and the export
  map are the stable surface. Changes to any of them are breaking.
- Component internals are not. `src/internal` may change in any release.
- Adding a component is a minor release. Adding an optional prop is a minor release.
  Changing or removing a prop, renaming a token, or changing a message namespace is a
  major release.
- `src/components/README.md` holds the conventions that keep a hundred components
  consistent. When it needs changing, change it there first.
