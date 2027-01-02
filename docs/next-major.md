# To do for 2.0.0

Changes that are worth making and that would break someone's code, so they wait for the next major release. Each row says
what to change, why, and what to do until then. Add a row when a review finds something that 1.x cannot change
([the rules](./roadmap.md#long-term-api-stability)), and take it out when it is done.

There is no date for 2.0.0. When it starts, write its codemod next to `codemod v1` in `bin/`: almost all of the renames below
can be done by it.

## 1. Remove the old names

These work in 1.x beside the new ones and are marked `@deprecated`, so an editor crosses them out. Remove them, and have the
codemod rename them.

| Component                                                                                             | Old name                 | New name, already there |
| ----------------------------------------------------------------------------------------------------- | ------------------------ | ----------------------- |
| `Drawer`                                                                                              | `showClose`              | `showCloseButton`       |
| `Drawer`                                                                                              | `closeLabel`             | `closeButtonLabel`      |
| `Drawer`                                                                                              | `dismissOnBackdropClick` | `closeOnBackdropPress`  |
| `Snackbar`                                                                                            | `showClose`              | `showCloseButton`       |
| `Snackbar`                                                                                            | `closeLabel`             | `closeButtonLabel`      |
| `Snackbar`                                                                                            | `dismissOnClickOutside`  | `closeOnOutsidePress`   |
| `Avatar`, `AvatarGroup`                                                                               | `variant`                | `shape`                 |
| `Accordion`, `CascadeSelect`, `Chip`, `MentionField`, `OneTimeCodeField`, `SearchField`, `TreeSelect` | `variant="filled"`       | `variant="soft"`        |
| `Alert`                                                                                               | `variant="accent"`       | `variant="line"`        |
| `TabBar`                                                                                              | `activation="automatic"` | `activation="auto"`     |

In the same step, change what the DOM says, because stylesheets read it:

- `data-variant="filled"` becomes `data-variant="soft"`, and `data-variant="accent"` on `Alert` becomes `line`.
- `data-variant` on `Avatar` becomes `data-shape`, as on `Button`, `Badge` and `Chip`.

## 2. Give the same thing the same name

No new name exists for these yet. Adding a second name for each in 1.x would make the props harder to learn, not easier.

| Now                                                                                        | Change to                                                                                               | Why                                                                    |
| ------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------- |
| `Textbox` has `variant="simple"`, `"outline"`, `"filled"` and `"regular"`                  | The look (`outline`, `soft`, `underline`) in `variant`, and the place of the label in a prop of its own | One prop says two things, and `filled` is `soft` in every other field. |
| `Icon` has `variant="outlined"`, and `createIcon` too                                      | `outline`                                                                                               | It is the only `outlined` left.                                        |
| `Skeleton` has shapes in `variant`                                                         | `shape`                                                                                                 | `Avatar`, `Button` and `Chip` call it `shape`.                         |
| `Alert` has `dismissible` and `dismissLabel`, `Toaster` has `closable`                     | `showCloseButton` and `closeButtonLabel`                                                                | `Dialog`, `Drawer` and `Snackbar` use these.                           |
| `NotificationList` has `emptyState`                                                        | `empty`                                                                                                 | Lists and tables use `empty`.                                          |
| `DateField` has `invalidDateText`, `TimeField` has `invalidTimeText`, others `invalidText` | `invalidText`                                                                                           | The same message, for text that cannot be read as a value.             |
| `Carousel` has `dots` and `indicator`                                                      | `indicator="none"` in place of `dots={false}`                                                           | Two props for one thing.                                               |

## 3. Give the same event the same answer

| Now                                                                                                                                                                                                                                            | Change to                                                              | Until then                                                          |
| ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------- | ------------------------------------------------------------------- |
| The reason that `onClose` gets has other words in each surface: `Dialog` says `escape` or `backdrop-press`, `Drawer` `escape`, `dismiss` or `programmatic`, `Popover` `escape` or `outside-press`, `Snackbar` `timeout`, `dismiss` or `escape` | One type for all: `escape`, `outside-press`, `close-button`, `timeout` | Read the reasons of each component in its README.                   |
| The close button of a `Dialog` says `escape`                                                                                                                                                                                                   | `close-button`                                                         | Use an action of your own in `DialogActions` to tell the two apart. |
| `initialFocus` takes `auto`, `container` or a ref in `Dialog`, and `first`, `container`, `none` or a ref in `Drawer`                                                                                                                           | The same four values in both: `first`, `container`, `none` or a ref    | A ref works in both.                                                |

## 4. Change what a component does

| Now                                                                                                                                                        | Change to                                                                                           | Why it breaks                                                                                                                |
| ---------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| In right-to-left, the left and right arrow keys of `TabBar` and `ToggleButtonGroup` go the way they do in left-to-right                                    | They follow the direction of the text, as in `Tree`, `Toolbar`, `Rating`, `Splitter` and `Carousel` | It changes the keyboard, which counts as breaking. Tests hold the present behaviour, so change them with the reason.         |
| `Textbox` and `Select` are `neutral` when they have no `tone`, other controls are `primary`                                                                | `primary` everywhere                                                                                | A default changes, and with it the look of every form.                                                                       |
| The rows of `DataTable` have two sizes                                                                                                                     | A third, `lg`, as in `Table`                                                                        | `onSizeChange` gets a value that a typed handler does not expect.                                                            |
| `pageLabel` of `Pagination` makes its plural by adding an "s"                                                                                              | A second prop for the plural, or a message with both forms                                          | It is only right in English. The built-in words of each language are not affected.                                           |
| `Accordion` always makes its panels landmarks                                                                                                              | None above six items                                                                                | A screen reader lists every landmark, so a long accordion fills the list. It changes the documented roles.                   |
| A chart has no table of its numbers in the HTML, unless it gets `dataTable`, [new in 1.3.0](./next-minor.md#6-the-numbers-of-a-chart-as-a-table)           | A hidden table by default, with a way to turn it off                                                | It changes what a screen reader says, and a test that looks for a table or a number finds two.                               |
| `styles.css` sets the tokens on `:root` only, and a shadow root needs `shadow.css` too, [new in 1.3.0](./next-minor.md#1-shadow-dom-and-iframes)           | `:host` in `styles.css`, and no `shadow.css`                                                        | A page that loads `styles.css` in both places, with its own colours on `:root`, gets the default colours in the shadow root. |
| `Checkbox`, `RadioGroup`, `Switch`, `ColorPicker` and `FileUpload` do not take the `status` of the `FormField` around them, and `Switch` not its `invalid` | They take both, as `Textbox` and the other fields do                                                | Forms that have them change their look, and a screen reader calls the switch invalid.                                        |
| `MultiCombobox` is 44 px tall in `md` and 52 px in `lg`, where other fields are 36 px and 44 px                                                            | The height of the others                                                                            | The layout of forms changes. With `floatingLabel` it is right already.                                                       |
| The label that rests in `DateField`, `TimeField`, `DateTimeField`, `Select` and `Combobox` has the same size in every `size`                               | The size of the text in the field, as in `Textbox` and the newer fields                             | It changes their look in `sm` and `lg`.                                                                                      |
| All charts say "No value" with the message `calendarHeatmap.none`                                                                                          | A `chart.none` for the others                                                                       | An app that changed or translated the message has to do it for both.                                                         |

## 5. Clean up inside

- Drop React 18 when few apps use it. `forwardRef` goes away, and `ref` becomes a normal prop.
- Split `BASE_MESSAGES` into one list per component, so that an app only gets the words it shows. Today every component
  with a built-in word brings all of them, about 2.5 kB gzipped once per app. The keys keep their names, but `BASE_MESSAGES` is
  exported, so its shape is part of the API.

## Not breaking, and not here

What can be added in 1.x is in the [roadmap](./roadmap.md#next). What 1.3.0 adds is in
[`next-minor.md`](./next-minor.md).
