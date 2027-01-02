# uireload

Clean, accessible React components for apps of any size. Light and dark themes are built in,
almost every color, size and corner can be changed, and there are no extra dependencies beyond
React.

- **Website:** [uireload.pradeepjadhav.com](https://uireload.pradeepjadhav.com/)
- **Documentation:** [uireload.pradeepjadhav.com/documentation](https://uireload.pradeepjadhav.com/documentation/)
- **Source:** [github.com/Pradeep17Jadhav/uireload](https://github.com/Pradeep17Jadhav/uireload)

## Features

- **129 components:** 94 building blocks, such as buttons, forms, dates, dialogs, tables and charts, and 35
  ready-made blocks built from them.
- **Charts without a chart library:** lines, areas, bars, pies, scatter plots, heatmaps, radars and gauges, in your
  theme's colors, with tooltips for the pointer and the arrow keys.
- **786 icons**, each in its own file, so your app only loads the ones you use.
- **Light, dark and high-contrast themes**, switched with one attribute.
- **Easy to theme:** change a few colors in CSS, or build a whole theme from one object.
- **Accessible:** full keyboard support, screen-reader labels and visible focus.
- **Ready for search engines:** HTML from the server, real links and headings, closed menus and panels that crawlers can read.
- **Phones, tablets and desktops:** every component works from 320px up, with larger controls where you use a finger.
- **Right-to-left and translations** work out of the box.
- **Plain CSS:** no CSS-in-JS and no provider needed. The styles for every component are about 86 kB compressed,
  or about 7 kB for a page with one button, when you load them per component.
- **Works with server rendering**, including Next.js, and inside a shadow root or an iframe.

## Install

```bash
npm install uireload
```

It works with React 18.2 or newer, including React 19.

Since 1.0.0 the library is stable and follows [semantic versioning](https://semver.org): a minor or patch release does not
remove or change what your code uses. The [changelog](./CHANGELOG.md) says how to update from an older version.

## Quick start

```tsx
import "uireload/styles.css";
import { Button, Switch, Textbox } from "uireload";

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

- Load the stylesheet once, at the root of your app. Where that is in Vite, Next.js, React Router, TanStack, Astro,
  Storybook and Tailwind is in the [guide for frameworks](https://github.com/Pradeep17Jadhav/uireload/blob/main/docs/frameworks.md).
- Import components from `uireload`, or one at a time from `uireload/components/<name>`.
- Every component works with or without state of your own: pass `value` and `onValueChange`, or
  just a `defaultValue`.

### Only the styles you use

`uireload/styles.css` is the simplest way, and a browser keeps it after the first visit. For a page that has to be small, such as
a landing page or a widget, load the styles of each component in its place:

```tsx
import "uireload/core.css"; // once
import "uireload/components/button/styles.css";
import "uireload/components/dialog/styles.css";
```

Each file has the styles of what the component is made of as well, and the order does not matter.

## Looks

Most components take the same three options:

- **`variant`:** `solid`, `soft`, `outline` or `ghost`.
- **`tone`:** `primary`, `secondary`, `success`, `warning`, `danger`, `info` or `neutral`.
- **`size`:** `sm`, `md` or `lg`.

Buttons, badges and chips also take a **`shape`:** `rounded`, `pill` or `square`.

```tsx
<Button variant="outline" tone="danger">Delete</Button>
<Alert variant="soft" tone="success">Saved</Alert>
<Badge shape="square" tone="info" content="New" />
```

## Components

### Actions

| Component           | What it is                                                         |
| ------------------- | ------------------------------------------------------------------ |
| `Button`            | Every variant and tone, three sizes, icons, loading, full width.   |
| `IconButton`        | A square icon-only button, with a required accessible name.        |
| `ToggleButton`      | A pressed / not-pressed button.                                    |
| `ToggleButtonGroup` | A segmented control: single or multiple selection, roving focus.   |
| `ButtonGroup`       | Related buttons joined into one shape.                             |
| `SplitButton`       | A main action with a menu of alternatives beside it.               |
| `Toolbar`           | A row of actions, where what does not fit moves into a menu.       |
| `Link`              | An anchor with tone, underline modes and external-link handling.   |
| `CopyButton`        | Copies a text and shows that it did: an icon, a button or a field. |

### Forms

| Component                          | What it is                                                           |
| ---------------------------------- | -------------------------------------------------------------------- |
| `FormField`, `Label`, `HelperText` | Wires a label, helper and error text to any control.                 |
| `Textbox`                          | Text input and multi-line text area, with adornments and a counter.  |
| `NumberField`                      | A number with step buttons, limits and any `Intl` format.            |
| `SearchField`                      | A search input with a delay, a shortcut, a clear button and loading. |
| `PasswordField`                    | A password with a button to read it, its strength and its rules.     |
| `OneTimeCodeField`                 | A box for each digit of a code that was sent, pasted or filled in.   |
| `MentionField`                     | A text where `@` or `#` opens a list.                                |
| `EditableText`                     | Text that is changed where it stands.                                |
| `Select`                           | A single-select listbox, with rich options and groups.               |
| `Combobox`                         | An editable listbox with filtering, groups and async search.         |
| `MultiCombobox`                    | Type to pick several options, shown as chips.                        |
| `TreeSelect`                       | One or several options out of a tree, with search and chips.         |
| `CascadeSelect`                    | A choice in steps: country, state, city.                             |
| `Checkbox`                         | Checked, unchecked and mixed, with a label and helper text.          |
| `CheckboxGroup`                    | Several answers to one question, as a list, cards or chips.          |
| `RadioGroup`                       | A group of radios with arrow-key navigation.                         |
| `Switch`                           | An on/off switch with `role="switch"`.                               |
| `Slider`                           | One or two thumbs, marks, steps, value labels, vertical.             |
| `Rating`                           | Stars to show or give a score, halves included.                      |
| `ColorPicker`                      | A colour from an area, from swatches or by its hex code.             |
| `FileUpload`                       | Choose, drop or paste files, check them, and follow each upload.     |

### Chat

| Component      | What it is                                                                                  |
| -------------- | ------------------------------------------------------------------------------------------- |
| `Chat`         | A conversation that stays at its newest message, with typing, loading and earlier messages. |
| `ChatComposer` | The field under it, which grows, with buttons to attach, send and stop.                     |

### Dates

Native `Date` and `Intl`, no date library.

| Component        | What it is                                                                                |
| ---------------- | ----------------------------------------------------------------------------------------- |
| `DateField`      | A typed date input with a calendar popup.                                                 |
| `DateRangeField` | A start and an end date, with named ranges.                                               |
| `TimeField`      | A typed time with a picker, on a 12 or 24-hour clock.                                     |
| `DateTimeField`  | A day and a time in one field.                                                            |
| `Calendar`       | One day, several or a period, with marked days, or a board with your own content in each. |
| `MonthPicker`    | A month-and-year field for statements and billing.                                        |

### Overlays

| Component                                                    | What it is                                                       |
| ------------------------------------------------------------ | ---------------------------------------------------------------- |
| `Dialog` (+ `DialogTitle`, `DialogContent`, `DialogActions`) | A modal dialog with a focus trap and scroll lock.                |
| `Drawer`                                                     | An edge panel, modal or not, on any logical edge.                |
| `Popover`                                                    | An anchored, positioned, dismissible surface.                    |
| `ConfirmPopover`                                             | A short question beside the button that was pressed.             |
| `Menu`                                                       | An action menu with submenus, keyboard navigation and typeahead. |
| `Tooltip`                                                    | A hover and focus description.                                   |
| `Snackbar`                                                   | A transient message that pauses on hover and focus.              |
| `Toaster`, `toast`                                           | Messages sent from anywhere in code, stacked and queued.         |
| `CommandPalette`                                             | A search for pages and actions, with Ctrl or Command and K.      |
| `Tour`                                                       | Lights up one part of the page after another and explains it.    |
| `LoadingOverlay`                                             | Covers a part or all of the page while it loads.                 |

### Display

| Component        | What it is                                                     |
| ---------------- | -------------------------------------------------------------- |
| `Text`           | Typography roles, truncation and line clamping.                |
| `Alert`          | A status message in every tone and variant, dismissible.       |
| `Avatar`         | An image, initials or icon, with a fallback.                   |
| `AvatarGroup`    | Overlapping avatars that end in "+3".                          |
| `Chip`           | A compact label: selectable, removable or clickable.           |
| `Badge`          | A count or a dot, alone or on a corner.                        |
| `Kbd`            | A key or a shortcut, drawn as the keys to press.               |
| `Divider`        | A horizontal or vertical separator, with an optional label.    |
| `Skeleton`       | A loading placeholder.                                         |
| `Spinner`        | Shows that something is busy, in ten looks.                    |
| `Loader`         | A determinate or indeterminate progress bar.                   |
| `ProgressRing`   | Progress with a known value, as a ring or a gauge.             |
| `ExpandableText` | Long text cut short, with "Show more".                         |
| `Carousel`       | Slides to swipe or step through.                               |
| `ImageViewer`    | Pictures that open large, with zoom and turning.               |
| `QRCode`         | A code to scan, in your colours and with your logo.            |
| `Countdown`      | The time left, as a clock, words, boxes or a ring.             |
| `TrendValue`     | How much a number went up or down, with a sign and a colour.   |
| `Meter`          | Where a value lies on a scale: a bar, a mark or a gauge.       |
| `Tile`           | A raised surface for grouping content.                         |
| `Icon`           | The generic SVG wrapper, and `createIcon` for your own glyphs. |

### Charts

SVG, without a chart library. They follow the theme, work with the keyboard and are read out.

```tsx
import { LineChart } from "uireload/components/line-chart";

<LineChart
  label="Visitors"
  labels={["Mon", "Tue", "Wed", "Thu", "Fri"]}
  series={[
    { label: "This week", values: [320, 410, 380, 460, 520] },
    { label: "Last week", values: [300, 340, 360, 350, 400], dashed: true },
  ]}
/>;
```

| Component         | What it is                                                          |
| ----------------- | ------------------------------------------------------------------- |
| `LineChart`       | Lines or filled areas over time, with axes, a legend and a tooltip. |
| `BarChart`        | Bars side by side, stacked or lying down, with a line over them.    |
| `PieChart`        | The parts of a whole, as a ring or a circle.                        |
| `ScatterChart`    | A point for each pair of numbers.                                   |
| `HeatmapChart`    | A grid of squares, stronger where there is more.                    |
| `RadarChart`      | Scores on several scales, as one shape.                             |
| `GaugeChart`      | A dial with zones and a needle.                                     |
| `Sparkline`       | A tiny line, area or bars, for cards and table cells.               |
| `CalendarHeatmap` | A square for each day, stronger where there was more.               |

### Data

| Component                                                                                                      | What it is                                            |
| -------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------- |
| `Table` (+ `TableHead`, `TableBody`, `TableFoot`, `TableRow`, `TableCell`, `TableContainer`, `TableSortLabel`) | A styled native table with sticky header and sorting. |
| `List` (+ `ListItem`, `ListItemButton`, …)                                                                     | Plain, interactive and selectable lists.              |
| `Tree`                                                                                                         | Nested items that open, close and can be selected.    |

### Layout

| Component                       | What it is                                                |
| ------------------------------- | --------------------------------------------------------- |
| `Grid`                          | A responsive 12-column grid.                              |
| `Stack`                         | A flex row or column with gap and dividers.               |
| `Container`                     | Centres page content and caps its width.                  |
| `Box`                           | A polymorphic box with spacing and surface props.         |
| `Collapse`                      | An animated show and hide.                                |
| `Transition`, `TransitionGroup` | Fade, grow, zoom, slide, blur or flip content in and out. |
| `Splitter`                      | Panels with handles to change their sizes.                |

### Navigation

| Component     | What it is                                                             |
| ------------- | ---------------------------------------------------------------------- |
| `Navbar`      | An application bar with links, submenus, actions and the current page. |
| `SideNav`     | A sidebar with groups, nested items and an icon-only mode.             |
| `BottomNav`   | Three to five places at the bottom of a phone screen.                  |
| `Breadcrumbs` | The path to this page, shortened to fit.                               |
| `TabBar`      | Tabs with a line or as pills, and their panels.                        |
| `Pagination`  | Page numbers with a fixed-width window and first/last controls.        |
| `Stepper`     | A horizontal or vertical progress sequence.                            |
| `Accordion`   | Expandable sections, single or multiple open.                          |

### Ready-made blocks

Larger parts for showing a kind of content, each built from the components above. Pass data, get the
layout, the headings and the list semantics.

| Component          | What it is                                                                                                            |
| ------------------ | --------------------------------------------------------------------------------------------------------------------- |
| `AppShell`         | The frame of an app: top bar, sidebar and page. The sidebar becomes a drawer on a phone.                              |
| `PageHeader`       | The title of a page with its path, status and actions.                                                                |
| `SectionHeader`    | Eyebrow, heading, description and actions at the top of a section.                                                    |
| `DataTable`        | Columns and rows in; sorting, filters, search, groups, editing, pinned columns and saved views when you ask for them. |
| `RecordCard`       | One record as a card: its name, its main figure and facts.                                                            |
| `StatGroup`        | A strip of short figures, each with a label, its change and a small chart.                                            |
| `BarList`          | Names with an amount, and a bar behind each to compare them.                                                          |
| `MetricPanel`      | One headline figure, its change, and the figures behind it.                                                           |
| `FeatureList`      | A grid of points: icon, title and description.                                                                        |
| `StepCards`        | How something works, in numbered cards.                                                                               |
| `ActionCard`       | A card that leads somewhere or does one thing, clickable all over.                                                    |
| `CheckList`        | Ticked lines that say what is included.                                                                               |
| `FilterBar`        | A search field, category pills and a panel of filters above a list.                                                   |
| `PeriodNavigator`  | One day, week, month, quarter or year after the other.                                                                |
| `CallToAction`     | The band that asks for the next step.                                                                                 |
| `EmptyState`       | What to show where there is nothing yet.                                                                              |
| `ErrorBoundary`    | A message and "Try again" where one part of a page crashed.                                                           |
| `ConfirmDialog`    | A question before a step that matters.                                                                                |
| `PageFooter`       | Brand, columns of links and a last row.                                                                               |
| `KeyValueList`     | Lines of label and value, with a total.                                                                               |
| `BreakdownBar`     | Parts of a whole as one bar with a legend.                                                                            |
| `Timeline`         | Events in order, each with a marker and a time.                                                                       |
| `NotificationList` | Notifications with unread state, time and actions.                                                                    |
| `Wizard`           | A task in steps, with a check before the next one.                                                                    |
| `SettingRow`       | A label and a description with a control at the end.                                                                  |
| `PresetSlider`     | A slider, its number field and preset values in one.                                                                  |
| `ThemeSwitch`      | Light, dark and system in one control.                                                                                |
| `UserMenu`         | The account behind a picture: links and "Sign out".                                                                   |
| `Callout`          | A tip or a warning inside an article.                                                                                 |
| `TableOfContents`  | Links to the headings of a page, with the current one marked.                                                         |
| `PricingCard`      | One plan: price, what it has and its button.                                                                          |
| `MediaFeature`     | Features with a picture beside the text.                                                                              |

## Icons

```tsx
import Add from "uireload/icons/Add";
import HomeOutlined from "uireload/icons/HomeOutlined";

<HomeOutlined size="lg" />
<Add title="Add item" />
```

- Icons match the size of the text beside them unless you set `size`.
- Give an icon a `title` when it is the only thing inside a button.
- Most icons come in a `Filled` and an `Outlined` style.

The full list is in the [icon guide](https://github.com/Pradeep17Jadhav/uireload/blob/main/src/icons/README.md).

## Themes and colors

Switch the theme for the whole page or any part of it:

```html
<html data-uir-scheme="dark">
  <!-- "light", "dark" or "high-contrast" -->
</html>
```

Without it, the theme follows the user's system setting.

Change any color or size with CSS:

```css
:root {
  --uir-primary: #7959f7;
  --uir-radius-md: 10px;
}
```

Or build a full light and dark theme from a few choices:

```ts
import { createTheme } from "uireload";

const theme = createTheme({
  colors: { primary: "#7959f7" },
  dark: { colors: { primary: "#8c71ff" } },
});

const css = theme.css(); // add this stylesheet to your app
```

For a theme switch that remembers the user's choice, use the `useColorScheme` hook, and
`colorSchemeScript()` to avoid a flash on load. If your app has no page styles of its own, import
`uireload/baseline.css` to give the page the theme's background, text color and font. Both are in the
[theming guide](https://github.com/Pradeep17Jadhav/uireload/blob/main/docs/theming.md).

For a tighter or roomier layout, set `data-uir-density="compact"` or `"comfortable"`.

## Typed props

Pass plain strings, such as `tone="danger"`. TypeScript rejects a wrong value, so constants or enums are not needed.

```tsx
import { TONES, type ButtonProps, type Tone } from "uireload";

// A type for your own code: a wrong tone does not compile.
const STATUS_TONE = { paid: "success", overdue: "danger" } satisfies Record<string, Tone>;

// The type of one prop.
type ButtonTone = ButtonProps["tone"];

// The list, for a loop or a picker.
TONES.map((tone) => <option key={tone}>{tone}</option>);
```

`Tone`, `Variant`, `Size` and `Shape` are the types; `TONES`, `VARIANTS`, `SIZES` and `SHAPES` are the lists.

## Documentation

- [Theming](https://github.com/Pradeep17Jadhav/uireload/blob/main/docs/theming.md): every color, size and setting you can change.
- [Customizing components](https://github.com/Pradeep17Jadhav/uireload/blob/main/docs/customizing.md): styling one part, default props, hooks.
- [Frameworks](https://github.com/Pradeep17Jadhav/uireload/blob/main/docs/frameworks.md): Vite, Next.js, React Router, TanStack, Astro, Storybook and Tailwind.
- [Shadow DOM and iframes](https://github.com/Pradeep17Jadhav/uireload/blob/main/docs/shadow-dom.md): for widgets, browser extensions and previews.
- [Component guides](https://github.com/Pradeep17Jadhav/uireload/blob/main/src/components): props, keyboard and styling for each component.
- [Accessibility](https://github.com/Pradeep17Jadhav/uireload/blob/main/docs/accessibility.md), [right-to-left](https://github.com/Pradeep17Jadhav/uireload/blob/main/docs/rtl.md) and
  [translations](https://github.com/Pradeep17Jadhav/uireload/blob/main/docs/i18n.md).
- [Search engines](https://github.com/Pradeep17Jadhav/uireload/blob/main/docs/seo.md): what the components do for SEO, and what is left to you.
- [Changelog](./CHANGELOG.md), including how to update to 1.0.0, and what 1.1.1 fixed in 1.1.0.
- [To do for 2.0.0](https://github.com/Pradeep17Jadhav/uireload/blob/main/docs/next-major.md): what the next major release will rename or change.

## Using it with AI coding agents

The package includes docs written for coding agents, always at the version you have installed. This tells the agents in your
project where they are:

```bash
npx uireload init
```

It adds a few lines to `AGENTS.md`, and to `CLAUDE.md` if you have one that does not mention `AGENTS.md`. Nothing else changes.
With `--dry` it only says what it would do. For another tool, put the lines into its rules file yourself:

```md
This project uses the `uireload` component library. Before writing UI, read
`node_modules/uireload/dist/docs/llms.txt`. It lists every component and when to use it, and links to a page
with props, defaults and an example for each. Prefer it over what you remember.
```

The same descriptions and examples show up when you hover over a component in your editor.

## Browser support

Current versions of Chrome, Edge, Firefox and Safari (Chrome and Edge 111+, Firefox 121+,
Safari 16.4+).

## Contact

Write to [uireload@pradeepjadhav.com](mailto:uireload@pradeepjadhav.com) with a question. For a bug or an idea,
[open an issue](https://github.com/Pradeep17Jadhav/uireload/issues).

## License

MIT. It covers the code and not trademarks: the logos among the icons, such as `YouTube` and `Slack`, belong to their
owners. UIReload is not connected with these companies, and they do not endorse it. Follow the brand guidelines of the
owner when you show a logo. To have one changed or removed, [open an issue](https://github.com/Pradeep17Jadhav/uireload/issues).
