# New components

The plan for what to add to UIReload, now carried out. It compares the 60 names in the MUI list, the 93 in the UI5 list
and the suggestions in [`secondary-components.md`](./secondary-components.md) with what is already built.

**All 67 are built:** 42 primary and 25 secondary. The must-haves came in 0.6.0, the rest of the first 41 in 0.7.0, and
the [other rounds](#the-second-round) in 0.8.0. The list
stays as a record of the reasons, and of what was turned down. A new idea goes through the same questions.

- **Order:** most important first, judged by how many apps need it, how much work it saves and whether another
  component needs it. Dashboards and finance sites count a little more, because those are the first users.
- **Primary** is one control or surface. **Secondary** is a ready-made block built from primary ones.
- **Size** is a rough guess at the work: S is small, M is medium, L is large.
- **Also called** gives the MUI, UI5 or secondary-list name when it is different.

## The list

### Must have

Built, and in `CHANGELOG.md` under 0.6.0.

| #   | Component        | Kind      | Category     | What it is and why                                                                                                                        | Also called                           | Size | Build first  |
| --- | ---------------- | --------- | ------------ | ----------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------- | ---- | ------------ |
| 1   | `Badge`          | Primary   | Data display | A count or a dot, alone or on the corner of an icon, button or avatar. `Avatar` and `TabBar` each draw their own today.                   | –                                     | S    | –            |
| 2   | `NumberField`    | Primary   | Input        | A number input with plus and minus buttons, limits and locale formatting. `Textbox type="number"` is only the browser's plain field.      | Number Field, NumericInput, StepInput | M    | –            |
| 3   | `EmptyState`     | Secondary | Feedback     | Nothing here yet: icon, title, reason and one action. Every list, table and search needs one.                                             | IllustratedMessage                    | S    | –            |
| 4   | `DataTable`      | Secondary | Data display | Pass columns and rows, get sorting, row selection, pagination, loading and empty states. Every dashboard rebuilds this on top of `Table`. | AnalyticalTable                       | L    | `EmptyState` |
| 5   | `Toaster`        | Primary   | Feedback     | Show a message from anywhere in code, with several stacked or queued. `Snackbar` shows one message that you place and control yourself.   | –                                     | M    | –            |
| 6   | `Breadcrumbs`    | Primary   | Navigation   | The path to the current page, shortened when it is long. `PageHeader` needs it.                                                           | –                                     | S    | –            |
| 7   | `ConfirmDialog`  | Secondary | Overlay      | A ready-made question with confirm and cancel, for deletes and other risky steps. Every app writes it by hand with `Dialog`.              | MessageBox                            | S    | –            |
| 8   | `SideNav`        | Primary   | Navigation   | A sidebar with groups, nested items and a collapsed icon-only mode. A vertical `Navbar` is a flat list.                                   | SideNavigation                        | L    | –            |
| 9   | `MultiCombobox`  | Primary   | Input        | Type to search and pick several values, shown as removable chips. `Combobox` picks one, and `Select multiple` cannot search.              | MultiComboBox, MultiInput, Tokenizer  | L    | –            |
| 10  | `DateRangeField` | Primary   | Input        | A start and an end date in one field, with optional presets such as "Last 30 days". Already first under Next in the roadmap.              | DateRangePicker, DynamicDateRange     | L    | –            |
| 11  | `SearchField`    | Primary   | Input        | A search box with icon, clear button, loading state and submit. `FilterBar` would then use it.                                            | Search                                | S    | –            |
| 12  | `FileUpload`     | Primary   | Input        | Choose or drop files, with type and size checks, progress and a list to remove from.                                                      | FileUploader, UploadCollection        | L    | –            |

### Should have

Built, and in `CHANGELOG.md` under 0.7.0.

| #   | Component          | Kind      | Category     | What it is and why                                                                                        | Also called             | Size | Build first   |
| --- | ------------------ | --------- | ------------ | --------------------------------------------------------------------------------------------------------- | ----------------------- | ---- | ------------- |
| 13  | `KeyValueList`     | Secondary | Data display | Rows of label and value with an optional total, such as an order summary or account details.              | –                       | S    | –             |
| 14  | `PageHeader`       | Secondary | Layout       | Page title with breadcrumbs, status and actions.                                                          | DynamicPage, ObjectPage | M    | `Breadcrumbs` |
| 15  | `AppShell`         | Secondary | Layout       | The frame of an app: top bar, sidebar and content, with the sidebar becoming a drawer on small screens.   | NavigationLayout, Page  | M    | `SideNav`     |
| 16  | `SettingRow`       | Secondary | Input        | A label and description with a control at the end. Every settings page repeats it.                        | –                       | S    | –             |
| 17  | `ProgressRing`     | Primary   | Feedback     | Circular progress with a known value. `Loader` is a bar, and `Spinner` has no value.                      | –                       | S    | –             |
| 18  | `ButtonGroup`      | Primary   | Action       | Related buttons joined into one unit. `ToggleButtonGroup` is for choosing a value, not for actions.       | Button Group            | S    | –             |
| 19  | `SplitButton`      | Primary   | Action       | A main action with a menu of alternatives beside it.                                                      | –                       | S    | `ButtonGroup` |
| 20  | `TimeField`        | Primary   | Input        | A typed time with a picker, in 12 or 24 hours. `Textbox type="time"` only gives the browser's own picker. | TimePicker              | M    | –             |
| 21  | `DateTimeField`    | Primary   | Input        | Date and time in one field.                                                                               | DateTimePicker          | M    | `TimeField`   |
| 22  | `AvatarGroup`      | Primary   | Data display | Overlapping avatars with a "+3" at the end.                                                               | –                       | S    | –             |
| 23  | `ThemeSwitch`      | Secondary | Input        | Light, dark and system in one control. `useColorScheme` already has the logic.                            | –                       | S    | –             |
| 24  | `Tree`             | Primary   | Data display | Nested items that expand and can be selected, for folders and categories.                                 | –                       | L    | –             |
| 25  | `Timeline`         | Secondary | Data display | Events in order with a marker, time and content. It also covers version histories.                        | ReleaseLog              | M    | –             |
| 26  | `Toolbar`          | Primary   | Layout       | A row of actions with arrow-key movement, where actions that do not fit move into a menu.                 | Bar                     | M    | –             |
| 27  | `UserMenu`         | Secondary | Navigation   | An avatar that opens the account's name, links and sign out.                                              | –                       | S    | –             |
| 28  | `Wizard`           | Secondary | Navigation   | `Stepper` with its content, back and next buttons, and a check before each step.                          | –                       | M    | –             |
| 29  | `NotificationList` | Secondary | Feedback     | Notifications with unread state, time and actions, for a bell menu.                                       | –                       | M    | `Badge`       |

### Nice to have

Built, and in `CHANGELOG.md` under 0.7.0.

| #   | Component         | Kind      | Category     | What it is and why                                                                                                    | Also called                       | Size | Build first   |
| --- | ----------------- | --------- | ------------ | --------------------------------------------------------------------------------------------------------------------- | --------------------------------- | ---- | ------------- |
| 30  | `Callout`         | Secondary | Feedback     | A tip or note inside an article. `Alert` announces a status, which is wrong for prose.                                | –                                 | S    | –             |
| 31  | `Rating`          | Primary   | Input        | Stars to show or give a score, including halves.                                                                      | RatingIndicator                   | S    | –             |
| 32  | `BreakdownBar`    | Secondary | Data display | Parts of a whole as one bar with a legend, without a chart library.                                                   | –                                 | S    | –             |
| 33  | `PresetSlider`    | Secondary | Input        | A slider, its number field and preset values, kept in step. Useful in calculators.                                    | –                                 | M    | `NumberField` |
| 34  | `ExpandableText`  | Primary   | Data display | Long text cut short, with "Show more".                                                                                | –                                 | S    | –             |
| 35  | `BottomNav`       | Primary   | Navigation   | Three to five main destinations at the bottom of a phone screen.                                                      | Bottom Navigation                 | S    | `Badge`       |
| 36  | `Splitter`        | Primary   | Layout       | Two or more panels with a divider the user can drag.                                                                  | SplitterLayout                    | M    | –             |
| 37  | `Carousel`        | Primary   | Data display | Slides with buttons, dots and swipe.                                                                                  | –                                 | M    | –             |
| 38  | `ColorPicker`     | Primary   | Input        | Pick a color from an area, by value or from a set of swatches. `Textbox type="color"` opens the browser's own picker. | ColorPalette, ColorPalettePopover | L    | –             |
| 39  | `PricingCard`     | Secondary | Marketing    | Plan name, price, what it includes and one button.                                                                    | –                                 | S    | –             |
| 40  | `TableOfContents` | Secondary | Navigation   | Links to the headings of a page, marking the current one.                                                             | –                                 | M    | –             |
| 41  | `MediaFeature`    | Secondary | Marketing    | Text on one side and a picture on the other, alternating.                                                             | –                                 | S    | –             |

### The second round

Found by reading a third list, the one of Ant Design, and the MUI list again. All are built, and in `CHANGELOG.md`.

| #   | Component                       | Kind      | Category     | What it is and why                                              | Also called                |
| --- | ------------------------------- | --------- | ------------ | --------------------------------------------------------------- | -------------------------- |
| 42  | `TreeSelect`                    | Primary   | Input        | Departments, folders and categories do not fit a flat list.     | TreeSelect                 |
| 43  | `CascadeSelect`                 | Primary   | Input        | Country, state, city in one field in place of three.            | Cascader                   |
| 44  | `OneTimeCodeField`              | Primary   | Input        | Every sign-in with a code needs it, and most get pasting wrong. | Input.OTP                  |
| 45  | `PasswordField`                 | Secondary | Input        | A button to read it, a strength and the rules.                  | Input.Password             |
| 46  | `ConfirmPopover`                | Secondary | Overlay      | A lighter question than `ConfirmDialog`, beside the button.     | Popconfirm                 |
| 47  | `ImageViewer`                   | Primary   | Data display | Photos of a product, a property or a document.                  | Image                      |
| 48  | `LoadingOverlay`                | Primary   | Feedback     | Loading over content that is already there.                     | Spin, Backdrop             |
| 49  | `CopyButton`                    | Secondary | Action       | Keys, links and commands.                                       | Typography copyable        |
| 50  | `CheckboxGroup`                 | Primary   | Input        | `RadioGroup` had no counterpart for several answers.            | Checkbox.Group, Form Group |
| 51  | `Tour`                          | Primary   | Overlay      | Shows people around a new screen.                               | Tour                       |
| 52  | `MentionField`                  | Primary   | Input        | Comments and chats.                                             | Mentions                   |
| 53  | `EditableText`                  | Primary   | Input        | Titles and notes that are changed in place.                     | Typography editable        |
| 54  | `Countdown`                     | Primary   | Data display | Offers, codes that run out, sales.                              | Statistic.Timer            |
| 55  | `QRCode`                        | Primary   | Data display | Payments, signing in and sharing, without a service.            | QRCode                     |
| 56  | `Transition`, `TransitionGroup` | Primary   | Layout       | Overlays animate themselves; everything else had nothing.       | Fade, Grow, Slide, Zoom    |

### The third round

Found by going through the component table of a design system for enterprise data. Most of what it has was here already.
All five are built, and in `CHANGELOG.md`.

| #   | Component        | Kind      | Category     | What it is and why                                                                    | Also called               |
| --- | ---------------- | --------- | ------------ | ------------------------------------------------------------------------------------- | ------------------------- |
| 57  | `Chat`           | Primary   | Data display | Support, comments and assistants. Staying at the newest message is hard to get right. | Conversation, MessageList |
| 58  | `ChatComposer`   | Primary   | Input        | The field under it: growing, files, stopping an answer.                               | Sender, PromptInput       |
| 59  | `CommandPalette` | Primary   | Overlay      | Large apps have more pages than fit in a menu.                                        | Spotlight, cmdk           |
| 60  | `Sparkline`      | Primary   | Data display | A direction beside a number.                                                          | MiniChart                 |
| 61  | `ErrorBoundary`  | Secondary | Feedback     | One crash must not take the whole page away.                                          | ErrorFallback             |

### The fourth round

Found by reading two finance apps that are to move to this library: what they draw by hand, or take from another one.
All six are built, and in `CHANGELOG.md`.

| #   | Component         | Kind      | Category     | What it is and why                                                         | Also called        |
| --- | ----------------- | --------- | ------------ | -------------------------------------------------------------------------- | ------------------ |
| 62  | `TrendValue`      | Primary   | Data display | A signed change in a colour, written by hand on almost every page of both. | Delta, PnL         |
| 63  | `Meter`           | Primary   | Data display | A level on a scale with zones. `Loader` is for a task.                     | Gauge              |
| 64  | `CalendarHeatmap` | Primary   | Data display | The rhythm of a year at a glance.                                          | Contribution graph |
| 65  | `BarList`         | Secondary | Data display | Comparing a few amounts by name needs no chart library.                    | –                  |
| 66  | `RecordCard`      | Secondary | Data display | Accounts, loans and goals in a grid of cards.                              | ObjectCard         |
| 67  | `PeriodNavigator` | Secondary | Input        | Going from month to month above a statement or a report.                   | –                  |

## Improve instead of adding

These gaps were better fixed in a component that exists. The first two are done in 0.7.0, and the rest in 0.8.0.

| Component                      | Change                                                                                                                                                             |
| ------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `Menu`                         | Submenus.                                                                                                                                                          |
| `TabBar`                       | A pill look.                                                                                                                                                       |
| `DataTable`                    | Filters in the headings, more rows by button or scrolling, columns to resize, hide and pin, groups, rows in rows, editing, search, saved views, thousands of rows. |
| `Calendar` and the date fields | Marked days with a legend, several days, a period, and your own content in each day.                                                                               |
| `Navbar`                       | Submenus.                                                                                                                                                          |
| `FilterBar`                    | A panel for finer filters.                                                                                                                                         |
| `StatGroup`                    | The change of a figure, and a small chart.                                                                                                                         |
| `DateRangeField`               | Says which preset was chosen, and starts with a saved one.                                                                                                         |
| `Chip`                         | A status look: a dot and plain text.                                                                                                                               |
| `Timeline`                     | Groups by date, more events, horizontal.                                                                                                                           |
| `Combobox`                     | Options under headings.                                                                                                                                            |
| `Textbox`                      | A count of the letters.                                                                                                                                            |

### The charts

Full charts were turned down at first, because libraries exist for them. An app that is to move to this library
has 28 charts, and they are of seven kinds. All seven are built as SVG, and in `CHANGELOG.md`. Zooming, panning, maps, live
streams of data and drawing on a canvas stay out.

| #   | Component      | Kind    | Category | What it is and why                              | Also called |
| --- | -------------- | ------- | -------- | ----------------------------------------------- | ----------- |
| 68  | `LineChart`    | Primary | Charts   | Values over time.                               | AreaChart   |
| 69  | `BarChart`     | Primary | Charts   | Amounts beside each other, and histograms.      | ColumnChart |
| 70  | `PieChart`     | Primary | Charts   | The parts of a whole.                           | DonutChart  |
| 71  | `ScatterChart` | Primary | Charts   | Whether one number goes with another.           | –           |
| 72  | `HeatmapChart` | Primary | Charts   | Weekday by hour. `CalendarHeatmap` is for days. | –           |
| 73  | `RadarChart`   | Primary | Charts   | A few scores as one picture.                    | SpiderChart |
| 74  | `GaugeChart`   | Primary | Charts   | A dial with a needle. `Meter` is the small one. | Speedometer |

## Will not implement

| Name                                                 | Why                                                                                                                                                            |
| ---------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Markdown                                             | Large, and libraries exist for it. `renderMessage` on `Chat` takes your own.                                                                                   |
| Floating Action Button, Speed Dial                   | Tied to one design style. A fixed `IconButton`, with a `Menu` if needed, does the same.                                                                        |
| Transfer List                                        | Takes a lot of room and works badly on phones. `MultiCombobox` does the job.                                                                                   |
| Menubar                                              | A desktop-program pattern that is rare on the web. `Navbar` and `Menu` cover most needs.                                                                       |
| Image List, MediaGallery                             | `Grid` lays out pictures, `Carousel` goes through them, and `ImageViewer` opens them large.                                                                    |
| Portal, No SSR                                       | Helpers, not components. The overlays here already handle layering, and every component renders on the server. `useClickAway` is the hook for a press outside. |
| Hero, HeroBanner                                     | `SectionHeader size="lg"` covers most of it.                                                                                                                   |
| QuestionList                                         | `SectionHeader` above an `Accordion` is already two lines of code.                                                                                             |
| AnnouncementPill                                     | A `Chip` inside a `Link`.                                                                                                                                      |
| BackToTop                                            | A link to the top of the page does the same, without covering content.                                                                                         |
| ActionSheet                                          | Marked deprecated in its own library. Use `Menu` or a bottom `Drawer`.                                                                                         |
| ResponsivePopover                                    | Choose `Popover` or `Drawer` with `useBreakpoint`.                                                                                                             |
| SelectDialog, ViewSettingsDialog, UserSettingsDialog | Specific screens, not building blocks. Use `Dialog` with `List`, `FormField` or `SettingRow`.                                                                  |
| MessageView, MessageViewButton                       | Lists many system messages in large business apps. `Alert` and `List` are enough elsewhere.                                                                    |
| Modals                                               | A way to open dialogs from code, not a component. `Dialog` takes `open`.                                                                                       |
| VariantManagement                                    | The list of saved views itself is specific to large business apps. `DataTable` reports a view and takes it back, with `onViewChange` and `view`.               |
| ProductSwitch                                        | Only useful to a company with many products. `Popover` with `Grid` works.                                                                                      |
| FlexibleColumnLayout, DynamicSideContent             | Specific page layouts. `AppShell`, `Grid` and `Splitter` cover them.                                                                                           |
| BarcodeScannerDialog                                 | Needs the camera and a decoding library, and this library adds no dependencies.                                                                                |

## Already in UIReload

| UIReload                            | MUI                           | UI5                              |
| ----------------------------------- | ----------------------------- | -------------------------------- |
| `Accordion`, `Collapse`             | Accordion                     | Panel                            |
| `Alert`                             | Alert                         | MessageStrip                     |
| `Avatar`                            | Avatar                        | Avatar                           |
| `Box`                               | Box                           | –                                |
| `Button`                            | Button                        | Button                           |
| `Calendar`                          | –                             | Calendar                         |
| `Checkbox`                          | Checkbox                      | CheckBox                         |
| `Chip`                              | Chip                          | Tag, ObjectStatus                |
| `Combobox`                          | Autocomplete                  | ComboBox                         |
| `Container`                         | Container                     | –                                |
| `DateField`                         | –                             | DatePicker                       |
| `Dialog`                            | Dialog, Modal, Backdrop       | Dialog                           |
| `Divider`                           | Divider                       | –                                |
| `Drawer`                            | Drawer                        | –                                |
| `FilterBar`                         | –                             | FilterBar                        |
| `FormField`, `Label`                | –                             | Form, Label                      |
| `Grid`                              | Grid                          | Grid, ResponsiveGridLayout       |
| `Icon` and the icon set             | Icons, Material Icons         | Icon                             |
| `Link`                              | Link                          | Link                             |
| `List`                              | List                          | List                             |
| `Loader`, `Spinner`                 | Progress                      | ProgressIndicator, BusyIndicator |
| `Menu`                              | Menu                          | Menu                             |
| `MetricPanel`                       | –                             | AnalyticalCardHeader             |
| `Navbar`                            | App Bar                       | ShellBar                         |
| `Pagination`                        | Pagination                    | –                                |
| `Popover`                           | Popover, Popper               | Popover                          |
| `RadioGroup`                        | Radio Group                   | RadioButton                      |
| `Select`                            | Select                        | Select                           |
| `Skeleton`                          | Skeleton                      | –                                |
| `Slider`                            | Slider                        | Slider, RangeSlider              |
| `Snackbar`                          | Snackbar                      | Toast                            |
| `Stack`                             | Stack                         | FlexBox                          |
| `Stepper`                           | Stepper                       | –                                |
| `Switch`                            | Switch                        | Switch                           |
| `TabBar`                            | Tabs                          | TabContainer                     |
| `Table`                             | Table                         | Table                            |
| `Text`                              | Typography                    | Text, Title                      |
| `Textbox`                           | Text Field, Textarea Autosize | Input, TextArea                  |
| `Tile`                              | Card, Paper                   | Card                             |
| `ToggleButton`, `ToggleButtonGroup` | Toggle Button                 | ToggleButton, SegmentedButton    |
| `Tooltip`                           | Tooltip                       | –                                |
| `uireload/baseline.css`             | CSS Baseline                  | –                                |
| `colorSchemeScript()`               | InitColorSchemeScript         | –                                |
| `useMediaQuery`                     | useMediaQuery                 | –                                |
