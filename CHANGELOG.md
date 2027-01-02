# Changelog

All notable changes to this project are documented here.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and
this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [1.3.0] - 2027-01-02

The library works inside a shadow root and an iframe, an app can load the styles of only the components it uses, and every field
has the same options. Everything new is off until you ask for it, so there is nothing to do when you update.

### Added

- **Shadow DOM and iframes.** `container` on `UIReloadConfigProvider` says where dialogs, menus, lists, tooltips and messages open, and
  the focus, keys and presses are followed there. `uireload/shadow.css` has the theme for a shadow root, and `createTheme().css(":host")`
  writes your own. See [the guide](./docs/shadow-dom.md).
- **Styles for single components.** `uireload/core.css` and `uireload/components/<name>/styles.css`, in any order. A page with one
  `Button` loads about 7 kB in place of 86 kB. `uireload/styles.css` is still the simplest way.
- **`npx uireload init`** tells the coding agents in your project where the documentation of the installed version is. `--dry` only
  says what it would change, and `--check` is for CI. `npx uireload` lists the commands.
- **Guides** for [Vite, Next.js, React Router, TanStack, Astro, Storybook and Tailwind](./docs/frameworks.md).
- **`Kbd`:** a key or a shortcut in a text. `<Kbd keys="mod+k" />` shows ⌘ on a Mac and Ctrl elsewhere.
- **`dataTable` on every chart** puts its numbers in the HTML as a table: `"hidden"` for screen readers and search engines, or
  `"visible"` under the chart.
- **`dragHandle` on `TabBar` and `Tree`,** to change the order with a finger. Anywhere else a finger still scrolls.
- **`status`** on `Checkbox`, `RadioGroup`, `Switch`, `ColorPicker` and `FileUpload`, and `invalid` on `Switch`. In a `FormField` that has
  one they look as they did, unless they get it themselves.
- **`floatingLabel`** on `NumberField`, `SearchField`, `MentionField`, `MultiCombobox`, `TreeSelect`, `CascadeSelect` and `DateRangeField`.
- **`presets`, `renderDay` and `showWeekNumbers`** on `DateTimeField`, as on `DateField`.
- **`readOnly`, `fullWidth` and `slotProps`** on `ColorPicker`.
- **`spacing` of `Grid` for each screen width,** `{ xs: 1, md: 3 }`, and the same for `rowSpacing` and `columnSpacing`.
- **`prerender` on `ImageViewer`:** keeps the captions and pictures in the HTML while it is closed, so that they can be found.

### Changed

- The stylesheet for every component is about 86 kB compressed. It was 84 kB.

### Fixed

- `createTheme().css(":host")` wrote selectors that no browser understands.
- In a right-to-left page, `ColorPicker` could show a code as `facc15#`.
- **A read-only `Textbox` or `Combobox` with its label on the edge did not show that it has the focus.**
- In a part of a page with another direction than the page, `Switch`, `Slider`, `Select`, `Pagination`, `Accordion`, `Stepper`, `ActionCard`,
  `Link` and `Loader` followed the page.
- **In Chrome and Edge 111 to 119, arrows and other signs did not turn around in a right-to-left page,** in `Breadcrumbs`, `Calendar`,
  `SideNav`, `Tree`, `Tour`, `ProgressRing` and others.
- `SearchField` called the Windows key "Meta" in the hint for its `shortcut`. It names all keys as `Kbd` does.

## [1.2.0] - 2027-01-02

A review of every component, hook and icon for search engines. Nothing you use is removed or changes its look, so there is
nothing to do when you update. What each component does, and what is left to you, is in
[the guide for search engines](./docs/seo.md).

### Added

- **`structuredData` on `Breadcrumbs` and `PageHeader`:** the path as `BreadcrumbList`, which a search engine can show in place
  of the address. `{ baseUrl }` makes whole addresses of paths, and `textValue` on an item names a label that is not text.
- **`prerender` on `Dialog`, `Drawer` and `Popover`:** keeps the content in the HTML while it is closed, hidden, so that its
  text and links can be found.
- **Closed panels of `Accordion` and `TabBar` can be found.** Find in page, a link to an `id` inside and the link to a piece of
  text on a search result open the right panel, in browsers that know `hidden="until-found"`.
- **`target` and `rel` on the items of `Navbar`, `SideNav`, `BarList`, `Menu`, `UserMenu` and `NotificationList`, and on
  `RecordCard`,** for links to other sites and for `nofollow`.
- **`imageLoading` on `ImageViewer`:** `eager` for pictures at the top of a page.
- `rel="prev"` and `rel="next"` on the arrows of `Pagination`, when its pages are links.
- A guide for search engines, in the repository and in the docs for coding agents.

### Changed

- The homepage link on the npm page now goes to the website, https://uireload.pradeepjadhav.com/, instead of the GitHub README.

### Fixed

- **Links in a closed item of `Navbar`, and in closed items, closed groups and the icon-only mode of `SideNav`, were not in the
  HTML,** so a search engine did not find those pages. They are there now, hidden. In a test, query them by role, which skips
  what is hidden.
- **The steps that `Breadcrumbs` puts behind its button were not in the HTML.** They are now.
- **Links that show only an icon had no text:** the way back in `PageHeader`, an `IconButton` with an `href`, and the arrows of
  `Pagination`. Their name is there as hidden text too.
- **The small pictures of `ImageViewer` had an empty `alt`.** They have the one you give.
- **The stylesheet switched `hidden="until-found"` off everywhere on the page,** also outside the components.

## [1.1.1] - 2026-12-30

### Fixed

- **1.1.0 on npm was packed from an older build.** Its code has nothing of the list below. 1.1.1 has all of it, and no other
  change to the components. If you installed 1.1.0, update to 1.1.1.
- `npm publish` now builds the package first, so that an old build cannot be published again.

## [1.1.0] - 2026-12-30

A review of every component. Nothing you use is removed or changes its default, so there is nothing to do when you update.
What has to wait for 2.0.0 is in [the to-do list of the next major release](./docs/next-major.md).

### Added

- **Seven more looks for `Spinner`:** `dual-ring`, `segments`, `orbit`, `bars`, `pulse`, `ripple` and `grid`, beside `ring`,
  `comet` and `dots`. The type `SpinnerVariant` is exported, and `indicator` of `LoadingOverlay` takes the name of any of
  them.
- **More looks for other components:** `variant` takes `soft` and `solid` on `TabBar`, `soft` on `Pagination` and `Tooltip`,
  `solid` and `outline` on `TrendValue`, `double` and `fade` on `Divider`, and `pill` and `square` on `Skeleton`. `Navbar`
  (`line`, `soft`, `solid`) and `BottomNav` (`soft`, `solid`, `line`) have a `variant` for how they mark the current place.
- **`tone` on `TabBar`, `Navbar`, `Pagination`, `Stepper` and `Divider`.** The first four were always `primary`.
- **`clearable` on `TimeField` and `DateTimeField`,** as on `DateField`: a button that empties the field.
- **`indicator` on `Carousel`:** `bars` that share a line, or `count`, which writes "3 of 12" where dots do not fit.
- **`size="lg"` on `Table` and `Alert`.**
- **`Drawer` can keep `Escape` from closing it** with `closeOnEscape`, leave focus where it is with `restoreFocus`, and take a
  ref in `initialFocus`, as `Dialog` can.
- **`PageUp` and `PageDown` in the months and years of `Calendar`** and the date fields: another year, or another page of
  years.
- **`form` on `Rating`, `ColorPicker`, `EditableText` and `DateRangeField`,** for a field that is outside its form.

### Changed

- **The same thing has the same name in more components.** The old names still work, and are marked `@deprecated`:

  | Component                                                                                             | Before                                                  | Now                                                           |
  | ----------------------------------------------------------------------------------------------------- | ------------------------------------------------------- | ------------------------------------------------------------- |
  | `Drawer`                                                                                              | `showClose`, `closeLabel`, `dismissOnBackdropClick`     | `showCloseButton`, `closeButtonLabel`, `closeOnBackdropPress` |
  | `Snackbar`                                                                                            | `showClose`, `closeLabel`, `dismissOnClickOutside`      | `showCloseButton`, `closeButtonLabel`, `closeOnOutsidePress`  |
  | `Avatar`, `AvatarGroup`                                                                               | `variant`                                               | `shape`                                                       |
  | `Accordion`, `CascadeSelect`, `Chip`, `MentionField`, `OneTimeCodeField`, `SearchField`, `TreeSelect` | `variant="filled"`                                      | `variant="soft"`                                              |
  | `Alert`                                                                                               | `variant="accent"`                                      | `variant="line"`                                              |

- **Better component pages in Storybook.** About 60 examples that were only in the sidebar are on the pages too, the controls
  offer every value, and `DataTable` lists all of its props, not six of them.

### Fixed

- **The selected tab of `TabBar` could not be read in Windows high contrast,** and neither could the current link of `Navbar`.
- **Numbers were not written in the language of the page** in `Pagination`, `Rating`, `Loader` and `ProgressRing`: Arabic and
  Hindi pages had Latin digits, or the percent sign in the wrong place.
- **Typing to find an item needed the exact accent** in `Menu`, `Select` and `Tree`. "e" now finds "École".
- **Fields that send a hidden input ignored `form`,** so a field outside its form was left out when the form was sent, and was
  not reset with it.
- **`Dialog`** showed no close button when its title was a `DialogTitle`.
- **`Drawer`** without a name now warns in development, as `Dialog` does.
- **`Tooltip`** opened from the focus that a tap gives a button, and stayed open after `Escape` in some orders.
- **`Textbox`** with a growing height kept the wrong height when its width changed, or when it was hidden at first.
- **`Calendar`** kept yesterday marked as today when it stayed open past midnight.
- **`TimeField`** announced the chosen time in a 24-hour clock where the field used a 12-hour one.
- **`DataTable`** wrote "Invalid Date" for a date that is not one. The cell is now empty.
- **`FileUpload`** wrote "1000 KB" for just under 1 MB, and ran your own `validate` on files it had already turned down.
- **`ConfirmDialog`** could not be confirmed when the text to type had spaces around it, and **`MultiCombobox`** found nothing
  when the search began or ended with a space.
- **`GaugeChart`** and the charts drew nothing right when the scale had no length, as with `min` equal to `max`.
- **`ImageViewer`** zoomed from a pinch when zoom was turned off.
- **`Collapse`** never called `onTransitionDone` with reduced motion.
- **`Stepper`** drew an empty line for a description or an error that was `null` or `false`.
- **`UserMenu`** showed small letters for a name that was written in small letters.
- **`QRCode` was missing from the docs for AI agents.** `dist/docs/llms.txt` now lists it, and
  `dist/docs/components/qr-code.md` has its props and an example. It was the only component left out.

## [1.0.0] - 2026-12-29

1.0.0 is the first stable version. No component is new. From here on, a minor release adds and a patch release fixes, and
what your code uses is only changed or removed in a major release.

To update from 0.11.0 or older, run `npx uireload@latest codemod v1 src`. It gives props and values their new names in your
code, and lists what to look at by hand. TypeScript shows an error for every old name that is left, apart from
`activation="automatic"` on `TabBar`.

### Removed

- **Breaking: `onChange` on `Select`, `Combobox`, `DateField`, `MonthPicker` and `Calendar`.** Use `onValueChange`, which
  gets the same value. `onChange` was its old name since 0.8.0. TypeScript shows an error where it is still used. Without
  TypeScript, nothing is called.
- **Breaking: `onDismiss` on `Drawer` and `Snackbar`.** Use `onClose`, which was called with the same reason. The two are now
  as in `Dialog` and `Popover`: `onClose` has the reason, and the new `onOpenChange` has the new state. `onDismiss` stays on
  `Alert` and `NotificationList`, where it is the only one.

### Renamed

**Breaking:** the same thing now has the same name in every component. The old names are gone.

