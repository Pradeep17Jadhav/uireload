<!-- Written by `npm run a11y:report`. Do not edit it by hand. -->

# Accessibility report

What the test suite checks for each component. It is read from the tests, the examples and the stylesheets, and
a test fails when it is out of date. It is not a certificate: nobody has audited the library, and no person has
yet gone through it with a screen reader for this report.

## Checked for every component

- **Rules:** each of the 1065 examples is rendered on a server, brought to life in a simulated browser and
  checked with axe-core (`tests/stories-browser.test.tsx`). That covers names, roles, states and labels. The
  exceptions are listed under their component.
- **Colour contrast:** measured between the tokens that go together, in the light, dark and high-contrast schemes
  (`tests/contrast.test.ts`). A theme of your own needs its own check.
- **Size of targets:** control heights stay at 24 px or more (`tests/target-size.test.ts`).
- **Less motion:** durations come from tokens that go to almost nothing when people ask for less motion.

## Not checked by a test

- What NVDA, JAWS, VoiceOver and TalkBack say.
- Zoom, and text spacing that a user sets.
- Whether your own labels and texts make sense.

## By component

**Keyboard** and **Focus** count the component's own tests that press keys, and that check where the focus is. A
dash means that there is no test of that kind. A component with nothing to operate needs none. **High contrast** says
whether its stylesheet has rules for forced colours, such as in Windows High Contrast.