| Component                                                                             | Before                                     | Now                                   |
| ------------------------------------------------------------------------------------- | ------------------------------------------ | ------------------------------------- |
| `Accordion`, `Alert`, `Chip`, `Pagination`, `PasswordField`, `SearchField`, `Textbox` | `variant="outlined"`                       | `variant="outline"`                   |
| `Alert`                                                                               | `titleLevel`                               | `titleAs`                             |
| `MultiCombobox`                                                                       | `onInputValueChange(text)`                 | `onInputChange(text, reason)`         |
| `Spinner`                                                                             | `thickness="md"`                           | `thickness="regular"`                 |
| `Stepper`                                                                             | `navigation="non-linear"`                  | `navigation="free"`                   |
| `TabBar`                                                                              | `activation="automatic"`                   | `activation="auto"`                   |
| `TabBar`                                                                              | `activation="automatic-activation"`        | `activation="automatic"`              |
| `Tooltip`                                                                             | `placement="inline-start"`, `"inline-end"` | `placement="start"`, `"end"`          |
| `Button`, in `classNames` and `slotProps`                                             | `startIcon`, `endIcon`                     | `"start-icon"`, `"end-icon"`          |
| `Textbox` and `NumberField`, in `classNames` and `slotProps`                          | `startAdornment`, `endAdornment`           | `"start-adornment"`, `"end-adornment"` |

- `activation="automatic"` on `TabBar` is still a valid value with another meaning: the tab that gets focus is always
  selected. Before, that was so on a vertical bar only. The default works as before.
- `data-variant`, `data-thickness` and `data-navigation` have the new values too, so change them in your own CSS. The props
  `startIcon`, `endIcon`, `startAdornment` and `endAdornment` keep their names, and so do all classes. `Icon` keeps
  `variant="outlined"`, like the names of the icons.

### Added

- `npx uireload codemod v1 <folder>` updates your code to the names of 1.0.0. `--dry` only lists the files.
- `onOpenChange` on `Drawer` and `Snackbar`.
- `onInvalidChange` on `DateRangeField` tells a form that the dates in the field cannot be used, as on `DateField`. Its
  second argument has the text of both inputs.
- `floatingLabel` on `DateField`, `MonthPicker`, `TimeField` and `DateTimeField`, as on `Select` and `Combobox`. The label rests
  in the box and goes up into a gap in the outline, so an app no longer has to lay its own label over the edge.
- `SECURITY.md` says how to report a security problem.

### Changed

- The six language packs are marked as a preview, because no native speaker has reviewed them yet.
- Every test runs on React 18 as well as on React 19.
- The stylesheet for every component is about 83 kB compressed. It was 82 kB.

### Fixed

- **`ref` works on React 18** in `Dialog`, `Select`, `Popover`, `Tooltip`, `Link`, `Drawer`, `Slider`, `RadioGroup`, `TabBar`,
  `Snackbar` and `ToggleButtonGroup`. It was ignored there. So the focus did not go into, or come back from, components that
  open a `Popover`, such as `ConfirmPopover`, `ColorPicker`, `TreeSelect`, `CascadeSelect` and `UserMenu`.
- The focus ring of a `Select`, `Combobox` or outlined `Textbox` with a floating label is the same on all four sides. On the
  top edge there was a gap of 1px between the ring and the outline. In `Combobox` and `Textbox` the outline also stood 1px inside
  the box.
- `Wizard` no longer gets other ids on the server than in the browser with React 18.
- A price such as "€140" under the days of a `Calendar` is no longer cut off on a small phone. It has the whole width of the
  day, and smaller letters where a day is narrow. A longer one ends in "…".

## [0.11.0] - 2026-12-29

0.11.0 is a review of every component, hook and icon: bugs fixed, less work on each redraw, and the same rules
everywhere. No component is new, and no default changed.

### Added

- The name of a `Pagination` is a message of its own, `pagination.label`, translated in the six language packs. It used
  to add an English "s" to the translated word for a page. `pageLabel` still names it as before.
- The documentation has a page about the hooks.
- The `shortcut` of `SearchField` understands `ctrl` and `meta` as well as `mod`, `shift` and `alt`.

### Changed

- Less work while the pointer moves or a parent redraws: the cells of `HeatmapChart` and `CalendarHeatmap` are drawn
  again only when they change, `Popover` and `Tooltip` do nothing when they have not moved, and long lists in `Select`,
  `MultiCombobox`, `CommandPalette`, `SideNav` and `MentionField` are searched and marked with fewer passes.
- Number and date formatters, plural rules and collators are made once for a locale and shared by all components.
- A label, helper text or icon that is an empty string counts as none in every component, so it leaves no empty element.

### Fixed

- Keys pressed with Alt, Ctrl or Command are left to the browser in `RadioGroup`, `TabBar`, `Slider`, `Calendar`, the
  charts, `CalendarHeatmap`, the columns of `DataTable` and every group with arrow keys. Alt and an arrow, which goes
  back a page, moved the selection.
- `useHotkey` works with `alt` and a letter on a Mac, and with `shift` and a digit, and no longer throws when a browser
  fills in a form. `SearchField` follows the same rules.
- `useStoredState` starts from `initial` when its `key` changes to one with nothing stored, and when another tab clears
  the storage. It stores nothing for `undefined`.
- `useClipboard` keeps `copied` right when two copies overlap, and does nothing after its component is gone.
- `RadioGroup`: a text field inside an option keeps its own keys, and typing in it no longer changes the choice.
- `Slider`: Page Up, Page Down, plus, minus and Escape work inside a `FormField`. A caller's `aria-describedby` reaches
  the thumbs.
- `Combobox`: Escape no longer clears a `readOnly` field, and `isOptionEqualToValue` decides which option is marked.
- `Pagination`: a `pageCount` that is not a whole number is rounded down in the text too, and Alt and a click on a page
  link is left to the browser.
- `Tile`: a link that is loading ignores clicks.
- `FileUpload`: Retry is disabled with the rest of the field.
- `Meter` stands at `min` when its value is not a number.
- `DataTable` finds the first and last text of a group in the order of its `locale`.
- A floating label no longer runs its border through the label, in `Select`, the outlined `Textbox` and `Combobox`.
  The gap is cut by the legend of a decorative fieldset (a shared internal piece), not painted with a background, so
  it shows on any page or field colour. The focus ring and halo leave the same gap. `--uir-select-notch-bg`,
  `--uir-textbox-notch-bg` and `--uir-combobox-notch-bg` still work, but now only paint behind the label.
- The `Select` and `Textbox` gap is now the label's own box, so a long label truncates in step with the gap.
- On iPhone Safari, the option lists of `Combobox`, `MultiCombobox`, `CommandPalette` and `MentionField` can be
  scrolled by touch. They cancelled `pointerdown`, which also cancelled the touch that started a scroll; they now
  cancel `mousedown`, so a tap still reaches the option and the focus stays in the field.

## [0.10.0] - 2026-12-25

0.10.0 brings charts, and makes every component work with a finger as well as with a mouse. The library now has 128
components. Each one was tried in the sizes of phones and tablets, upright and on their side.

### Added

- Seven charts, drawn as SVG without a chart library: `LineChart` (lines, areas, stacked, dates, dashed targets, a second
  axis), `BarChart` (side by side, stacked, horizontal, histogram, profit and loss, a line over the bars), `PieChart`
  (ring or circle), `ScatterChart`, `HeatmapChart`, `RadarChart` and `GaugeChart`. They follow the theme, have a tooltip
  for the pointer and the arrow keys, and are read out. Legends hide and show their series.
- The documentation has a "Charts" group in its sidebar, with the seven new ones, `Sparkline` and `CalendarHeatmap`.
- Tokens for the colours of charts, `--uir-chart-1` to `--uir-chart-8`, and `chartColors` in `createTheme`.
- `Pagination` has `responsive`, on by default: where the buttons do not fit on one line, it leaves out the first and
  last arrows, then the pages beside the current one, and at last the numbers.
- `Stepper` has `responsive`, on by default: a horizontal strip without room for its steps puts them under one another.
- Tokens for touch screens: `--uir-touch-row`, `--uir-touch-part` and `--uir-field-font-size-min`. The guide to theming
  has a section on them.
- `Popover` sets `--uir-popover-room`, the height beside its anchor without the keyboard of a phone.

### Changed

- **Controls are larger where the main pointer is a finger.** Buttons and fields are 34, 40 and 48px high there, rows of
  lists and menus at least 44px, and small buttons inside a field, checkboxes, radios and slider thumbs are easier to hit.
  Nothing changes with a mouse. A theme that sets `--uir-control-height-*` keeps its own heights.
- Fields have text of at least 16px on a touch screen, so that an iPhone does not zoom into the page.
- `Snackbar` and `Toaster` take the whole width of a phone. They, `Dialog` and `Drawer` stay clear of the notch and the
  home bar.
- `BottomNav` with `inline` puts the names under the icons on a phone, and `CascadeSelect` shows two columns at a time.
- Hints for keys are hidden on a touch screen in `SearchField`, `Menu` and `CommandPalette`.
- `DataTable` lets pinned columns scroll with the others where they would take more than 60% of the width.
- `uireload/baseline.css` keeps a phone from making the text larger when it is turned on its side.
- The stylesheet for every component is about 82 kB compressed. It was 78 kB.
- Questions about the library can go to uireload@pradeepjadhav.com. Problems still go to GitHub.

### Fixed

- `Chat`, `SideNav` and `Table` no longer give the page or box around them a scrollbar of its own when their content
  scrolls. Their hidden text for screen readers stuck out of the scrolling part.
- A `Slider` keeps its thumbs inside its own box, so its line is half a thumb shorter at each end. They stuck out, and
  a `TabBar` panel or any other scrolling place around it scrolled sideways.
- The lists of `Select`, `Combobox`, `MultiCombobox`, `TreeSelect`, `CascadeSelect` and `MentionField` no longer cover
  their field or go under the keyboard of a phone.
- `Calendar`, `DateRangeField`, `Countdown`, `MetricPanel`, `PricingCard`, `PeriodNavigator`, `RecordCard`,
  `EmptyState`, `ToggleButtonGroup` and the toolbar of `ImageViewer` were cut off or wider than a small phone, and
  `StatGroup` broke a number away from its unit.
- Dialogs and drawers fit into the part of the screen that the bars of a mobile browser leave free.
- The empty, error and "no match" messages of a `DataTable` stay in view when the table is wider than the screen.
- `Tile` with `maxHeight` scrolls its body. The content ran out of the tile.
- A placeholder that is too long ends in "…".
- The styles of `Sparkline` no longer give a warning in builds that use `postcss-calc`. With `CI=true`, some builds stopped
  at it.
- `DateField` and `DateTimeField` show the whole calendar where the screen has room for it. The quick choices and the Done
  button could be out of sight.

## [0.9.0] - 2026-12-24

### Added

- **Icons for apps with markets, charts and money, which makes 786 modules with the logos below:**
  - `GitHub`, `LinkedIn` and `Instagram`, filled and outlined, and `LeetCode`: links to a profile. They are drawn in
    the style of the set, and are not the official logos.
  - `Sparkle`, filled and outlined: one star with four points, for a highlight. `AISparkle` stays the one for AI.
  - `Layout`, filled and outlined: a page with a header and a sidebar.
  - `MenuAlignEnd`: a menu button whose last line is shorter and lines up at the end.
  - Coins, in the style of the set and not the official logos: `CurrencyEthereum`, `CurrencySolana`, `CurrencyXrp`,
    `CurrencyBnb`, `CurrencyDogecoin`, `CurrencyCardano`, `CurrencyTron`, `CurrencyAvalanche` and `CurrencyChainlink`.
  - Commodities: `Ingots`, `OilBarrel`, `Flame`, `Corn` and `Wheat`.
  - Charts and layout: `ChartFrame`, `TargetArrow`, `Columns`, `EditLine`, `ArrowLeftRight`, `BlockArrowUp` and
    `BlockArrowDown`.
  - `Telegram`, filled and outlined.
- **Logos:** `Android`, `Binance`, `Facebook`, `Figma`, `Google`, `Mastercard`, `Microsoft`, `Mistral`, `Netflix`, `Npm`, `Slack`, `Spotify`, `TradingView`, `XLogo`, `YouTube`, in one
  color. `Microsoft` serves for Windows too. The logos belong to their owners; see the
  [notice](https://github.com/Pradeep17Jadhav/uireload/blob/main/docs/brand-logos.md), which also lists those that are missing.
- The type `Shape` can be imported from `uireload`, beside `Tone`, `Variant` and `Size`. The README has a short section on
  using these types and lists.

- **Lists over the page:** `Menu` has `align`, and `Menu` and `Popover` have a `backdrop` that takes the press which
  closes them, so it does not reach what is below. `Popover` opens at a point with `anchorPosition`. Items of a `Menu`
  take `aria-label` and `data-*`.
- `padding="none"` on `Dialog`, `Drawer` and `Popover`, for a list or a table that goes up to the edge.
- `onInvalidChange` on `DateField`, `TimeField` and `DateTimeField` tells a form that the typed text cannot be used.
- `floatingLabel` on `Select` and `Combobox`: the label rests in the box, as in an outlined `Textbox`.
- `reserveHelperSpace` on `Select` and `Combobox`, as `Textbox` has: a message does not push the form down.
- `Combobox` with `filterOptions={false}` shows the options as they come, and with `noOptionsText={null}` an empty list
  does not open.
- `Slider` takes a plain number, and then answers with one. `hideLabel` leaves its label to screen readers.
- `PageHeader` has an `eyebrow`. The tabs of `TabBar` and the rows of `DataTable` take `data-*` attributes.
- **`uireload/tones.css`**, an optional stylesheet that works out the other colours of a tone from `--uir-<tone>`.
- `CalendarHeatmap` sets months apart with `splitMonths`, and adds each one up with `showMonthTotals`.
- A date in the `marks` of `Calendar` can have a `strength`, for a paler or stronger colour.
- `StatGroup` with `layout="cards"`, up to six `columns`, and a `hint` for a figure.
- An item of `BottomNav` with `onSelect` is an action, such as "More" that opens a `Drawer`.
- An item of `CommandPalette` has `actions` at the end of its row, for the keyboard too: the right arrow key and Enter.
- The type `OmitProps`, for a component of yours around one of ours.
- **Next.js:** `uireload/components/<name>` can be imported straight into a server component.

### Changed

- **`Tooltip` around a button, a link or another control belongs to that control.** The description or the name is on
  the control, the extra tab stop is gone, and the wrapper has no box of its own, so it does not disturb a flex row. With a
  `className`, a `style` or a `ref` the wrapper keeps its box. Around text or a disabled control nothing changes.
- The pointer is a hand over the rail of a `Slider`, a closed hand while something is dragged, and the sign for "not
  allowed" over a disabled field, wherever the pointer is on it.

- **Chart drawing tools are redrawn.** `TrendLine`, `Ray`, `ExtendedLine`, `HorizontalLine`, `VerticalLine`, `CrossLine`,
  `ParallelChannel`, `ShapeRectangle`, `Polyline` and `FibRetracement` have an open ring at each point that can be
  dragged, and `Ray` and `ExtendedLine` have arrows where they go on. `LongPosition` and `ShortPosition` show the two
  zones around the entry. The names are the same.
- `Spa` is a lotus, `SportsSoccer` keeps its pattern when it is filled, and `Egg` has a highlight.
- **Four familiar names in the lookup table lead to a closer icon:** `Description` to `FileText`, `MenuBook` and
  `AutoStories` to `BookOpen`, `Theaters` to `Movie`, and `Telegram` to `Telegram`. Your imports do not change.

### Fixed

- A press outside a list that is open in a `Dialog` or a `Drawer` closes the list only, and not the dialog too.
- `Dialog` with `initialFocus="container"` leaves the focus on a field in it that has `autoFocus`.
- `Select` calls `onBlur` when the focus leaves the field and its list, and not when the list opens.
- `Select` opens where the browser has no `scrollIntoView`, as in some test environments.
- `Select`, `Combobox` and `MultiCombobox` do not draw their options while they are closed. A form with a long list, such as the countries,
  answers faster to every key.
- `Tile` keeps the `aria-busy` it is given.
- **A field that the browser fills in**, such as a saved user name or password, has one colour over the whole box, with its
  corners, icons and buttons. Before, a smaller rectangle was painted inside. A floating label moves up for it too, also right
  after a reload, when Chrome does not give the page the value yet. The
  colour is `--uir-autofill`.
- `Textbox` as `outlined`, `filled` or `regular` shows its placeholder when it has no label. Before, it was hidden until
  the field had focus.

## [0.8.2] - 2026-12-24

0.8.2 gives the components you already use more to choose from. Everything new is optional, and nothing changes until you
ask for it. 0.8.1 was not published by itself, so its fixes, listed below, arrive with this version too.

### Added

- **Dates, for bookings and planning:**
  - `Calendar` and `DateRangeField` count nights with `rangeUnit="nights"`, keep a stay between `minDays` and `maxDays`,
    and do not let one run over days that are taken. A taken day can still be the day of leaving.
  - `renderDay` puts a price or a mark under each day, now in `DateField` and `DateRangeField` too, and `showLength`
    says "4 nights".
  - `DateField` has `presets` ("Tomorrow", "Next Monday") and `clearable`. `Calendar` has `showWeekNumbers`, `showToday`
    and `size`, `DateRangeField` has a `footer`, and `TimeField` has `shouldDisableTime`.
- **Shapes:** `shape` is `rounded`, `pill` or `square` on `Badge`, `Chip`, `Button`, `IconButton`, `ToggleButton`,
  `SplitButton`, `ButtonGroup`, `ToggleButtonGroup` and `Pagination`. `Avatar` has `variant="square"`.
- **Choosing:**
  - `RadioGroup` as `card` or `chip`, in `columns`, with an icon and a description for each option.
  - `Switch` with `helperText`, `fullWidth`, `loading` while a setting is saved, and icons in the thumb.
  - `Select` with `clearable`, `loading` and `showSelectAll`. `Combobox` and `MultiCombobox` mark the letters that match
    with `highlightMatches`.
  - `Textbox` with `clearable`, `Slider` with `minDistance` between two thumbs, and `invalid` on `Checkbox` and
    `RadioGroup`.
- **Moving around:**
  - `TabBar` with `variant="enclosed"`, icons, tabs that close with `onClose`, and `actions` beside them.
  - `Stepper` as numbers, dots or a bar, with icons and two sizes.
  - `Pagination` with `layout="compact"`, outlined pages, "1 to 10 of 48" from `totalItems`, a field to jump to a page,
    and real links from `getPageHref`.
  - `Menu` with headings, `shortcut`, `tone="danger"` and `href`.
  - `Accordion` as separate or filled boxes, with a plus sign, icons, descriptions, and buttons in a heading.
- **Surfaces and layout:**
  - `Dialog` at the top of the page or over the whole of a small screen, `Drawer` that floats, and a blurred or clear
    `backdrop` for both.
  - `Alert` with `variant="accent"`, `size="sm"`, `banner` for the top of a page, and `actionPlacement="end"`.
  - `Tile` with `media` and `selected`. `Text` with `size`, `weight`, `lines` and `tabularNums`.
  - `Grid` fits as many columns as there is room for with `minItemWidth`. `Stack` takes a `direction` and a `spacing` for
    each screen width.
  - `elevation` on `MetricPanel`, `StatGroup`, `ActionCard`, `CallToAction`, `FeatureList` and `StepCards`.
- **Small things that show a state:** `Avatar` has `status` and picks a color by the name with `tone="auto"`, `Chip` has
  `selected` and a solid look, and `Button` has `loadingText`. `Spinner` comes as dots or bars, `Skeleton` can pulse,
  `Loader` has `buffer`, `segments` and `striped`, `Divider` can be dashed or dotted, and `Tooltip` has `tone`, a plain
  look and `maxWidth`.
- **An [Examples](https://uireload.pradeepjadhav.com/documentation/?path=/docs/getting-started-examples--docs) page in the
  documentation:** a booking, a checkout, account settings and a list of invoices, each made only of components, to copy.

### Fixed

- **`Textbox` with `variant="filled"`, `Select` with `variant="solid"` and the chips of `MultiCombobox`** have an edge in
  the high contrast scheme.
- **`Menu`:** the arrow keys go from one group to the next, and no longer stop at the end of a group.
- **`Select`:** opens at the first option that can be chosen, and not at a disabled one.

## [0.8.1] - 2026-12-24

0.8.1 is a review of the 25 components of 0.8.0: every prop and every part was tried, and what did not work was fixed.

### Added

- **`changeDelay` on `ColorPicker`:** the least time between two calls of `onValueChange` while a color is dragged. It is
  100 milliseconds by default, so a page that repaints with the color no longer slows the drag down. The picker itself
  follows the pointer at once, and the last color is always reported. Set `0` to get every step, as in 0.8.0.

### Fixed

- **`ColorPicker`:** the button keeps its width while the color changes, so it and the open panel no longer flicker. A drag
  works with `value` and only `onValueCommit`.
- **`TreeSelect`:** pressing the chosen item again closes the list, and a search is forgotten however the list closes.
- **`CascadeSelect`:** opens at its value when you control `open`, loads the options that lead to the value, and shows its
  error when `loadOptions` throws.
- **`TreeSelect` and `CascadeSelect`:** `slotProps.popup` reaches the popup.
- **`PasswordField`:** goes back to its `defaultValue` when its form is reset.
- **`EditableText`:** Escape no longer hides a text that is being saved, and the end of a save no longer takes the focus
  from another field.
- **`ConfirmPopover`:** shows its error when a step with `skip` fails.
- **`MentionField`:** does not offer the options of one sign under another while they load, and `slotProps.popup` works.
- **`Tour`:** does not jump to another step while it closes. `slotProps` works for `title`, `skip`, `back` and `next`.
- **`LoadingOverlay` and `QRCode`:** `slotProps` works for `cancel` and `download`.
- **`Chat`:** opens at the end of another conversation, and no longer marks or reads out its messages as new.
- **`Countdown`:** the ring and the units follow a new `seconds` or `to`.
- **`CommandPalette`:** `bindShortcuts` leaves a key to the browser when its item has nothing to do.
- **`CalendarHeatmap`:** the arrow keys no longer fail when there are no days.
- **`Wizard`:** with `hideHeading`, the heading stays hidden when it gets the focus, and a press on "Next" is not lost.
- **`ImageViewer`:** does not ask for the pictures beside the open one again each time the page is drawn.

## [0.8.0] - 2026-12-23

0.8.0 brings 25 new components, advanced tables, and the rest of the icons that dashboards and finance apps need.

### Added

- **14 new components:**
  - Choosing: `TreeSelect` for options inside one another, `CascadeSelect` for a choice in steps, and `CheckboxGroup` as
    a list, cards or chips.
  - Typing: `PasswordField` with strength and rules, `OneTimeCodeField`, `MentionField` for `@` and `#`, and
    `EditableText` to change a text where it stands.
  - Asking and guiding: `ConfirmPopover` beside the button that was pressed, and `Tour` through the parts of a page.
  - Showing: `ImageViewer` with zoom and turning, `QRCode` drawn without a service, `Countdown`, `CopyButton` and
    `LoadingOverlay`.
- **5 more components:**
  - `Chat` stays at the newest message, groups messages, names the days and loads earlier ones. `ChatComposer` is the
    field under it, with files, ready answers, and a button that stops an answer.
  - `CommandPalette` searches pages and actions with Ctrl or Command and K, with lists inside lists.
  - `Sparkline` draws a tiny line, area or bars for cards and table cells.
  - `ErrorBoundary` shows a message and "Try again" where one part of a page crashed.
- **6 more, for dashboards and finance:**
  - `TrendValue` shows how much a number went up or down, `Meter` where a value lies on a scale, as a bar, a mark or a
    gauge, and `CalendarHeatmap` a year of days by their colour.
  - `BarList` compares amounts, `RecordCard` shows one record, and `PeriodNavigator` goes from one period to the next.
- **`DataTable` for apps that live in their tables.** All of it is off until you ask for it:
  - Finding: filters in the headings with `filter`, a choice of how to compare with `filterOperators`, `searchable`, and
    several sorted columns with `multiSort`.
  - Groups with `groupBy`, with sums and averages from `aggregate`, and rows in rows with `getSubRows`.
  - Editing in the cells with `editable` and `onCellEdit`, with checks, saving and failing. `cellNavigation` moves with
    the arrow keys.
  - Columns to pin, hide, resize and group under one heading, with a menu in each heading (`pinnedColumns`,
    `columnMenu`, `resizableColumns`, `columnGroups`, `headerMenu`).
  - `onViewChange` and `view` save all of that and bring it back.
  - `virtualized` for thousands of rows, `onLoadMore`, `rowActions`, a CSV file with `exportFileName`, a choice of row
    height with `sizeMenu`, selecting a stretch with Shift, and `narrowColumns="cards"` for phones.
- **31 icons,** for tables, charts, players and money, such as `ColumnPinStart`, `RowGroup`, `HeatmapChart`, `Gauge` and
  `Stamp`.
- **`Navbar`:** `items` inside an item, in a panel with up to three columns, or in place in a vertical bar.
- **`FilterBar`:** `filters` in a panel, with the number that is set and a reset.
- **`StatGroup`:** `trend`, `chart` and `tone` for each figure, and `loading`.
- **`Calendar`:** `renderDay` and `renderWeek` put your own content in it, and `layout="board"` fills the page.
- **`Calendar`:** several days or a period with `selectionMode`, and more than one month with `months`.
- **`marks` on `Calendar`, `DateField`, `DateTimeField` and `DateRangeField`:** days with a dot, a colour or a ring, and a
  legend.
- **`DateRangeField`:** `onPresetChange` says which preset was chosen, and `defaultPreset` starts with a saved one.
- **`Chip`:** `variant="status"` is a dot and plain text, with `dot` and `pulse`.
- **`Timeline`:** `groupBy` day, month or year, `onLoadMore`, and `orientation="horizontal"`.
- **`Combobox`:** options under headings, with `group` or `getOptionGroup`.
- **`Textbox`:** `showCount`, with `allowOver` and `getCount`.
- **`Transition` and `TransitionGroup`:** fade, grow, zoom, slide, blur or flip anything in and out, and let the items of
  a list come, go and change places. Nothing moves for people who asked for less motion.
- **Hooks:** `useClipboard`, `useCountdown`, `useInterval`, `useDebouncedValue`, `useClickAway`, `useElementSize`,
  `useInView`, `useHotkey`, `useStoredState` and `useThrowError`.
- **An overview of all components** in Storybook, with a picture of each and a search.
- **Other languages:** `UIReloadConfigProvider` takes `locale` and `messages` for the whole app, with packs for Arabic,
  French, German, Hindi, Japanese and Spanish in `uireload/locales/<code>`. No native speaker has reviewed the packs yet.
- **Plural forms:** a message can have one per plural category, such as `"multiCombobox.count#few"`.
- **`status` on fields:** `warning`, `success` or `info`, with an icon and a word as well as a colour. `invalid` goes
  before it.
- **Reordering:** `onReorder` on `TabBar` and `List`, `onItemMove` on `Tree` (with `moveTreeItem`), and `onRowsReorder`
  and `onColumnsReorder` on `DataTable`. By dragging or with the keyboard, and each move is read out.
- **`narrowColumns="below"` on `DataTable`:** shows the values of columns that do not fit under their row.
- **`announce()`:** says something to screen readers when nothing on the page shows it, also while a modal is open.
- **`transition="slide"` on `Drawer`.**
- **`onValueChange` on `Select`, `Combobox`, `DateField`, `MonthPicker` and `Calendar`**, like the other fields.
- **`npx uireload codemod value-callbacks <folder>`:** renames the old `onChange` on those five in your code. `--dry` only
  lists the files.
- **An accessibility report** of what is tested for each component, in `docs/accessibility-report.md`.

### Changed

- **The selected mark glides:** in `TabBar`, `ToggleButtonGroup`, `SideNav`, `Navbar`, `BottomNav` and
  `TableOfContents` it moves from the old choice to the new one, except for people who asked for less motion.
- **`Combobox` submits another value in a form:** `name` now sends the key of the chosen option and not the text in the
  field. With `allowCustomValue` it still sends the text when no option was chosen.
- **Fields go back to their `defaultValue` when their form is reset.** Before, they kept what was entered.
- **`Dialog` fades out when it closes.** It stays in the page for that moment, with `data-closing` and `aria-hidden`, so a
  test that looks for it right after closing may have to wait in a real browser. In jsdom it goes at once.

### Deprecated

- **`onChange` on `Select`, `Combobox`, `DateField`, `MonthPicker` and `Calendar`:** use `onValueChange`. The old name
  works until the next major release.

### Fixed

- **A click in a menu that was opened from a row of a `DataTable`** no longer counts as a click on the row.
- **`Checkbox` in a form that is reset:** with `checked` set by you, it shows the latest value.
- **`required` on `Select`:** a form is no longer sent without a choice.
- **Strings that could not be translated:** every built-in string now goes through `messages`.
- **New toasts are read out while a modal is open.**

## [0.7.2] - 2026-12-23

0.7.2 makes the package less than half the size. Its components, styles, icons and API are the same as in 0.7.1.

### Changed

- **Smaller package:** the download goes from 2.1 MB to 0.9 MB, and the installed size from 9.9 MB to 4.5 MB.
- **`uireload/styles.css` is published without comments and extra whitespace:** 50 kB gzipped instead of 119 kB. The
  rules and their order are the same. If your bundler already minifies CSS, your visitors downloaded about this much
  before too. `uireload/tokens.css` keeps its comments.
- **No source maps.** The published code is not minified, so a stack trace still points at readable code.
- **No internal comments in the published code and types.** What your editor shows for a component, a prop or an icon is
  still there, and icons no longer show a note about how they are generated.

### Fixed

- **A shorter `package.json`:** all icons share one `typesVersions` entry instead of having one each.

## [0.7.1] - 2026-12-23

0.7.1 changes only how the library is built and tested. Its components, styles and API are the same as in
0.7.0.

### Changed

- **Line endings:** `.gitattributes` keeps LF on every system. Windows checkouts got CRLF, which failed the format
  check, some tests and the export map check.

### Security

- **Development tools:** Vitest 4 and patched versions of Vite, Storybook and others, so `npm audit` finds nothing high
  or critical. None of them is a dependency of the published package.

## [0.7.0] - 2026-12-22

0.7.0 adds 29 components, which makes 95 in all, and submenus in `Menu`. It also fixes what a review of the whole
library found. No API was removed or renamed.

### Added

- **14 primary components:**
  - `ButtonGroup`: related buttons in one shape, with their look set once.
  - `SplitButton`: a main action with a menu of alternatives.
  - `Toolbar`: a row of actions with arrow keys, where what does not fit moves into a menu.
  - `TimeField` and `DateTimeField`: a time, or a day and a time, typed or picked, on a 12 or 24-hour clock.
  - `ColorPicker`: an area, swatches, hex codes, and transparency if you want it.
  - `Rating`: stars to give or show, with halves and other fractions.
  - `Tree`: nested items to open and select, one or several, loaded on demand.
  - `AvatarGroup`: overlapping avatars that end in "+3".
  - `ProgressRing`: progress with a known value, as a ring or a gauge.
  - `ExpandableText`: long text cut after some lines, with "Show more".
  - `Carousel`: slides to swipe or step through.
  - `Splitter`: panels with handles to change their sizes.
  - `BottomNav`: the main places of an app at the bottom of a phone screen.
- **15 secondary components:**
  - For apps: `AppShell`, `PageHeader`, `UserMenu`, `ThemeSwitch`, `SettingRow`, `Wizard` and `NotificationList`.
  - For data: `KeyValueList`, `Timeline`, `BreakdownBar` and `PresetSlider`.
  - For sites and articles: `Callout`, `TableOfContents`, `PricingCard` and `MediaFeature`.
- **`Menu` submenus:** give an item `items` of its own. They open on hover, on a press, or with the arrow keys.
- **`TabBar`:** `variant="pill"`, `size` and `fullWidth`.
- **An Icons page in the docs** that lists every icon, with search. Click an icon to copy its import line.
- **The UIReload logo as an icon:** `UIReloadLogoFilled` and `UIReloadLogoOutlined`, which makes 668 icons.
- **A short note with every example in the docs**, on every component page: what it shows and when to use it.

### Fixed

- **`Menu` keyboard focus.** The first time a menu opened, focus stayed on its trigger, so the arrow keys scrolled the
  page. Closing it with Escape, Tab or an action now returns focus to the trigger, as documented.
- **`createTheme` in high contrast.** A theme's light colors and shadows replaced the high-contrast ones. High contrast
  now takes only the theme's shape, type, spacing and motion, and `highContrast` still changes its colors.
- **`Select` for screen readers.** The trigger was announced by its label alone. The chosen value is now its description.
- **`TabBar`, and `RadioGroup` with an `id`, on a server.** Both threw while rendering, because Node has no `CSS`.
- **`DateField`, `MonthPicker` and `Combobox` labels** sat 3px lower than those of the fields beside them.
- **`Chip` text contrast.** The green, amber and some custom tones were below 4.5:1 on their own fill.
- **`Tile`:** the tone bar stood clear of large rounded corners, and `padding="none"` also removed the padding of tiles
  inside it.
- **`ToggleButtonGroup` in high contrast** shows a border around the selected button, which had none.
- **`ToggleButtonGroup`** wraps instead of running past the edge of a narrow screen.

A review of every component found and fixed these too.

Surfaces:

- **Escape closes one surface at a time.** It used to close a `Dialog` together with the list, menu or tooltip open
  inside it. A press in an upper surface no longer closes the ones below it either.
- **`Select`, `Popover` and `Menu` opened in a `Dialog` or `Drawer`** are drawn above it.
- **`Drawer`:** typing in it no longer moves focus back to its first control. A `modal` drawer with `defaultOpen` keeps
  focus inside.
- **`Popover`:** its `ref` works, it reads right to left like its anchor, and Escape returns focus to the anchor when it
  is not modal.
- **`Menu`:** `closeOnSelect={false}` works on plain items, and the menu follows its trigger when the page scrolls.
- **`Tooltip`:** Escape closes it wherever focus is, the pointer can move onto it, and handlers on it are called.
- **`Snackbar`:** `dismissOnClickOutside` works, and your `id` and handlers are kept.
- **`Dialog`:** selecting text and letting go outside no longer closes it.
- **`ConfirmDialog`:** a slow answer from an earlier opening cannot close a later one.

Fields:

- **`Select`:** typing in the open list moves the highlight and no longer changes the value. Disabled options are
  skipped, and choosing the current option is not reported as a change.
- **Enter while composing Japanese, Chinese or Korean text** no longer picks an option in `Combobox` and
  `MultiCombobox`, or commits the value of a `DateField`, `DateRangeField` or `NumberField`.
- **`Slider`:** dragging works in right-to-left pages, `snapToStep={false}` is honoured, stepped values have no rounding
  noise, and a value that did not change is not reported.
- **`RadioGroup`:** labels work without an `id`, a `clearable` group no longer reports `null` before the new value, and a
  disabled selected option does not make the group unreachable.
- **`RadioGroup`, `Checkbox`, `Switch` and `SearchField`** take their name and state from a `FormField`, whose label
  and description now use the theme's font everywhere.
- **`Slider`** takes its description and disabled state from a `FormField`.
- **`DateField`, `MonthPicker` and `DateRangeField`:** no error on text nobody typed, months at the edge of the limits
  are accepted, and month names are right in Persian, Thai, Arabic and Japanese.
- **`FileUpload`:** a drop on a disabled field no longer leaves the page, `directory` keeps every file, `accept="*/*"`
  accepts everything, and an `upload` that throws shows as failed.
- **`NumberField`** stops repeating when a held button reaches its limit.
- **A limit of one** reads "one day" and "one file" in `DateRangeField` and `FileUpload`.

Everything else:

- **`TabBar`:** a tab scrolled out of sight comes into view when it gets focus, and one tab can always be reached.
- **`Button` with `href` or `as`:** `onClick` no longer runs while it is disabled or loading. One test said otherwise,
  against the documentation, and was corrected.
- **`Button` and `IconButton`:** the padding beside an icon, and `edge`, are right in the small and large sizes.
- **`Avatar`** keeps its name when the image fails.
- **`Stepper`** announces optional steps, descriptions and its own label, the danger tone colours the marker, and an
  error no longer lifts its marker off the line. With labels beside the markers, steps that do not fit
  wrap to another row, where they used to overlap.
- **`Tile`:** nothing in it can be focused while it is loading.
- **`DataTable`:** pinned cells show the row's hover and selected colours, columns that mix text and numbers sort, and
  the page size in use is always in the list.
- **`Accordion`:** a stopped header click no longer hides the next click, and lazy panels are never empty when opened.
- **`Chip`** passes on `ref` and `onKeyDown` for every `intent`.
- **`Navbar`, `Pagination`, `Divider`, `Stepper` and `TableContainer`** respect the `aria-label` they are given, and
  `Divider` is named by a label that is not text.
- **`Loader`** moves the right way in right-to-left pages, a `rounded` `Skeleton` with no height is visible, a
  `circular` one takes the size it is given, and a pressed
  `ToggleButton` can be read in forced colours.

### Changed

- **`TabBar`** uses the arrows of its own axis only, as documented: left and right when horizontal, up and down when
  vertical. The others scroll the page.
- **`Drawer`:** the backdrop closes it on a click, not as soon as the pointer goes down.

## [0.6.0] - 2026-12-22

0.6.0 adds the everyday components most products need, 12 of them, and 10 ready-made blocks: 66 components in all. It
also ships docs for AI coding agents. No API was removed or renamed, but `<Link external>` draws a different arrow.

### Added

- **9 primary components:**
  - `Badge`: a count, a word or a dot, on its own or on the corner of something else.
  - `NumberField`: steps, limits, and any `Intl` number format, such as money or percentages.
  - `SearchField`: a delay for searching while typing, a keyboard shortcut, a clear button and loading.
  - `MultiCombobox`: type to pick several options, shown as chips. It can create options and take a pasted list.
  - `DateRangeField`: a start and an end date, typed or picked, with named ranges and limits on the length.
  - `FileUpload`: choose, drop or paste files, check them, and follow each upload with cancel and retry.
  - `Toaster` and `toast`: messages sent from anywhere in code, stacked and queued. `toast.promise` follows a
    promise from start to end.
  - `SideNav`: groups, nested items, and a mode that shows only icons.
  - `Breadcrumbs`: a path that collapses its middle, on request or when it does not fit.
- **3 secondary components on top of them:** `DataTable`, with sorting, selection, pages, row details, and loading, empty
  and error states, in the browser or with a server; `EmptyState`; and `ConfirmDialog`, which stays busy while
  a promise runs and can ask for a word to be typed first.
- `Dialog` takes a ref in `initialFocus`, to start on any element.
- **10 more secondary components**, ready-made blocks built from the existing ones: `StatGroup`, `SectionHeader`,
  `FeatureList`, `StepCards`, `ActionCard`, `FilterBar`, `CheckList`, `CallToAction`, `PageFooter` and
  `MetricPanel`. Each has its own entry point, such as `uireload/components/stat-group`.
- **3 tokens:** `--uir-font-size-4xl`, a display size; `--uir-column-min`, the narrowest text column in a
  responsive grid; and `--uir-edge-mix`, how much of a tone goes into the edge round its soft fill.
- **Docs for AI coding agents**, inside the package at `dist/docs/`. `llms.txt` lists every component and when
  to use it, and links to a page per component. The README has a snippet that points an agent at it.
- Every component's hover text now says what it is, when to use it, what to use instead, and shows an example
  that compiles. Every prop has a description, and fixed defaults are listed.
- The part, own-props and component types that were only on the per-component entry points are exported from
  `uireload` too, such as `ButtonPart`, `GridOwnProps` and `StepperLabelPlacement`.

### Changed

- `<Link external>` draws an arrow with a shaft, pointing up and out of the line. It was a small chevron
  pointing straight up.

### Fixed

- `Textbox`, `Select`, `Checkbox` and `Switch` tie their `label` and `helperText` to the control when no `id` is
  passed. Before, the label showed but did nothing for screen readers or clicks. Your own `id` still wins.
- The open list of a `Select` that has only an `aria-label` is named by it. Before, it had no name.
- `Popover` shows its `title`, and is named by it, when no `id` is passed. Before, the heading was missing.
- `ListSubheader` keeps its list item role. `role="presentation"` made the list invalid.
- `Dialog` no longer warns that it has no name when it has a `DialogTitle` or `aria-labelledby`.
- `RadioGroup` no longer makes React warn about a `checked` input with no `onChange`.
- The hover text of `Tooltip` described `children` and `label` the wrong way round. `children` is what the
  tooltip describes and `label` is its text. The behaviour has not changed.
- `ToggleButtonGroup` dropped everything its buttons were given except `value`, `disabled`, `children`,
  `onClick` and `onKeyDown`. `className`, `style`, `ref`, `aria-label`, `title`, `startIcon` and `data-*` now
  reach the button, so an icon-only button keeps its name.
- `ToggleButtonGroup` accepts `defaultValue={null}`, as documented. It was a type error.

## [0.5.0] - 2026-12-22

0.5.0 fixes system dark mode and adds page-level pieces: a collapsing Navbar, a theme switch hook, baseline
styles, `Container` and 12 icons. No API was removed or renamed, but a few components look different: read **Changed**
before upgrading.

### Added

- **Navbar `collapseBelow`** moves the items and actions behind a menu button below a breakpoint, with a
  media query rather than JavaScript. `toggleLabel` names the button.
- **Navbar `linkComponent`** renders items with an `href` through a router's link, for client-side
  navigation that can still be opened in a new tab. `classNames` gains `link`, `panel` and `toggle`.
- **`useColorScheme`**, a hook for a theme switch: it saves the choice, applies it, and keeps every switch
  and tab in step. **`colorSchemeScript`**, also at `uireload/color-scheme-script`, applies it before first
  paint.
- **`uireload/baseline.css`**, optional page styles: no body margin, and the theme's background, text colour
  and font.
- **`Container`** centres page content and caps its width.
- **Tile `fullHeight`** makes the tiles in a row match in height.
- **List `marker`** draws bullets or numbers for a list of plain text.
- **12 icons**, 22 modules. As `Filled` and `Outlined` pairs: `Chrome`, `RoundedRectangle`, `Ellipse`,
  `Triangle`, `Heart`, `Hexagon`, `Pentagon`, `Semicircle`, `Cube` and `Cylinder`. Line only:
  `DiagonalLine` and `Zigzag`.
- Storybook docs pages (`*.mdx`) for all 44 components, with import snippets, usage
  guidance, live examples, generated props tables, styling contracts and accessibility
  notes. The Storybook stories glob now includes `src/**/*.mdx`.

### Changed

- An override on `:root` now applies when dark mode comes from the system, as it already did when dark was
  pinned. If yours was meant for the light theme only, set the dark value too: see
  [Color schemes](./docs/theming.md#color-schemes).
- `<Link tone="neutral">` is the text colour, not the primary colour. Use the default tone for the old look.
- A Navbar too narrow for its content wraps onto more lines instead of drawing the links under the actions.
- `ToggleButtonGroup` follows `size`: a small group is 32px tall and a large one 44px. Both were 36px.

### Fixed

- Automatic dark mode left `color-scheme` at `light`, which gave a dark system white scrollbars, light native
  controls and black text outside components.
- The high-contrast scheme is a light palette but was marked `color-scheme: dark`, and a light region inside
  a dark page kept dark native controls.
- `<Link underline="none">` was still underlined.
- A Tile with only a footer drew its divider along the top edge instead of above the footer, and one with
  only a header drew none.
- The theming guide said a light region inside a dark page could not work. It does.
- Storybook could fail to build because the theme preset resolved through a path alias
  that compiled JSX with the classic runtime; it now imports the theme module directly.
- Corrected the documented default `tone` in the `Checkbox`, `RadioGroup`, `Slider` and
  `Switch` type definitions to `"primary"`, matching their implementations and READMEs,
  and removed internal documentation paths from generated prop descriptions.

## [0.4.0] - 2026-12-20

0.4.0 is the release that lets an application move off a general-purpose component kit
entirely: 43 components (12 new), 644 icon modules, typed theming and seven tones. It is a
breaking release: two tones and their tokens are renamed, the icon set is redrawn and partly
renamed, and the whole library has a new look. See
[Migrating from 0.3.0](#migrating-from-030) below.

It is also a visual redesign. Every component was redrawn from scratch on a new palette:
indigo primary, teal secondary, zinc neutrals, layered shadows, 8px radius on controls and
12px on surfaces, 140 to 250ms motion that stops under reduced motion, and a designed dark
scheme rather than an inverted one.

### Migrating from 0.3.0

No component lost a prop, and every 0.3.0 component keeps its API. What breaks is names
and appearance:

1. **Tones.** `tone="accent"` is now `tone="primary"` and `tone="positive"` is now
   `tone="success"`. `neutral` and `danger` are unchanged. `secondary`, `warning` and `info`
   are new. TypeScript reports every stale tone.
2. **Tokens.** Rename these if you set or read them:

   | 0.3.0                                       | 0.4.0                                         |
   | ------------------------------------------- | --------------------------------------------- |
   | `--uir-accent`, `--uir-accent-*`            | `--uir-primary`, `--uir-primary-*`            |
   | `--uir-accent-subtle`, `--uir-danger-subtle`, `--uir-success-subtle` | `--uir-<tone>-soft` |
   | `--uir-neutral-fill`, `-fill-hover`, `-fill-active` | `--uir-neutral-soft`, `--uir-neutral-hover`, `--uir-neutral-active` |

   Every tone now has the same roles: base, `-hover`, `-active`, `-contrast`, `-border`,
   `-soft`, `-on-soft`, `-wash`, `-wash-active`, `-on-wash` and `-text`.
3. **Icons.** Some icons were renamed, and line-only icons lost their `Filled` / `Outlined`
   suffix. The table under **Changed** maps every old name.
4. **Appearance.** Every component was redrawn. Visual snapshot tests need new baselines,
   and CSS that overrode 0.3.0 internals by element structure should move to the
   documented `uir-<component>__<part>` classes, `data-*` attributes, component
   variables or `classNames`.
5. **Backdrop blur** is off by default. Set `--uir-backdrop-filter: blur(4px)` to keep it on
   Dialog and Drawer.
6. **Bundlers.** `sideEffects` is now `["*.css"]` rather than `false`, so
   `import "uireload/styles.css"` can no longer be dropped from a production build. No
   action needed.

### Removed

- Tones `accent` and `positive`, and their tokens (`--uir-accent*`, `--uir-*-subtle`,
  `--uir-neutral-fill*`). See the migration table above.
- Icons that were renamed (see the table under **Changed**) and `BlurOff`, which has no
  replacement.

### Added

- **A complete token scale for every design dimension**, and no literals outside it. New tokens:
  - the fixed length scale `--uir-space-1` to `--uir-space-64` (named in px at a 16px root, not
    affected by density; `--uir-space-xs` to `-2xl` now alias it);
  - panel sizes `--uir-size-2xs` to `-3xl`, `--uir-container-*` and `--uir-breakpoint-*`;
  - `--uir-radius-3xs`/`-2xs`/`-xs`, `--uir-border-width-medium`/`-thick`/`-heavy`,
    `--uir-stroke-width`/`-thick`;
  - `--uir-shadow-handle`/`-thumb`/`-inset`;
  - typography: `--uir-letter-spacing-tight`/`-wide`/`-caps`, `--uir-line-height-none`/`-snug`,
    `--uir-heading-{1..6}-font-size`/`-font-weight`/`-line-height`, `--uir-overline-*`,
    `--uir-underline-*`, `--uir-measure*`, `--uir-glyph-size-*`, `--uir-glyph-gap`,
    `--uir-icon-baseline-offset`;
  - motion: `--uir-duration-quick`, `--uir-duration-spin`/`-spin-fast`, `--uir-duration-loop`/
    `-loop-slow`, `--uir-easing-out`;
  - `--uir-focus-ring-offset-tight`, `--uir-focus-halo-width`, `--uir-halo-width-sm`/`-md`/`-lg`;
  - `--uir-z-index-raised`/`-focus` and `--uir-opacity-50`/`-60`/`-80`/`-85`.

  Every default equals the literal it replaced, so nothing renders differently in the light and dark
  schemes. All of them are in `TOKENS`, settable through `createTheme` (new `stroke`, `sizes`,
  `containers`, `zIndex`, `opacity` and `halo` keys, and new fields under `border`, `typography`,
  `controls`, `motion` and `focusRing`), and listed with purpose and default in
  [`docs/theming.md`](./docs/theming.md#token-reference).
- **`npm run lint:css` rejects hard-coded design values** in every stylesheet except
  `src/theme/tokens.css`: colours, lengths, durations, easing curves, font weights, line heights,
  z-indices and opacities, including literals inside `var()` fallbacks. A literal that is genuinely
  intrinsic geometry takes `/* uir-allow-literal: <reason> */`; eight declarations do (the drawn
  stepper tick, the avatar badge padding, the alert close mark, the small switch track).
- **Agent playbooks** in `AGENTS.md`: adding a component, changing one (with what counts as
  breaking), adding icons, and a theme consistency checklist naming the token for each dimension.
- **The 0.4.0 design.** Highlights, component by component:
  - Form controls: Checkbox, RadioGroup and Switch redrawn (drawn tick and dash, ring
    with a centre dot, a track that reads in both schemes); Textbox, Select, Combobox and
    DateField share one field treatment with a tone halo on pointer focus and the outline
    ring on keyboard focus; Slider has a white thumb with a halo and a value bubble.
  - Overlays: Dialog, Drawer, Popover, Menu, Select and Combobox popups are rounded,
    layered and animated over an opaque scrim (blur is opt-in). Dialog becomes a bottom
    sheet on a phone. Snackbar is a raised toast that follows the scheme, tinted by its
    tone. Tooltip is smaller and denser.
  - Navigation: Navbar is an opaque bar (frosted glass is opt-in) with pill links and a
    tone bar under the current page (a sidebar when vertical); TabBar uses an underline indicator;
    Pagination uses quiet ghost pages; Stepper draws connected markers with a halo on the
    current step; Accordion is a raised card with a turning chevron.
  - Display: Button (outline sits on the raised surface with a hairline and shadow),
    Chip, Avatar and Alert use light tone tints; Tile, Table and List are raised and
    rounded; ToggleButtonGroup is a segmented control; Loader, Skeleton and Link refined.
- **`classNames` on 23 more components**: Accordion, Avatar, Checkbox, Chip, Collapse,
  Dialog, Divider, Drawer, Link, Loader, Menu, Navbar, Pagination, Popover, RadioGroup,
  Skeleton, Slider, Snackbar, Spinner, Stepper, Switch, TabBar and Tile take a map of
  extra classes per part, added next to the stable `uir-<component>__<part>` class. Each
  README has a "Styling parts" table.

- **`createTheme(config)`.** One typed object becomes `--uir-*` custom properties: tone
  colours (with hover, active, soft and wash roles derived when not given), surfaces,
  text, borders, shadows, radius and `shape`, typography, spacing, control sizing,
  motion, focus ring, per-component tokens, and separate `dark` and `highContrast`
  blocks. It returns a `style` object for a scoped theme and `css()` for a stylesheet.
  Contrast is checked by `contrastRatio`. See [`docs/theming.md`](./docs/theming.md).
- **`UIReloadConfigProvider`** sets default props for any component
  (`defaults={{ Button: { variant: "solid" } }}`); it carries no styles, so it is
  SSR safe and optional.
- **Seven tones everywhere:** `primary`, `secondary`, `success`, `warning`, `danger`,
  `info`, `neutral`, each with light, dark and high-contrast ramps that pass contrast
  tests, plus a **`soft`** variant (a pale tonal fill) on Button, IconButton,
  ToggleButton, ToggleButtonGroup and Alert.
- **Hooks:** `useMediaQuery`, `useBreakpoint` and `BREAKPOINTS` (`sm` 600, `md` 900,
  `lg` 1200, `xl` 1536), `usePrefersDark`, `usePrefersReducedMotion`. All SSR safe.
- **Stable styling hooks on every component:** `uir-<component>__<part>` classes,
  documented `data-*` state attributes, `classNames` and `slotProps` for parts, and
  per-component tokens (`--uir-button-radius`, `--uir-table-border`, …) read with
  fallbacks so they can be set at any scope.
- **`as`** on `Button`, `IconButton` and `Link`, for router links.
- **Icon set, redrawn.** 388 glyphs, 644 modules, all generated from one definition per
  shape (`scripts/icons/`) on a 24 unit grid at one stroke. Filled and outlined forms
  are built from the same parts, so a pair cannot drift. Covers every icon the
  migrating applications import. **`Icon`** and **`createIcon`** wrap your own SVGs in
  the same contract. The familiar-name lookup table is in
  [`src/icons/README.md`](./src/icons/README.md).
- **Form fields:** `FormField`, `Label` and `HelperText`. `FormField` wires the label,
  description, `invalid`, `required` and `disabled` into the control inside it.
- **`Combobox`**: an editable combobox with filtering, async `loading`, custom values,
  `renderOption`, clearing and `autoHighlight`.
- **Dates with no date library:** `Calendar`, `DateField` and `MonthPicker`, on native
  `Date` and `Intl`. ISO values (`YYYY-MM-DD`, `YYYY-MM`), `DD/MM/YYYY` display by
  default (any `format`), typed entry with lenient parsing, a popover with day, month
  and year views, `min`/`max`, `shouldDisableDate`, locale week start.
- **Layout:** `Grid` (12 columns, `size`/`offset` per breakpoint, plus the older
  `item`/`xs`/`sm` shorthand), `Stack` (gap, dividers, `stackBelowSm`), `Box` (layout
  shorthands only), `Collapse` (no measuring; collapsed content is `inert`).
- **Data display:** `Table` with `TableHead`, `TableBody`, `TableFoot`, `TableRow`,
  `TableCell`, `TableContainer` and `TableSortLabel`; `List` with `ListItem`,
  `ListItemButton`, `ListItemIcon`, `ListItemText` and `ListSubheader`.
- **`Textbox`:** `date`, `time`, `datetime-local`, `month`, `week` and `color` types,
  `minRows`/`maxRows` auto-sizing, `reserveHelperSpace`, `startAction`/`endAction`
  slots, `classNames`/`slotProps`.
- **`Select`:** `multiple` with checkboxes, `renderValue`, option `icon`,
  `menuMaxHeight`, `popupClassName`.
- **`Menu`:** `anchorPosition` opens a context menu at the pointer.
- **`Tooltip`:** an arrow that keeps pointing at the trigger after flipping and
  shifting, and long-press on touch (`touchDelay`, `touchHideDelay`).
- **`Dialog`:** `DialogTitle`, `DialogContent` and `DialogActions` parts, `maxWidth`
  on the layout breakpoints, `fullWidth`, `fullScreen` and `scroll="body"`.
- **`Drawer`:** bottom sheets get a drag handle that dismisses on a drag or a flick.
- **`Spinner`:** any pixel or CSS size, a pixel `thickness`, `tone="inherit"`.
- **`Avatar`:** any size, `fit="contain"` for logos, `children` as the fallback,
  `slotProps.img`.
- **`Tile`** stands in for a plain surface: numeric `elevation` (0–5), `radius`,
  `outlined`, and `as`.
- **`Alert`:** `soft`, `outlined` and `solid`, with status glyphs; Snackbar status
  glyphs.
- **Storybook theme toolbar** with presets reproducing the two migrating applications'
  looks, next to direction, scheme and density.
- **`Divider`, `Skeleton`, `Avatar`, `Alert`.** Four components with no shared theme
  beyond the token contract.
  - **`Divider`** renders identically whether or not it is in the accessibility
    tree, so `decorative` is an explicit prop: `role="presentation"` rather than
    `aria-hidden`, which does not stop an announcement when focus lands inside. A
    string `label` is written to `aria-label` too, because `role="separator"` is a
    **structure** role and structure roles are not named from their contents — the
    text inside the rule looks like its name and is not one.
  - **`Skeleton`** announces almost nothing: a `role="status"` region named
    `"Loading"`, and every bar `aria-hidden`. A screen reader describing four grey
    rectangles has told the user nothing, and reading it four times delays the
    announcement that matters. `lines={0}` renders one bar rather than nothing,
    because an empty placeholder is the layout shift the component exists to
    prevent.
  - **`Avatar`** falls back to its initials when the image fails — a revoked avatar
    URL is normal, not exceptional, and a broken-image glyph is worse than letters.
    The image and the initials are alternatives, never both: rendering both
    announces "Ada Lovelace, AL". `initialsFrom` is exported so a consumer derives
    them the same way, and the component takes `initials` rather than a `name`
    because splitting a display name is a guess it would get wrong for every name
    that is not "First Last".
  - **`Alert`** derives both `role` and `aria-live` from `tone`, so `tone="danger"`
    becomes `role="alert"` without a second prop — the one tone that means "this
    will cost you" is the only one that justifies interrupting a screen reader.
    Both remain overridable, and a contradictory pair warns in development. The
    alert never dismisses itself: `onDismiss` reports and stays.
- **`Tooltip`.** A focusable `<span>` trigger, portalled and positioned by the
  shared overlay algorithm. `delay={400}` on hover and **no delay on focus**,
  because a keyboard user has arrived deliberately and there is no
  accidentally-passed-over case to guard against; `hideDelay={200}` so moving the
  pointer onto the tooltip to read it does not dismiss it. `describe` chooses
  between `aria-describedby` and `aria-label`, because a description supplements a
  name and cannot replace a missing one — the difference between an icon button
  that is announced and one that is not. The surface is always in the DOM and
  `hidden` when closed, since a description that appears with its element is never
  observed.
- **`Drawer`.** `modal` defaults to **`false`**, which is the component's most
  consequential decision: modal is a focus trap and a scroll lock, and a
  navigation drawer that traps focus is worse than one that does not, because the
  user cannot reach the item they opened it to change. A non-modal drawer still
  takes focus on open — otherwise `Tab` never gets inside and the drawer is
  unreachable — and does not trap. `placement` is logical, not `left` / `right`.
  `onClose(reason)` is the request and `onDismiss(reason)` is the fact, matching
  `Dialog`, `Popover` and `Snackbar`.
- **`Pagination`.** A named `<nav>` of real buttons. `aria-current="page"`, never
  `aria-pressed`: the current page is a position, not a toggle. First and last are
  always one click away, the gaps are `aria-hidden` because announcing "ellipsis"
  announces a piece of CSS, and a `role="status"` region announces "Page 3 of 12"
  — which is the part neither reference API has, and the fix for a screen reader
  user pressing a page number and being told nothing.
- **`Stepper`.** `linear` by default, and the default decides which steps exist as
  **buttons**: the steps behind the current one are activatable, because a wizard
  you cannot go back in is a wizard people abandon, and the steps ahead are plain
  text. Unreachable steps are `<div>`s rather than disabled buttons — a disabled
  control is announced as "unavailable", which also claims it is a control. The
  current step's header is therefore never a button, so `aria-current="step"` is
  written to whichever element the step is; putting it on the button alone would
  make the one thing the component communicates vanish in its default mode.
  `errorText` is `aria-describedby`-ed onto the header, with per-instance ids so two
  steppers on a page cannot announce each other's failures.

### Changed

- **Component stylesheets read tokens only.** 544 hard-coded values across 37 stylesheets were
  replaced by tokens of the same value. Two deliberate differences: focus outlines that were fixed at
  2px now follow `--uir-focus-ring-width`, so they are 3px in the high-contrast scheme like every
  other focus ring; and `Switch` and `Slider` now draw their handle with `--uir-control-handle`
  (which nothing read before), whose dark value is `#ffffff` to match what they drew.
- **Backdrop blur is opt-in.** `Dialog`, `Drawer` and `Navbar` no longer blur what is
  behind them, because a backdrop filter repaints on every frame and costs GPU. Set
  `--uir-backdrop-filter` (Dialog, Drawer) or `--uir-navbar-backdrop-filter` (Navbar), for
  example to `blur(4px)`, to turn it back on.
- **Toned `Snackbar`s show the tone in the body:** a soft tint of the surface, a tinted border
  and an accent bar on the inline-start edge, like `Alert`'s soft fill. Neutral stays plain.
- **`Snackbar` follows the colour scheme.** It uses the raised surface, light in light mode
  and dark in dark mode, instead of a fixed near-black body. For the inverse toast, set
  `--uir-snackbar-surface` and `--uir-snackbar-surface-text`.
- **`Switch` toggles faster:** 140ms with an ease that starts at speed. The old slow curve
  read as a delay after the click. Tune it with `--uir-switch-duration` and
  `--uir-switch-easing`. Reduced motion still turns the motion off.
- **The icon gallery in Storybook is split into nine category stories** (trading and charts,
  finance, navigation, actions, status, files, communication, media, places), shown as 32px
  tiles. The single gallery mounted every icon at every size and froze the tab.

- **Breaking: icon names.** Line-only marks now have bare names (`Add`, `Close`,
  `Search`, …), and some shapes were renamed to the name people search for. Every
  removed name and its replacement (`*` stands for `Filled` / `Outlined`):

| Before | Now |
| --- | --- |
| `AccountRect*` | `IdCard*` |
| `Airplanemode*` | `Flight*` |
| `Alert*` | `Warning*` |
| `AlternateEmail*` | `At` |
| `Approve*` | `CheckCircle*` |
| `Audio*` | `Volume*` |
| `Automatic*` | `Refresh` |
| `AutoStories*` | `Book*` |
| `BatterySaver*` | `BatteryLow` |
| `Bed*` | `Hotel*` |
| `Bedtime*` | `Moon*` |
| `BlurOff` | removed (no replacement) |
| `BlurOn` | `BlurOutlined` |
| `BugReport*` | `Bug*` |
| `CardGiftcard*` | `Gift*` |
| `Checked*` | `CheckCircle*` |
| `Closed*` | `Lock*` |
| `CloudSync` | `Sync` |
| `ColorPalette*` | `Palette*` |
| `ConfirmationNumber*` | `Ticket*` |
| `Connected*` | `Link` |
| `CopyContent*` | `Copy*` |
| `Create*` | `Edit*` |
| `CreateNew*` | `AddBox*` |
| `CropFree*` | `Fullscreen` |
| `CurrencyUSD*` | `AttachMoney` |
| `CutContent*` | `Cut*` |
| `DarkMode*` | `Moon*` |
| `DirectionsBus*` | `Bus*` |
| `DoNotDisturb*` | `Block` |
| `EmojiEmotions*` | `Emoji*` |
| `FilterAlt*` | `Filter*` |
| `FilterDrama*` | `Cloud*` |
| `FullScreen*` | `Fullscreen` |
| `FullScreenClose*` | `FullscreenExit` |
| `LightMode*` | `Sun*` |
| `LocalOffer*` | `Tag*` |
| `MenuBook*` | `Book*` |
| `PasteContent*` | `Paste*` |
| `Quiz*` | `Help*` |
| `RadioButtonChecked` | `RadioChecked` |
| `Redeem` | `GiftOutlined` |
| `Restore` | `History` |
| `Sort*` | `FilterList` |
| `System*` | `Tune*` |
| `Unlock*` | `LockOpen*` |
| `UploadCloud*` | `CloudUpload*` |

  Names that only lost or gained a variant postfix: `Add*` → `Add`, `ArrowDown*` → `ArrowDown`, `ArrowLeft*` → `ArrowLeft`, `ArrowRight*` → `ArrowRight`, `ArrowUp*` → `ArrowUp`, `Attachment*` → `Attachment`, `AttachMoney*` → `AttachMoney`, `Barcode*` → `Barcode`, `BatteryCharging` → `BatteryCharging*`, `BatteryFull` → `BatteryFullOutlined`, `Block*` → `Block`, `CalendarToday` → `CalendarTodayOutlined`, `Cast*` → `Cast`, `Checklist*` → `Checklist`, `Close*` → `Close`, `CloudDone` → `CloudDoneOutlined`, `CloudDownload` → `CloudDownloadOutlined`, `CloudOff` → `CloudOffOutlined`, `Code*` → `Code`, `Contactless*` → `Contactless`, `Contrast*` → `Contrast`, `Crop*` → `Crop`, `CurrencyEuro*` → `CurrencyEuro`, `CurrencyPound*` → `CurrencyPound`, `CurrencyRupee*` → `CurrencyRupee`, `CurrencyYen*` → `CurrencyYen`, `Download*` → `Download`, `ExternalLink*` → `ExternalLink`, `FastForward` → `FastForwardOutlined`, `FastRewind` → `FastRewindOutlined`, `FormatQuote` → `FormatQuoteOutlined`, `Language*` → `Language`, `Link*` → `Link`, `Logout*` → `Logout`, `Menu*` → `Menu`, `Mic` → `MicOutlined`, `Moon` → `Moon*`, `MoreHoriz*` → `MoreHoriz`, `MoreVert*` → `MoreVert`, `OfflineBolt` → `OfflineBoltOutlined`, `Pause` → `PauseOutlined`, `Play` → `Play*`, `Remove*` → `Remove`, `RssFeed*` → `RssFeed`, `Search*` → `Search`, `SkipNext` → `SkipNextOutlined`, `SkipPrevious` → `SkipPreviousOutlined`, `Stop` → `StopOutlined`, `Sun` → `Sun*`, `Target*` → `Target`, `Terminal` → `TerminalOutlined`, `TextFields*` → `TextFields`, `TextFormat*` → `TextFormat`, `ToggleOff*` → `ToggleOff`, `Upload*` → `Upload`.
- **Positioning** accepts `start` and `end` alignment, mirrored in RTL (Popover, Menu,
  DateField).
- **Build:** the type-declaration build runs with a larger heap; with about 700 entry
  points it ran out of memory at Node's default.
- **Coverage thresholds** raised from 60/70/60/60 to 85/90/85/85 (lines, functions,
  branches, statements), with stories excluded from the measurement.
- `BASE_MESSAGES` gains `common.page`, `common.previousPage`, `common.nextPage`,
  `common.firstPage`, `common.lastPage`, `common.step` and `common.of` (the last
  with a `{total}` placeholder, so "Page 3 of 12" is not concatenated — the word
  order is the translator's to choose).
- `BASE_MESSAGES` also gains the `combobox.*` and `date.*` strings, including
  `date.invalid` with a `{format}` placeholder.

### Fixed

- **`import "uireload/styles.css"` could be dropped from production builds.** `package.json`
  declared `"sideEffects": false`, which tells a bundler that every file, the stylesheet included,
  can be removed when nothing is imported from it. It is now `["*.css"]`.
- **Type hints showed wrong defaults** for `Link` `size` (`"md"`, not `"body"`), `TabBar`
  `indicatorPosition` (`"auto"`), `Tile` `interactive` (true when `href` is set) and `Alert`
  `role` (derived from `tone`). Behaviour was already correct; only the JSDoc was wrong.
- **`Button` labels clipped descenders** (g, j, p, q, y) at every size, because the line box
  was exactly 1em and the label clips its overflow for the ellipsis.
- **`ToggleButtonGroup` cropped the pressed segment's start edge.** The seam rule for touching
  buttons (zero start border, negative margin) still applied inside the segmented track.
- **`Checkbox` tick sat off-centre**, more so at larger sizes. The tick is now a centred
  mask, and the mixed dash sits on the exact centre line.
- **`Combobox` and `Select` lists were narrower than their fields.** A stretched `Popover` is now
  at least as wide as its anchor (`--uir-popover-anchor-width`). In RTL, a stretched popup also
  hung off past its trigger, because its left edge was placed on the anchor's right edge. It now
  lines up under the field.
- **Popups showed the platform's arrowed scrollbar.** Listboxes, menus and calendars inside a
  `Popover` now use a thin, theme-coloured scrollbar.
- **`Switch` stuttered:** the handle widened on press, waited while the pointer was down, then
  shrank and slid. The press stretch is gone, and only `transform` animates, in one motion.
- **`Snackbar` never timed out under a re-rendering parent.** Its timer depended on the
  `onClose` callback's identity, so every render with an inline `onClose` restarted the full
  countdown. The callbacks are now read through a ref, and the timer survives unrelated
  re-renders.
- **The `Snackbar` AutoDismiss story never closed.** It fixed `open: true` as an arg, so the
  timeout's `onClose` changed nothing, and its 1000ms was silently floored to 5000ms. It now owns
  its open state, closes after 5 seconds, pauses on hover and has a "Show again" button.
- **The `Snackbar` Default story was blank** (closed, with no trigger). It now opens on load and
  has a button to show it again.
- **`Pagination` piled up ellipses while paging** ("1 … … 2 … 20"). Both gaps shared one
  React key, so stale gap nodes survived page changes. Each gap now has its own key, and the
  window is a fixed width (`2 × siblings + 5` slots) that slides at the ends. A gap never stands
  in for a single page: that page is shown instead. Exhaustive tests cover every page for 1, 2,
  5, 7, 10 and 20 pages with every `siblingCount`.
- **`Pagination` first and last icons** were larger, heavier and off-centre next to the
  previous and next chevrons. All four are now drawn on one grid with one stroke weight.
- **`Slider` range mode:**
  - The fill ran from the start of the track instead of between the two thumbs.
  - A click landed a few percent away from where the thumb was then drawn.
  - The outer half of a thumb at either end could not be grabbed.
  - Two stacked thumbs could not be pulled apart upward.
- **`Stepper` with labels beside the markers:** connectors sat in a fixed gap just before
  the next marker, leaving a hole after short labels. They now run from each label to the
  next marker, evenly, and each label's first line is centred on its marker.
- **`Combobox` focus** used the primary colour and drew no keyboard outline. `Combobox`,
  `Select` and `Textbox` now share one focus treatment: the ring colour on the border, a
  soft halo, and the offset outline for keyboard focus.

- **`Menu` always opened at the top-left corner of the page.** It measured its position
  but never applied it; the surface now sits against its trigger.
- **`Dialog` stretched to the full viewport height** whatever its content; it now fits
  its content.
- **Close and remove glyphs drew a chevron, not a cross** in `Snackbar`, `Drawer` and
  `Chip`. The `Snackbar` close control was also invisible in the light scheme.
- **Chevrons and ticks pointed sideways in RTL** in `Accordion`, `Pagination`, `Select`
  and `Stepper`; Pagination's arrows pointed up and down.
- **`Accordion` chevrons pointed the wrong way** (up when closed).
- **`Stepper` connectors did not meet the markers** in any label placement.
- **`Drawer` painted a focus ring around the whole panel** when it opened.
- **`Skeleton`'s sheen was a glaring stripe in the dark scheme.**
- **`Table` row headers rendered in browser bold.**
- **`Textbox` floating labels overprinted their placeholder**, and the outlined notch
  showed the wrong background on a coloured surface.

- **`Spinner`'s arc was an ellipse narrower than its track**; both rings now fill the
  root, so the arc lies on the track at every size.
- **`tests/published-package.test.ts` failed as a timeout** rather than as a
  failure. It spawned one `node` process per component per module format; resolving
  every built component and every built icon in one process per format brings the
  component check from 11.4s (timed out) to 420ms, and still names each failure.

## [0.3.0] - 2026-10-02

### Added

- **`Textbox`, `Select`, `Switch`, `Popover`, `Dialog`.** Five components, completing
  the form-control and overlay set. Every one renders the platform's control where
  one exists — a real `<input type="radio">` per radio option, a real
  `<input type="range">` per slider thumb, a real `<label for>` — so role, name,
  state, form participation and keyboard behaviour are reimplemented nowhere.
- **`Checkbox`, `RadioGroup`.** The remaining two binary and single-choice controls.
  Both draw their box and dot in CSS over a transparent input that covers the whole
  row, so there is one focusable element rather than a focusable box and a clickable
  label that have to be kept in agreement. `RadioGroup` takes an `options` array
  rather than children: a children-based group has to read each child's props to
  find its value, which silently misbehaves the moment a child is wrapped in a
  component or a fragment.
- **`Slider`.** One thumb or a range, from `value` length rather than a separate
  `thumbs` prop, because a second source of truth for one fact is a prop every
  consumer has to keep in step. Arrows, `Home` and `End` are left to the platform
  — handling them here as well would move the thumb twice per press — and the
  component adds only what a native range input lacks: `PageUp`/`PageDown`, `+`/`-`
  and `Escape`, plus the neighbour clamp that stops two thumbs crossing, since a
  range whose minimum is above its maximum renders fine and lies to everyone who
  submits it.
- **`Chip`.** Three `intent` states rather than two booleans. A chip that is both
  activatable and removable has two tab stops and two accessible names, which is
  why the third state exists rather than a `clickable` flag alongside a
  `deletable` one. `onRemove` reports and the chip stays — the list is the
  consumer's state.
- **`Text`.** Body prose and six heading levels. `variant="h2"` renders an `<h2>`:
  the visual size and the document outline are one prop, so they cannot drift
  apart, which is the failure a large-font `<div>` produces and the one a
  screenshot cannot show. `as` is the escape hatch for when the automatic element is
  wrong.
- **`Link`.** A real `<a>`, with `href` optional — an `<a>` with no `href` has no
  link role and no tab stop, which is the honest state for a link a router has not
  resolved, and is why `rel` is warned about rather than defaulted for
  `target="_blank"`.
- **`Tile`.** `interactive` and `href` decide the rendered element, because "the
  whole card is clickable" is a real interaction and a `<div>` with a `tabIndex`
  and a `keydown` handler only gets close to it. `flat` is the default elevation:
  a page of raised cards reads as a page of popups.
- **`TabBar`.** `role="tablist"` over real `<button role="tab">` elements with
  manual activation by default — arrows move focus, `Enter` or `Space` moves
  selection — because arrowing past four tabs under automatic activation fires four
  requests, and on a tab set not wrapped in a router destroys the form data on the
  tab the user left. Panels are hidden rather than unmounted unless `lazy` is set,
  so find-in-page still finds text in a tab you are not looking at.
- **`Snackbar`.** The timer pauses on hover **and** on focus, resuming with the
  time that was left rather than a fresh duration, and the close reason
  (`timeout` / `dismiss` / `escape`) is reported so a consumer can tell a timed-out
  message from a dismissed one. The live region exists from the first render and a
  closed snackbar is `visibility: hidden` rather than unmounted: a region created
  at the same moment as its text is frequently not announced at all.
- **`docs/foundations.md` §6, "Body text and headings".** The type scale,
  specified: heading sizes are literals because a heading scale is a fixed
  relationship between six sizes, while body text reads tokens because it genuinely
  varies by colour scheme.
- `axe` coverage for all ten, in `tests/accessibility.test.tsx`.

### Changed

- `tests/setup.ts` gained two jsdom shims, both documented in place. A range input
  has no keyboard behaviour in jsdom, where every browser steps the value and fires
  `change` — so `Slider`'s keyboard tests could not be written at all. And
  `setSelectionRange` throws for any non-text-entry input, which killed every
  `Home`/`End` test before it reached an assertion.

### Fixed

- **`RadioGroup`'s first arrow press did nothing.** With nothing selected, stepping
  from the selection computes `(-1 + 1) % 3 === 0` and re-selects the option the
  user is already standing on. Arrows step from focus instead.
- **`RadioGroup`'s `clearable` silently did nothing.** A radio that is already
  checked fires no `change` event, so a clear implemented on `change` can never
  empty a group. It is carried by `click`.
- **`Slider` never committed a keyboard change.** `onValueCommit` is now keyed on
  whether a pointer button is down, not on remembering a keypress — the platform
  fires `change` identically for a drag and an arrow press, and a keypress-based
  approach depends on handler ordering that is not guaranteed.
- **`Link` swallowed `target` and `rel`.** Both were destructured for a development
  warning and never re-applied, so the link rendered looking right and opened in
  the same tab whatever the consumer asked for.
- **`Link`'s disabled state left the tab order.** The comment argued that an
  `<a>` without an `href` stays focusable. It does not: the platform gives it no
  tab stop and no link role. The `href` is kept and the navigation stopped with
  `preventDefault`.
- **`TabBar` dropped the badge from its own accessible name.** An `aria-label`
  derived from a plain-text label *replaces* the content, so `textValue` is now the
  only source and a plain-text label derives its name from the platform.
- **`Chip` was shorter than the target-size floor.** It scaled
  `--uir-control-height-sm` by `0.875`; a chip *is* a pointer target when
  activatable, so it now sits on the 24px minimum like every other control.
- **`TabBar` emitted an invalid `aria-controls`.** A tab with no panel pointed at
  an id that did not exist, which `axe` reports as critical. It is now omitted,
  and a consumer rendering their own panel associates it from the tab's `id`.
- `tests/published-package.test.ts` scaled its timeout to the component count. It
  spawns one `node` process per component per module format, and the default 5s was
  enough for nine components and not for fourteen — a failure that read as "your
  package is too slow" about a test simply doing more subprocess work.

### Not implemented

- **A separate `Title` component.** Recorded in `text/README.md` rather than
  answered with a thin alias. `Text` already renders real heading elements whose
  level is their rank, so `Title` would add a name and no behaviour.

## [0.2.0] - 2026-10-02

### Added

- **`docs/references.md`.** The provenance record for every component: which
  file and symbol behind each non-obvious API choice, and which behaviour was
  copied, renamed, narrowed or rejected. Agent-only, and not published.
- `tests/published-content.test.ts`, which fails the build when anything shipped
  names a reference library. It reads `dist/` rather than the source, because a
  source-level check would pass while a stale build still published the old
  comments, and it covers the `sourcesContent` of every source map, which embeds
  the entire original TypeScript.
- `tests/markdown.test.ts`, covering table well-formedness and other structural
  rules a prose file can violate silently.
- `npm run release:patch | release:minor | release:major`. One command per bump
  type: bump the version, release the `[Unreleased]` body under a dated heading,
  run `verify`, commit, tag, and push. The push is what publishes, because npm
  only mints provenance attestations from a supported CI provider.

### Changed

- **Provenance moved out of the shipped code.** Every published `.d.ts`,
  `dist/index.css` comment and source map is now free of third-party library
  names. The reasoning stays and is stated in terms of the widget, the ARIA
  pattern, WCAG or platform behaviour; only the attribution moved to
  `docs/references.md`. Naming another library in a shipped artefact also
  implied a port or compatibility relationship that does not exist.
- `docs/foundations.md` and the component `README.md` files rewritten to match,
  dropping the per-file citation lists that the provenance record now holds.

### Fixed

- **The template's story was published as a real component.** `index.json` listed
  `template-example--*` in the Storybook sidebar, so a screenshot sweep would pick
  up scaffolding. Negated `stories` globs were tried in two forms and neither
  excluded anything, so the template's story file is now
  `example.stories.template.tsx`, which the glob cannot match at all.
- **Comments left dangling by the de-attribution pass.** A line reduced to bare
  punctuation by a row-level replacement; caught by inspection, not by any tool.

## [0.1.0] - 2026-10-02

First release. Infrastructure plus the first four components.

### Added

- **Design foundations.** `docs/foundations.md` plus a `--uir-control-*` token layer and
  `src/foundations.ts`. Sizes, the emphasis ladder, the tone set, the six control
  states, shape, typography and truncation are specified once so components are
  consistent by construction rather than by review.
- **`Button`, `IconButton`, `ToggleButton`, `ToggleButtonGroup`.** The first four
  components.
- `VARIANTS` (`ghost` / `outline` / `solid`) and `TONES`
  (`neutral` / `accent` / `positive` / `danger`) split emphasis from intent, so a
  control never has to invent a `variant="danger"` that quietly means both louder
  and destructive.
- `ToggleButtonGroup` renders `role="radiogroup"` with roving tabindex and
  selection-follows-focus in single mode, and `role="group"` with individually
  tabbable pressed buttons in multiple mode.
- `useRovingFocus` gained `itemSelector` and `onNavigate`, so selection can follow
  focus without the focus helper assuming it.
- axe-core as a dev dependency, with `tests/accessibility.test.tsx` asserting zero
  violations per component in every colour scheme.
- `tests/theme-tokens.test.ts` asserts the dark palette declared for
  `data-uir-scheme` and for `prefers-color-scheme` cannot drift apart.

- Build pipeline: dual ESM/CJS output, per-component entry points, generated type
  declarations, published CSS as a stable artifact.
- Export map with explicit per-component subpaths, generated by
  `scripts/sync-exports.mjs` and verified by `publint` and `attw`.
- Theming contract: CSS custom properties, `light` / `dark` / `high-contrast`
  schemes, density presets, reduced-motion and forced-colors handling.
- i18n contract: namespaced message catalog, placeholder interpolation with literal
  brace escaping, per-key fallback so partial catalogs stay valid.
- Internal primitives: `useControllableState`, `useRovingFocus`, `useFocusTrap`,
  `composeHandlers`, `composeRefs`, `useDirection`, `useMediaQuery`,
  `useIsomorphicLayoutEffect`.
- RTL enforcement: `scripts/check-css.mjs` fails the build on unnamespaced class
  selectors, physical direction properties, and asymmetric `box-shadow` x-offsets.
- Bundle size budgets via `scripts/report-sizes.mjs`.
- Storybook with RTL, color-scheme and density toolbars, and the a11y addon
  configured to fail on violations.
- Testing infrastructure: Vitest, Testing Library, SSR and hydration tests,
  architecture tests covering packaging and CSS conventions.
- Component authoring template at `src/components/_template`.
- CI across Node 20 and 22 on Linux and Windows, plus dependency audit and a
  publish dry run.

### Fixed

- **`ghost` and `outline` labels were invisible** for the `accent`, `positive` and
  `danger` tones. Each tone set one foreground, which is correct for `solid` but painted
  an on-fill colour onto the page background. Tones now supply a role set with separate
  fill and unfilled foregrounds.
- **A neutral `solid` button looked identical to a neutral `outline` button.** It filled
  with `--uir-surface-raised`, which is white in the light scheme. The neutral tone has a
  surface ramp of its own now.
- **`--uir-success` and `--uir-danger` failed WCAG SC 1.4.3** at 3.30:1 and 4.24:1 as
  labels, and `--uir-border-strong` failed SC 1.4.11 at 2.56:1. Both semantic ramps are one
  step darker than a conventional 600/400 scale. `tests/contrast.test.ts` measures every
  tone x variant x scheme pair and fails below the threshold.
- **`selectionMode`, `value`, `defaultValue` and `onValueChange` leaked to the DOM** on
  `ToggleButtonGroup` as `selectionmode="single"` and friends, because they were read as
  `props.x` rather than destructured out of the rest props.
- **A `ToggleButtonGroup` child that is a component or fragment silently collapsed** to a
  single valueless, label-less button. It now logs a development error naming the problem.
- **Storybook rendered composited components unstyled.** Each story imported only its own
  stylesheet, so `ToggleButtonGroup` showed three default grey buttons. The preview now
  imports the assembled `dist/index.css`, which is what a consumer loads.
- **Pinning `data-uir-scheme="light"` on a subtree did nothing**, because the auto-dark
  rule lives on `:root:not([data-uir-scheme])`. The pin is now declared alongside `:root`,
  and `docs/theming.md` states where the attribute has to go.

- The CSS linter could not strip multi-line block comments, because it worked
  line by line. A comment that opened and closed on different lines had its prose
  parsed as CSS. `stripBlockComments` now runs over the whole file with line numbers
  preserved.

### Known limitations

Documented in [`docs/architecture.md`](./docs/architecture.md#known-limitations):
no component-level CSS splitting, heuristic `box-shadow` linting, no automated
screen-reader testing, and coverage thresholds still at their infrastructure-era
values.