| Component                                   | Examples | Keyboard | Focus | Right-to-left test | High contrast |
| ------------------------------------------- | -------- | -------- | ----- | ------------------ | ------------- |
| [Accordion](#accordion)                     | 14       | 4        | 3     | Yes                | Yes           |
| [ActionCard](#action-card)                  | 6        | –        | –     | –                  | Yes           |
| [Alert](#alert)                             | 15       | –        | –     | Yes                | Yes           |
| [AppShell](#app-shell)                      | 4        | 1        | 1     | –                  | –             |
| [Avatar](#avatar)                           | 16       | 3        | 2     | Yes                | Yes           |
| [AvatarGroup](#avatar-group)                | 5        | –        | –     | –                  | –             |
| [Badge](#badge)                             | 7        | –        | –     | –                  | Yes           |
| [BarChart](#bar-chart)                      | 11       | 2        | –     | –                  | –             |
| [BarList](#bar-list)                        | 7        | –        | –     | –                  | Yes           |
| [BottomNav](#bottom-nav)                    | 6        | –        | –     | –                  | Yes           |
| [Box](#box)                                 | 1        | –        | –     | –                  | –             |
| [Breadcrumbs](#breadcrumbs)                 | 7        | –        | 1     | –                  | Yes           |
| [BreakdownBar](#breakdown-bar)              | 4        | –        | –     | –                  | Yes           |
| [Button](#button)                           | 11       | 4        | 1     | Yes                | –             |
| [ButtonGroup](#button-group)                | 8        | –        | –     | –                  | –             |
| [Calendar](#calendar)                       | 11       | 3        | 4     | –                  | Yes           |
| [CalendarHeatmap](#calendar-heatmap)        | 7        | 3        | –     | –                  | Yes           |
| [CallToAction](#call-to-action)             | 5        | –        | –     | –                  | Yes           |
| [Callout](#callout)                         | 5        | –        | –     | –                  | Yes           |
| [Carousel](#carousel)                       | 6        | 5        | 1     | Yes                | Yes           |
| [CascadeSelect](#cascade-select)            | 9        | 3        | 3     | Yes                | Yes           |
| [Chat](#chat)                               | 12       | –        | –     | –                  | Yes           |
| [ChatComposer](#chat-composer)              | 10       | 1        | 1     | –                  | Yes           |
| [CheckList](#check-list)                    | 5        | –        | –     | –                  | Yes           |
| [Checkbox](#checkbox)                       | 13       | 4        | 2     | Yes                | Yes           |
| [CheckboxGroup](#checkbox-group)            | 8        | 1        | 1     | –                  | Yes           |
| [Chip](#chip)                               | 16       | 6        | 4     | Yes                | Yes           |
| [Collapse](#collapse)                       | 2        | –        | –     | –                  | –             |
| [ColorPicker](#color-picker)                | 7        | 5        | 1     | –                  | Yes           |
| [Combobox](#combobox)                       | 5        | 7        | –     | –                  | Yes           |
| [CommandPalette](#command-palette)          | 10       | 7        | 1     | –                  | Yes           |
| [ConfirmDialog](#confirm-dialog)            | 6        | 3        | 1     | –                  | –             |
| [ConfirmPopover](#confirm-popover)          | 6        | 6        | 4     | –                  | –             |
| [Container](#container)                     | 2        | –        | –     | –                  | –             |
| [CopyButton](#copy-button)                  | 6        | 4        | –     | –                  | –             |
| [Countdown](#countdown)                     | 9        | –        | –     | –                  | Yes           |
| [DataTable](#data-table)                    | 20       | 17       | 8     | Yes                | Yes           |
| [DateField](#date-field)                    | 9        | 11       | 3     | –                  | –             |
| [DateRangeField](#date-range-field)         | 10       | 7        | –     | –                  | Yes           |
| [DateTimeField](#date-time-field)           | 8        | 3        | 2     | –                  | Yes           |
| [Dialog](#dialog)                           | 12       | 10       | 7     | Yes                | Yes           |
| [Divider](#divider)                         | 12       | –        | –     | Yes                | Yes           |
| [Drawer](#drawer)                           | 12       | 6        | 4     | Yes                | Yes           |
| [EditableText](#editable-text)              | 8        | 3        | 3     | –                  | Yes           |
| [EmptyState](#empty-state)                  | 6        | –        | –     | –                  | –             |
| [ErrorBoundary](#error-boundary)            | 7        | –        | –     | –                  | –             |
| [ExpandableText](#expandable-text)          | 4        | –        | 1     | –                  | –             |
| [FeatureList](#feature-list)                | 5        | –        | –     | –                  | –             |
| [FileUpload](#file-upload)                  | 8        | –        | –     | –                  | Yes           |
| [FilterBar](#filter-bar)                    | 6        | –        | –     | –                  | Yes           |
| [FormField, Label, HelperText](#form-field) | 3        | –        | –     | –                  | –             |
| [GaugeChart](#gauge-chart)                  | 7        | –        | –     | –                  | Yes           |
| [Grid](#grid)                               | 4        | –        | –     | –                  | –             |
| [HeatmapChart](#heatmap-chart)              | 7        | 2        | –     | –                  | Yes           |
| [Icon](#icon)                               | 1        | –        | –     | –                  | –             |
| [IconButton](#icon-button)                  | 7        | 1        | 1     | Yes                | –             |
| [ImageViewer](#image-viewer)                | 8        | 5        | 1     | –                  | Yes           |
| [Kbd](#kbd)                                 | 5        | –        | –     | –                  | –             |
| [KeyValueList](#key-value-list)             | 5        | –        | –     | –                  | –             |
| [LineChart](#line-chart)                    | 11       | 3        | –     | –                  | Yes           |
| [Link](#link)                               | 11       | 2        | 2     | Yes                | Yes           |
| [List](#list)                               | 3        | 1        | 1     | –                  | Yes           |
| [Loader](#loader)                           | 13       | –        | –     | Yes                | Yes           |
| [LoadingOverlay](#loading-overlay)          | 7        | 1        | 2     | –                  | Yes           |
| [MediaFeature](#media-feature)              | 3        | –        | –     | –                  | –             |
| [MentionField](#mention-field)              | 7        | 3        | 1     | –                  | Yes           |
| [Menu](#menu)                               | 15       | 23       | 19    | Yes                | Yes           |
| [Meter](#meter)                             | 8        | –        | –     | –                  | Yes           |
| [MetricPanel](#metric-panel)                | 6        | –        | –     | –                  | Yes           |
| [MonthPicker](#month-picker)                | 3        | –        | –     | –                  | –             |
| [MultiCombobox](#multi-combobox)            | 9        | 4        | –     | –                  | Yes           |
| [Navbar](#navbar)                           | 17       | 5        | 4     | Yes                | Yes           |
| [NotificationList](#notification-list)      | 5        | –        | 1     | –                  | Yes           |
| [NumberField](#number-field)                | 8        | 7        | –     | –                  | –             |
| [OneTimeCodeField](#one-time-code-field)    | 8        | 1        | –     | –                  | Yes           |
| [PageFooter](#page-footer)                  | 4        | –        | –     | –                  | –             |
| [PageHeader](#page-header)                  | 5        | –        | –     | –                  | –             |
| [Pagination](#pagination)                   | 20       | –        | –     | Yes                | Yes           |
| [PasswordField](#password-field)            | 7        | 2        | –     | –                  | Yes           |
| [PeriodNavigator](#period-navigator)        | 7        | 3        | –     | –                  | –             |
| [PieChart](#pie-chart)                      | 8        | 1        | –     | –                  | –             |
| [Popover](#popover)                         | 11       | 8        | 5     | Yes                | Yes           |
| [PresetSlider](#preset-slider)              | 4        | 1        | –     | –                  | –             |
| [PricingCard](#pricing-card)                | 4        | –        | –     | –                  | Yes           |
| [ProgressRing](#progress-ring)              | 6        | –        | –     | –                  | Yes           |
| [QRCode](#qr-code)                          | 8        | –        | –     | –                  | –             |
| [RadarChart](#radar-chart)                  | 6        | 1        | –     | –                  | –             |
| [RadioGroup](#radio-group)                  | 19       | 14       | 6     | Yes                | Yes           |
| [Rating](#rating)                           | 6        | 3        | 1     | Yes                | Yes           |
| [RecordCard](#record-card)                  | 7        | –        | –     | –                  | Yes           |
| [ScatterChart](#scatter-chart)              | 8        | 1        | –     | –                  | –             |
| [SearchField](#search-field)                | 7        | 3        | 2     | –                  | Yes           |
| [SectionHeader](#section-header)            | 5        | –        | –     | –                  | –             |
| [Select](#select)                           | 19       | 29       | 18    | Yes                | Yes           |
| [SettingRow](#setting-row)                  | 5        | –        | –     | –                  | –             |
| [SideNav](#side-nav)                        | 6        | 1        | –     | –                  | Yes           |
| [Skeleton](#skeleton)                       | 12       | –        | –     | Yes                | Yes           |
| [Slider](#slider)                           | 19       | 19       | 3     | Yes                | Yes           |
| [Snackbar](#snackbar)                       | 10       | 3        | –     | Yes                | Yes           |
| [Sparkline](#sparkline)                     | 9        | 1        | –     | –                  | Yes           |
| [Spinner](#spinner)                         | 12       | –        | –     | Yes                | Yes           |
| [SplitButton](#split-button)                | 6        | 1        | 2     | –                  | –             |
| [Splitter](#splitter)                       | 4        | 6        | –     | Yes                | Yes           |
| [Stack](#stack)                             | 3        | –        | –     | –                  | –             |
| [StatGroup](#stat-group)                    | 9        | –        | –     | –                  | Yes           |
| [StepCards](#step-cards)                    | 5        | –        | –     | –                  | Yes           |
| [Stepper](#stepper)                         | 17       | 1        | 1     | Yes                | Yes           |
| [Switch](#switch)                           | 17       | 5        | 4     | Yes                | Yes           |
| [TabBar](#tab-bar)                          | 19       | 18       | 10    | Yes                | Yes           |
| [Table](#table)                             | 3        | –        | –     | –                  | Yes           |
| [TableOfContents](#table-of-contents)       | 4        | –        | –     | –                  | Yes           |
| [Text](#text)                               | 11       | –        | –     | Yes                | –             |
| [Textbox](#textbox)                         | 27       | 4        | 4     | Yes                | Yes           |
| [ThemeSwitch](#theme-switch)                | 4        | –        | –     | –                  | –             |
| [Tile](#tile)                               | 14       | 2        | 1     | Yes                | Yes           |
| [TimeField](#time-field)                    | 9        | 7        | 2     | Yes                | Yes           |
| [Timeline](#timeline)                       | 7        | –        | –     | –                  | Yes           |
| [Toaster](#toaster)                         | 6        | 1        | 1     | –                  | Yes           |
| [ToggleButton](#toggle-button)              | 5        | 1        | –     | Yes                | Yes           |
| [ToggleButtonGroup](#toggle-button-group)   | 7        | 9        | 4     | Yes                | Yes           |
| [Toolbar](#toolbar)                         | 5        | 4        | 4     | Yes                | Yes           |
| [Tooltip](#tooltip)                         | 11       | 3        | –     | Yes                | Yes           |
| [Tour](#tour)                               | 6        | 4        | 2     | –                  | Yes           |
| [Transition](#transition)                   | 7        | –        | –     | –                  | –             |
| [Tree](#tree)                               | 8        | 9        | 5     | Yes                | Yes           |
| [TreeSelect](#tree-select)                  | 9        | 6        | 3     | –                  | Yes           |
| [TrendValue](#trend-value)                  | 9        | –        | –     | –                  | Yes           |
| [UserMenu](#user-menu)                      | 4        | 1        | 3     | –                  | –             |
| [Wizard](#wizard)                           | 5        | –        | 2     | –                  | –             |

<a id="accordion"></a>

### Accordion

Roles, keys and known gaps are in its [README](../src/components/accordion/README.md).

Tested with keys:

- toggles on Enter
- toggles on Space
- puts every enabled header in the natural tab sequence, with no roving tabindex
- steps past a disabled header

<a id="action-card"></a>

### ActionCard

Roles, keys and known gaps are in its [README](../src/components/action-card/README.md).

No test presses keys.

<a id="alert"></a>

### Alert

Roles, keys and known gaps are in its [README](../src/components/alert/README.md).

No test presses keys.

<a id="app-shell"></a>

### AppShell

Roles, keys and known gaps are in its [README](../src/components/app-shell/README.md).

Tested with keys:

- skips to the page

<a id="avatar"></a>

### Avatar

Roles, keys and known gaps are in its [README](../src/components/avatar/README.md).

Tested with keys:

- has no tab stop by default
- activates with Space and Enter, natively
- is skipped by Tab when disabled

<a id="avatar-group"></a>

### AvatarGroup

Roles, keys and known gaps are in its [README](../src/components/avatar-group/README.md).

No test presses keys.

<a id="badge"></a>

### Badge

Roles, keys and known gaps are in its [README](../src/components/badge/README.md).

No test presses keys.

<a id="bar-chart"></a>

### BarChart

Roles, keys and known gaps are in its [README](../src/components/bar-chart/README.md).

Tested with keys:

- goes up and down through lying bars
- adds the detail of a label to what is read out

<a id="bar-list"></a>

### BarList

Roles, keys and known gaps are in its [README](../src/components/bar-list/README.md).

No test presses keys.

<a id="bottom-nav"></a>

### BottomNav

Roles, keys and known gaps are in its [README](../src/components/bottom-nav/README.md).

No test presses keys.

<a id="box"></a>

### Box

Roles, keys and known gaps are in its [README](../src/components/box/README.md).

No test presses keys.

<a id="breadcrumbs"></a>

### Breadcrumbs

Roles, keys and known gaps are in its [README](../src/components/breadcrumbs/README.md).

No test presses keys.

<a id="breakdown-bar"></a>

### BreakdownBar

Roles, keys and known gaps are in its [README](../src/components/breakdown-bar/README.md).

No test presses keys.

<a id="button"></a>

### Button

Roles, keys and known gaps are in its [README](../src/components/button/README.md).

Tested with keys:

- gives a non-interactive root button semantics and keyboard activation
- fires onClick on Enter
- fires onClick on Space
- is not reachable by keyboard

<a id="button-group"></a>

### ButtonGroup

Roles, keys and known gaps are in its [README](../src/components/button-group/README.md).

No test presses keys.

<a id="calendar"></a>

### Calendar

Roles, keys and known gaps are in its [README](../src/components/calendar/README.md).

Tested with keys:

- moves by keyboard: arrows, Page keys, Home/End, then selects
- moves through months and years by keyboard
- goes to the next page of years, and to the same month of another year

<a id="calendar-heatmap"></a>

### CalendarHeatmap

Roles, keys and known gaps are in its [README](../src/components/calendar-heatmap/README.md).

Tested with keys:

- moves through the days with the arrow keys, and says each one
- calls `onDayClick` with the day, from the pointer and from the keyboard
- goes nowhere when the range is empty

<a id="call-to-action"></a>

### CallToAction

Roles, keys and known gaps are in its [README](../src/components/call-to-action/README.md).

No test presses keys.

<a id="callout"></a>

### Callout

Roles, keys and known gaps are in its [README](../src/components/callout/README.md).

No test presses keys.

<a id="carousel"></a>

### Carousel

Roles, keys and known gaps are in its [README](../src/components/carousel/README.md).

Tested with keys:

- moves with the arrows and stops at the ends
- goes around when it loops, and by more than one
- follows the arrow keys on the row, and leaves those in a slide alone
- plays, and waits while someone is in it
- writes the position in place of the dots, and keeps the words from being read twice

<a id="cascade-select"></a>

### CascadeSelect

Roles, keys and known gaps are in its [README](../src/components/cascade-select/README.md).

Tested with keys:

- works with the keyboard
- goes the other way in a language from the right
- finds a path by any of its words

<a id="chat"></a>

### Chat

Roles, keys and known gaps are in its [README](../src/components/chat/README.md).

No test presses keys.

<a id="chat-composer"></a>

### ChatComposer

Roles, keys and known gaps are in its [README](../src/components/chat-composer/README.md).

Tested with keys:

- does not send the Enter that accepts a composed word

<a id="check-list"></a>

### CheckList

Roles, keys and known gaps are in its [README](../src/components/check-list/README.md).

No test presses keys.

<a id="checkbox"></a>

### Checkbox

Roles, keys and known gaps are in its [README](../src/components/checkbox/README.md).

Tested with keys:

- toggles with Space, natively
- does not toggle with Enter, unlike a div-based checkbox
- is reachable by Tab
- is skipped by Tab when disabled

<a id="checkbox-group"></a>

### CheckboxGroup

Roles, keys and known gaps are in its [README](../src/components/checkbox-group/README.md).

Tested with keys:

- is a tab stop for each box, and takes a press on a card

<a id="chip"></a>

### Chip

Roles, keys and known gaps are in its [README](../src/components/chip/README.md).

Tested with keys:

- is not focusable when static
- is focusable when activatable
- activates with Space and Enter, natively
- is skipped by Tab when disabled
- is one tab stop, for the remove control only
- forwards both with intent %s

<a id="collapse"></a>

### Collapse

Roles, keys and known gaps are in its [README](../src/components/collapse/README.md).

No test presses keys.

<a id="color-picker"></a>

### ColorPicker

Roles, keys and known gaps are in its [README](../src/components/color-picker/README.md).

Tested with keys:

- says its colour, opens on the area, and gives focus back
- keeps the hue of a colour that has gone black
- keeps the colour of a drag that Escape ends
- takes typed text when it is a colour, and forgets it when it is not
- waits for a controlled colour, and starts empty

<a id="combobox"></a>

### Combobox

Roles, keys and known gaps are in its [README](../src/components/combobox/README.md).

Tested with keys:

- filters as you type, ignoring case and accents, and picks with Enter
- moves with the arrows and skips disabled options
- clears with Escape when closed and with the clear button
- opens on focus when asked, and caps the menu height
- ignores Enter while an input method is composing
- keeps the value on Escape when it cannot be changed
- sends free text as it was typed

<a id="command-palette"></a>

### CommandPalette

Roles, keys and known gaps are in its [README](../src/components/command-palette/README.md).

Tested with keys:

- opens and closes with its key, and gives the cursor to the field
- moves with the arrows, past the ends and over what is disabled
- makes the keys of the items work on the page when asked to
- goes along the row with the arrow keys, and back to the item
- leaves the arrow keys to the text until its end
- leaves a shortcut to the browser when its item has nothing to do
- opens with the key of hotkey, and with none for null

<a id="confirm-dialog"></a>

### ConfirmDialog

Roles, keys and known gaps are in its [README](../src/components/confirm-dialog/README.md).

Tested with keys:

- says how it was cancelled
- stays open and busy until a promise settles
- waits for the text it asks for

<a id="confirm-popover"></a>

### ConfirmPopover

Roles, keys and known gaps are in its [README](../src/components/confirm-popover/README.md).

Tested with keys:

- asks beside its button, confirms, closes and gives the focus back
- starts on Cancel for a danger, and keeps the focus inside
- says how it was cancelled
- waits for a promise, and says when it failed
- closes alone in a dialog
- opens with the error when a step without a question fails

<a id="container"></a>

### Container

Roles, keys and known gaps are in its [README](../src/components/container/README.md).

No test presses keys.

<a id="copy-button"></a>

### CopyButton

Roles, keys and known gaps are in its [README](../src/components/copy-button/README.md).

Tested with keys:

- copies, says so, and goes back to how it was
- asks a function for the text when it is pressed
- reports that it could not
- shows the text beside the button, and can be disabled

<a id="countdown"></a>

### Countdown

Roles, keys and known gaps are in its [README](../src/components/countdown/README.md).

No test presses keys.

<a id="data-table"></a>

### DataTable

Roles, keys and known gaps are in its [README](../src/components/data-table/README.md).

Tested with keys:

- adds a column with Shift, numbers them, and drops back to one without it
- takes every row between two presses with Shift
- starts with Enter, saves with Enter, and goes to the cell below
- starts with what is typed, and Escape leaves the value
- goes to the next cell that can be edited with Tab, without saving what did not change
- keeps the field open while the value is wrong
- waits for the server, and shows what it says when it refuses
- chooses from the values that are there
- has one stop in the tab order, and follows the arrow keys
- goes the other way in a right-to-left page
- goes into a cell with Enter and out with Escape
- draws only some, says how many there are, and reaches the last one
- opens a row from the mouse and the keyboard, but not from a control in it
- filters by text, says so over the table, and takes it off again
- changes the width of a column with the arrow keys
- moves a row within all rows, from any page
- moves a column, and a hidden one keeps its place

<a id="date-field"></a>

### DateField

Roles, keys and known gaps are in its [README](../src/components/date-field/README.md).

Tested with keys:

- reports ISO as soon as typed text is a complete date
- flags text that is not a date on blur, and says how to fix it
- rejects out-of-range dates
- opens a calendar on the button, picks, closes and returns focus
- opens with Alt+ArrowDown and closes with Escape
- shows and types month names, reporting YYYY-MM
- does not judge text nobody typed
- accepts a month whose first day is before the minimum
- moves in the calendar from the day that has focus
- does not commit on the Enter that accepts composed text
- tells of bad text once, and of the end of it

<a id="date-range-field"></a>

### DateRangeField

Roles, keys and known gaps are in its [README](../src/components/date-range-field/README.md).

Tested with keys:

- reports a typed range only when it is whole
- explains a range the wrong way round and does not report it
- throws away half a choice when it is closed
- allows every day of the last month when max is a month
- does not commit on the Enter that accepts composed text
- tells of text that is no date once it is left, and of the end of it
- says nothing while the dates can be used

<a id="date-time-field"></a>

### DateTimeField

Roles, keys and known gaps are in its [README](../src/components/date-time-field/README.md).

Tested with keys:

- reads %s
- explains text it cannot read, and a moment outside the limits
- clears text that is not a value too, and has no button where nothing can be changed

<a id="dialog"></a>

### Dialog

Roles, keys and known gaps are in its [README](../src/components/dialog/README.md).

Tested with keys:

- keeps Tab inside the dialog
- restores focus to the trigger when it closes
- leaves focus alone when restoreFocus is false
- closes on Escape
- reports why it closed
- stays open when closeOnEscape is false
- closes exactly once per Escape
- stays controlled when `open` is provided
- lets a consumer veto a close by staying controlled
- operates inside an RTL subtree

<a id="divider"></a>

### Divider

Roles, keys and known gaps are in its [README](../src/components/divider/README.md).

No test presses keys.

<a id="drawer"></a>

### Drawer

Roles, keys and known gaps are in its [README](../src/components/drawer/README.md).

Tested with keys:

- dismisses with Escape
- stays open when controlled, and only reports
- closes itself when uncontrolled
- leaves the caret alone when it renders again
- answers Escape without a modal only when focus is inside
- keeps Escape from closing it when asked to, modal %s

<a id="editable-text"></a>

### EditableText

Roles, keys and known gaps are in its [README](../src/components/editable-text/README.md).

Tested with keys:

- puts the old text back with Escape, and reports nothing when nothing changed
- breaks lines with Enter in a longer text, and saves with Ctrl and Enter
- waits for a double press, or for the pencil

<a id="empty-state"></a>

### EmptyState

Roles, keys and known gaps are in its [README](../src/components/empty-state/README.md).

No test presses keys.

<a id="error-boundary"></a>

### ErrorBoundary

Roles, keys and known gaps are in its [README](../src/components/error-boundary/README.md).

No test presses keys.

<a id="expandable-text"></a>

### ExpandableText

Roles, keys and known gaps are in its [README](../src/components/expandable-text/README.md).

No test presses keys.

<a id="feature-list"></a>

### FeatureList

Roles, keys and known gaps are in its [README](../src/components/feature-list/README.md).

No test presses keys.

<a id="file-upload"></a>

### FileUpload

Roles, keys and known gaps are in its [README](../src/components/file-upload/README.md).

No test presses keys.

<a id="filter-bar"></a>

### FilterBar

Roles, keys and known gaps are in its [README](../src/components/filter-bar/README.md).

No test presses keys.

<a id="form-field"></a>

### FormField, Label, HelperText

Roles, keys and known gaps are in its [README](../src/components/form-field/README.md).

No test presses keys.

<a id="gauge-chart"></a>

### GaugeChart

Roles, keys and known gaps are in its [README](../src/components/gauge-chart/README.md).

No test presses keys.

<a id="grid"></a>

### Grid

Roles, keys and known gaps are in its [README](../src/components/grid/README.md).

No test presses keys.

<a id="heatmap-chart"></a>

### HeatmapChart

Roles, keys and known gaps are in its [README](../src/components/heatmap-chart/README.md).

Tested with keys:

- goes through the squares in two directions, and stays inside
- writes the numbers of the cells once, not again for each cell the pointer goes over

<a id="icon"></a>

### Icon

Roles, keys and known gaps are in its [README](../src/components/icon/README.md).

No test presses keys.

<a id="icon-button"></a>

### IconButton

Roles, keys and known gaps are in its [README](../src/components/icon-button/README.md).

Tested with keys:

- is reachable and activatable by keyboard

<a id="image-viewer"></a>

### ImageViewer

Roles, keys and known gaps are in its [README](../src/components/image-viewer/README.md).

Tested with keys:

- opens the picture that was pressed, and gives the focus back
- goes through the set with keys and buttons, and around its end
- stops at the ends without a loop
- zooms, turns, mirrors and goes back, and starts the next picture afresh
- zooms by zoomStep, up to maxZoom

<a id="kbd"></a>

### Kbd

Roles, keys and known gaps are in its [README](../src/components/kbd/README.md).

No test presses keys.

<a id="key-value-list"></a>

### KeyValueList

Roles, keys and known gaps are in its [README](../src/components/key-value-list/README.md).

No test presses keys.

<a id="line-chart"></a>

### LineChart

Roles, keys and known gaps are in its [README](../src/components/line-chart/README.md).

Tested with keys:

- goes through the values with the arrow keys and reads them out
- places dates by the time between them, in the time zone given
- writes the values of the right axis its own way

<a id="link"></a>

### Link

Roles, keys and known gaps are in its [README](../src/components/link/README.md).

Tested with keys:

- is focusable and reachable by Tab
- stays focusable, so a keyboard user can discover it

<a id="list"></a>

### List

Roles, keys and known gaps are in its [README](../src/components/list/README.md).

Tested with keys:

- moves an item with the arrow keys on its handle, keeps the focus and says so

<a id="loader"></a>

### Loader

Roles, keys and known gaps are in its [README](../src/components/loader/README.md).

No test presses keys.

<a id="loading-overlay"></a>

### LoadingOverlay

Roles, keys and known gaps are in its [README](../src/components/loading-overlay/README.md).

Tested with keys:

- covers the page, holds the focus, and can be cancelled

<a id="media-feature"></a>

### MediaFeature

Roles, keys and known gaps are in its [README](../src/components/media-feature/README.md).

No test presses keys.

<a id="mention-field"></a>

### MentionField

Roles, keys and known gaps are in its [README](../src/components/mention-field/README.md).

Tested with keys:

- offers people after the sign, and puts the chosen one in the text
- closes with Escape and leaves the text
- takes a whole mention away with one Backspace

<a id="menu"></a>

### Menu

Roles, keys and known gaps are in its [README](../src/components/menu/README.md).

Tested with keys:

- is still reachable with the Down arrow
- returns focus to the trigger after %s
- moves to the next item on ArrowDown
- moves to the previous item on ArrowUp
- wraps from the last item to the first
- jumps to the first item on Home
- jumps to the last item on End
- skips a separator when moving with the arrows
- activates the focused item on Enter
- activates the focused item on Space
- does not scroll the page when Space activates a row
- ignores ArrowDown on a modifier combination
- moves focus to the item starting with the typed character
- cycles through items sharing a first character
- does not treat a named key as a typeahead character
- still calls the consumer's onKeyDown after handling a key itself
- calls the consumer's onKeyDown exactly once per key
- keeps the menu operable when activation is vetoed by the consumer
- renders and remains operable under the high-contrast scheme
- opens towards the submenu and goes back with the arrows, and mirrors them
- closes one level with Escape, and every level after an action
- names a group by its heading and skips it with the arrows
- finds a letter with an accent by the plain letter

<a id="meter"></a>

### Meter

Roles, keys and known gaps are in its [README](../src/components/meter/README.md).

No test presses keys.

<a id="metric-panel"></a>

### MetricPanel

Roles, keys and known gaps are in its [README](../src/components/metric-panel/README.md).

No test presses keys.

<a id="month-picker"></a>

### MonthPicker

Roles, keys and known gaps are in its [README](../src/components/month-picker/README.md).

No test presses keys.

<a id="multi-combobox"></a>

### MultiCombobox

Roles, keys and known gaps are in its [README](../src/components/multi-combobox/README.md).

Tested with keys:

- filters while typing, by label and description, and Enter takes the match
- tells why the typed text changed, as Combobox does
- skips disabled options with the arrow keys
- removes with the chip's button, Backspace and the clear button

<a id="navbar"></a>

### Navbar

Roles, keys and known gaps are in its [README](../src/components/navbar/README.md).

Tested with keys:

- moves through the links with Tab, in order
- activates a link on Enter
- closes on Escape and gives focus back to the toggle
- opens them at a press, and closes with Escape and a press outside
- keeps the links of a closed item in the page, out of reach

<a id="notification-list"></a>

### NotificationList

Roles, keys and known gaps are in its [README](../src/components/notification-list/README.md).

No test presses keys.

<a id="number-field"></a>

### NumberField

Roles, keys and known gaps are in its [README](../src/components/number-field/README.md).

Tested with keys:

- steps with the keyboard and stops at the limits
- does not drift with a decimal step
- writes the format, and shows a plain number while in use
- brings a typed number into range on leaving
- says what is wrong when it does not clamp or cannot read the text
- does nothing when it is read only
- does not commit on the Enter that accepts composed text

<a id="one-time-code-field"></a>

### OneTimeCodeField

Roles, keys and known gaps are in its [README](../src/components/one-time-code-field/README.md).

Tested with keys:

- keeps the active box on the one that Backspace empties

<a id="page-footer"></a>

### PageFooter

Roles, keys and known gaps are in its [README](../src/components/page-footer/README.md).

No test presses keys.

<a id="page-header"></a>

### PageHeader

Roles, keys and known gaps are in its [README](../src/components/page-header/README.md).

No test presses keys.

<a id="pagination"></a>

### Pagination

Roles, keys and known gaps are in its [README](../src/components/pagination/README.md).

No test presses keys.

<a id="password-field"></a>

### PasswordField

Roles, keys and known gaps are in its [README](../src/components/password-field/README.md).

Tested with keys:

- warns about caps lock
- says nothing about Caps Lock with capsLockWarning={false}

<a id="period-navigator"></a>

### PeriodNavigator

Roles, keys and known gaps are in its [README](../src/components/period-navigator/README.md).

Tested with keys:

- goes to the next and the previous month
- knows where the next %s starts and ends
- goes back to the period of today

<a id="pie-chart"></a>

### PieChart

Roles, keys and known gaps are in its [README](../src/components/pie-chart/README.md).

Tested with keys:

- goes from slice to slice and dims the others

<a id="popover"></a>

### Popover

Roles, keys and known gaps are in its [README](../src/components/popover/README.md).

Tested with keys:

- stays controlled when `open` is provided
- closes on Escape when uncontrolled
- reports why it closed
- stays open when closeOnEscape is false
- keeps Tab inside itself when modal
- restores focus when it closes
- renders inside an RTL subtree and closes there
- returns focus to the anchor on Escape without a modal

<a id="preset-slider"></a>

### PresetSlider

Roles, keys and known gaps are in its [README](../src/components/preset-slider/README.md).

Tested with keys:

- keeps the slider, the number and the presets together

<a id="pricing-card"></a>

### PricingCard

Roles, keys and known gaps are in its [README](../src/components/pricing-card/README.md).

No test presses keys.

<a id="progress-ring"></a>

### ProgressRing

Roles, keys and known gaps are in its [README](../src/components/progress-ring/README.md).

No test presses keys.

<a id="qr-code"></a>

### QRCode

Roles, keys and known gaps are in its [README](../src/components/qr-code/README.md).

No test presses keys.

<a id="radar-chart"></a>

### RadarChart

Roles, keys and known gaps are in its [README](../src/components/radar-chart/README.md).

Tested with keys:

- reads out every score in its name, and one label at a time with the arrow keys

<a id="radio-group"></a>

### RadioGroup

Roles, keys and known gaps are in its [README](../src/components/radio-group/README.md).

Tested with keys:

- is a single tab stop
- puts the tab stop on the selected option, not the first
- moves selection and focus together with ArrowDown
- moves backwards with ArrowUp
- wraps at both ends, because a radio group is a closed cycle
- jumps to the ends with Home and End
- skips disabled options
- skips disabled options at the ends too
- does nothing when every option is disabled
- accepts both arrow axes regardless of orientation
- leaves Tab alone, so focus is not trapped
- moves the right way in RTL, where Right is backwards
- stays reachable when the selected option is disabled
- leaves the typing and the keys of a nested field alone

<a id="rating"></a>

### Rating

Roles, keys and known gaps are in its [README](../src/components/rating/README.md).

Tested with keys:

- follows the keyboard
- keeps a rating that cannot be cleared
- does nothing while disabled

<a id="record-card"></a>

### RecordCard

Roles, keys and known gaps are in its [README](../src/components/record-card/README.md).

No test presses keys.

<a id="scatter-chart"></a>

### ScatterChart

Roles, keys and known gaps are in its [README](../src/components/scatter-chart/README.md).

Tested with keys:

- goes through the points from left to right

<a id="search-field"></a>

### SearchField

Roles, keys and known gaps are in its [README](../src/components/search-field/README.md).

Tested with keys:

- reports typing and searches on Enter
- waits for a pause when searchDelay is set, and Enter skips the wait
- takes the focus on its shortcut, but not while someone is typing

<a id="section-header"></a>

### SectionHeader

Roles, keys and known gaps are in its [README](../src/components/section-header/README.md).

No test presses keys.

<a id="select"></a>

### Select

Roles, keys and known gaps are in its [README](../src/components/select/README.md).

Tested with keys:

- uses the native disabled attribute, so it leaves the tab order
- skips a disabled option when arrowing
- skips a disabled option when typeaheading onto it
- opens with Space and Enter
- opens the list on an arrow key without changing the value
- highlights the option after the selection when opened with an arrow
- jumps to the first and last option with Home and End, without committing
- commits a typeahead selection
- opens with F4 and with Alt+ArrowDown
- typeaheads to an option without opening
- does nothing on a keypress when disabled
- moves the highlight with the arrow keys without changing the value
- marks the highlighted option distinctly from the selected one
- commits with Enter and closes
- commits with Space and closes
- returns focus to the trigger after committing
- closes on Escape without changing the selection
- closes on Tab rather than trapping focus
- closes from the trigger on Tab and lets focus move on
- jumps to the first and last option with Home and End
- does not wrap at the ends
- typeaheads to an option while open, without closing
- operates inside an RTL subtree
- only moves the highlight while typing in the open list
- steps over a disabled option
- empties the field with the button and with Backspace
- chooses all that can be chosen, with the button and the keyboard
- does not report a blur when the focus goes into its own list
- finds a letter with an accent by the plain letter

<a id="setting-row"></a>

### SettingRow

Roles, keys and known gaps are in its [README](../src/components/setting-row/README.md).

No test presses keys.

<a id="side-nav"></a>

### SideNav

Roles, keys and known gaps are in its [README](../src/components/side-nav/README.md).

Tested with keys:

- collapses to icons, keeps the names, and opens children beside it

<a id="skeleton"></a>

### Skeleton

Roles, keys and known gaps are in its [README](../src/components/skeleton/README.md).

No test presses keys.

<a id="slider"></a>

### Slider

Roles, keys and known gaps are in its [README](../src/components/slider/README.md).

Tested with keys:

- snaps to the step grid
- moves by one step with the arrows
- moves with the other arrow axis too, like a native range input
- accepts plus and minus
- resets to the value from before the interaction on Escape
- is reachable by Tab
- makes every thumb a tab stop
- is skipped by Tab when disabled
- moves only the focused thumb
- reports each arrow press
- stays controlled when value is provided
- works controlled by external state
- reports a commit separately from a change
- runs the consumer handler first
- works in an RTL subtree
- measures from the right edge in a right-to-left page
- does not report the same value again while a drag stays on one step
- restores on Escape the value the thumb had when it was reached
- answers its own keys whatever the id of the field is

<a id="snackbar"></a>

### Snackbar

Roles, keys and known gaps are in its [README](../src/components/snackbar/README.md).

Tested with keys:

- dismisses with Escape, without stealing it from a dialog behind
- ignores other keys
- reports a reason once, even when the timer and a key land together

<a id="sparkline"></a>

### Sparkline

Roles, keys and known gaps are in its [README](../src/components/sparkline/README.md).

Tested with keys:

- goes through its values with the arrow keys

<a id="spinner"></a>

### Spinner

Roles, keys and known gaps are in its [README](../src/components/spinner/README.md).

No test presses keys.

<a id="split-button"></a>

### SplitButton

Roles, keys and known gaps are in its [README](../src/components/split-button/README.md).

Tested with keys:

- opens from the main half with Alt and an arrow, and at the end with the up arrow

<a id="splitter"></a>

### Splitter

Roles, keys and known gaps are in its [README](../src/components/splitter/README.md).

Tested with keys:

- mirrors right to left, and turns on its side
- moves with the keyboard, and closes and opens with Enter
- goes back on a double press
- keeps controlled sizes, and does nothing while disabled
- stops while disabled
- stays closed when a key pushes a closed panel further

<a id="stack"></a>

### Stack

Roles, keys and known gaps are in its [README](../src/components/stack/README.md).

No test presses keys.

<a id="stat-group"></a>

### StatGroup

Roles, keys and known gaps are in its [README](../src/components/stat-group/README.md).

No test presses keys.

<a id="step-cards"></a>

### StepCards

Roles, keys and known gaps are in its [README](../src/components/step-cards/README.md).

No test presses keys.

<a id="stepper"></a>

### Stepper

Roles, keys and known gaps are in its [README](../src/components/stepper/README.md).

Tested with keys:

- tab-reaches exactly the reachable steps, and no more

<a id="switch"></a>

### Switch

Roles, keys and known gaps are in its [README](../src/components/switch/README.md).

Tested with keys:

- uses the native disabled attribute, so it leaves the tab order
- toggles with Space, which is the APG switch key
- does not toggle with Enter, unlike a div-based switch
- moves focus out with Tab
- holds while it saves, and keeps the focus

<a id="tab-bar"></a>

### TabBar

Roles, keys and known gaps are in its [README](../src/components/tab-bar/README.md).

Tested with keys:

- is a single tab stop
- moves focus with the arrows without selecting, under manual activation
- selects the focused tab with Enter
- selects the focused tab with Space, and does not scroll the page
- wraps at both ends
- jumps to the ends with Home and End
- moves from focus, not from the selection
- skips disabled tabs
- does not move focus when every tab is disabled
- is skipped by Tab entirely when disabled
- selects as focus moves on a vertical bar
- stays manual on a horizontal bar even when asked
- can be forced to automatic on a horizontal bar
- works in an RTL subtree
- leaves the arrows of the other axis to the page
- closes with Delete and moves on to the next tab
- moves a tab with Alt and an arrow, and leaves the plain arrows to the focus
- goes the other way in a right-to-left page

<a id="table"></a>

### Table

Roles, keys and known gaps are in its [README](../src/components/table/README.md).

No test presses keys.

<a id="table-of-contents"></a>

### TableOfContents

Roles, keys and known gaps are in its [README](../src/components/table-of-contents/README.md).

No test presses keys.

<a id="text"></a>

### Text

Roles, keys and known gaps are in its [README](../src/components/text/README.md).

No test presses keys.

<a id="textbox"></a>

### Textbox

Roles, keys and known gaps are in its [README](../src/components/textbox/README.md).

Known problems:

- `label-title-only` in the example `PlaceholderAndLabel`. It shows what to avoid: a field with a placeholder and no label.

Tested with keys:

- uses the native disabled attribute, so it leaves the tab order
- keeps a read-only field focusable and in the form
- is reachable with Tab and editable with the keyboard alone
- moves the caret with the arrow and Home/End keys

<a id="theme-switch"></a>

### ThemeSwitch

Roles, keys and known gaps are in its [README](../src/components/theme-switch/README.md).

No test presses keys.

<a id="tile"></a>

### Tile

Roles, keys and known gaps are in its [README](../src/components/tile/README.md).

Tested with keys:

- is one tab stop
- activates with Space and Enter, natively

<a id="time-field"></a>

### TimeField

Roles, keys and known gaps are in its [README](../src/components/time-field/README.md).

Tested with keys:

- reports a typed time once it is whole, and only once
- says what is wrong after leaving, not while typing
- works with the keyboard alone, and mirrors the columns in right-to-left
- does not open or change while it is read-only or disabled
- turns off taken times in the picker and refuses them when typed
- tells of bad text, and of the end of it
- clears text that is not a value too, and has no button where nothing can be changed

<a id="timeline"></a>

### Timeline

Roles, keys and known gaps are in its [README](../src/components/timeline/README.md).

No test presses keys.

<a id="toaster"></a>

### Toaster

Roles, keys and known gaps are in its [README](../src/components/toaster/README.md).

Tested with keys:

- moves the focus to the newest toast on F8

<a id="toggle-button"></a>

### ToggleButton

Roles, keys and known gaps are in its [README](../src/components/toggle-button/README.md).

Tested with keys:

- toggles with Space, as a button must

<a id="toggle-button-group"></a>

### ToggleButtonGroup

Roles, keys and known gaps are in its [README](../src/components/toggle-button-group/README.md).

Tested with keys:

- has exactly one tab stop, on the selected member
- moves focus and selection with arrow keys in single mode
- wraps at the ends
- uses the block axis for a vertical group
- jumps to the ends with Home and End
- activates with Space, like any button
- gives every member its own tab stop in multiple mode
- does not select on arrow keys in multiple mode
- renders and operates inside an RTL subtree

<a id="toolbar"></a>

### Toolbar

Roles, keys and known gaps are in its [README](../src/components/toolbar/README.md).

Tested with keys:

- is one tab stop, moves with its own arrows and remembers its place
- mirrors the arrows in right-to-left
- opens the menu of an action
- leaves the keys of a custom control alone

<a id="tooltip"></a>

### Tooltip

Roles, keys and known gaps are in its [README](../src/components/tooltip/README.md).

Tested with keys:

- hides immediately on Escape
- ignores other keys
- closes on blur after Escape closed it under the pointer

<a id="tour"></a>

### Tour

Roles, keys and known gaps are in its [README](../src/components/tour/README.md).

Tested with keys:

- goes on with the arrow keys, and keeps the focus when Back goes away
- says how someone left
- cannot be left when that is not allowed
- leaves the arrow keys alone with arrowKeys={false}

<a id="transition"></a>

### Transition

Roles, keys and known gaps are in its [README](../src/components/transition/README.md).

No test presses keys.

<a id="tree"></a>

### Tree

Roles, keys and known gaps are in its [README](../src/components/tree/README.md).

Tested with keys:

- moves, opens and closes with the arrow keys
- mirrors the arrows in right-to-left
- finds an item by typing
- runs an action with Enter and a double click
- loads items on demand
- finds a letter with an accent by the plain letter
- moves among siblings, into the one before, and out again
- opens a closed item that something goes into
- asks canMoveItem

<a id="tree-select"></a>

### TreeSelect

Roles, keys and known gaps are in its [README](../src/components/tree-select/README.md).

Tested with keys:

- works with the keyboard alone, and Tab goes on from the field
- finds items, and keeps what is chosen but not found
- takes chips off with Backspace, and all of them with the clear button
- goes with a form: required, sent and reset
- closes alone in a dialog, and takes the state of the field around it
- closes without a change when the chosen item is pressed again

<a id="trend-value"></a>

### TrendValue

Roles, keys and known gaps are in its [README](../src/components/trend-value/README.md).

No test presses keys.

<a id="user-menu"></a>

### UserMenu

Roles, keys and known gaps are in its [README](../src/components/user-menu/README.md).

Tested with keys:

- signs out, and closes on Escape

<a id="wizard"></a>

### Wizard

Roles, keys and known gaps are in its [README](../src/components/wizard/README.md).

No test presses keys.
