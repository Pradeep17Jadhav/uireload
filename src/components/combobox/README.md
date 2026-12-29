# Combobox

A text input that filters a list of options: autocomplete, typeahead search, or a picker
for a long list. Generic over the option type, so it takes your own objects.

```tsx
<Combobox label="Country" options={countries} onValueChange={setCountry} />

<Combobox<Stock>
  label="Stock symbol"
  options={results}
  loading={loading}
  allowCustomValue
  filterOptions={(items) => items}       // server already filtered
  getOptionLabel={(s) => s.symbol}
  getOptionKey={(s) => `${s.exchange}:${s.symbol}`}
  renderOption={(s) => <><strong>{s.symbol}</strong> {s.exchange}</>}
  onInputChange={(text, reason) => reason === "input" && search(text)}
  onValueChange={setStock}
/>
```

## Design notes

The keyboard and focus model is the WAI-ARIA APG editable combobox with list autocomplete.
Focus never leaves the input; the highlighted option is `aria-activedescendant`. The popup
is composed from `Popover`, non-modal and without autofocus. Provenance is recorded in
`docs/references.md`.

## Props

| Prop                                                                 | Type                               | Default            | Notes                                                                                                            |
| -------------------------------------------------------------------- | ---------------------------------- | ------------------ | ---------------------------------------------------------------------------------------------------------------- |
| `options`                                                            | `readonly T[]`                     | —                  | Required.                                                                                                        |
| `value` / `defaultValue`                                             | `T \| null`                        | `null`             | Controlled / uncontrolled selection.                                                                             |
| `onValueChange`                                                      | `(value: T \| null) => void`       | —                  | `null` when cleared.                                                                                             |
| `onChange`                                                           | `(value: T \| null) => void`       | —                  | Deprecated: the old name of `onValueChange`, with the same value. Both are called.                               |
| `inputValue`                                                         | `string`                           | —                  | Controlled text.                                                                                                 |
| `onInputChange`                                                      | `(text, reason) => void`           | —                  | reason: `input`, `select`, `clear`, `reset`.                                                                     |
| `getOptionLabel`                                                     | `(option) => string`               | `option.label`     |                                                                                                                  |
| `getOptionKey`                                                       | `(option) => string`               | `option.value`     | Used for React keys and equality.                                                                                |
| `getOptionDisabled`                                                  | `(option) => boolean`              | `option.disabled`  |                                                                                                                  |
| `isOptionEqualToValue`                                               | `(option, value) => boolean`       | key equality       |                                                                                                                  |
| `filterOptions`                                                      | `(options, text) => T[]`, `false`  | contains           | Case- and accent-insensitive; matches `description` too. `false` shows the options as they come.                 |
| `renderOption`                                                       | `(option, state) => ReactNode`     | label              | state: `selected`, `active`, `disabled`, `inputValue`.                                                           |
| `highlightMatches`                                                   | `boolean`                          | `false`            | Marks the letters that were typed in each option.                                                                |
| `allowCustomValue`                                                   | `boolean`                          | `false`            | Keep typed text on blur.                                                                                         |
| `loading`                                                            | `boolean`                          | `false`            | Shows `loadingText`.                                                                                             |
| `noOptionsText` / `loadingText`                                      | `ReactNode`                        | localised          | An empty list does not open with `noOptionsText={null}`.                                                         |
| `clearable`                                                          | `boolean`                          | `true`             | Clear button; `Escape` on a closed list clears.                                                                  |
| `openOnFocus`                                                        | `boolean`                          | `false`            |                                                                                                                  |
| `autoHighlight`                                                      | `boolean`                          | `true`             | Typing highlights the first match, so `Enter` picks it.                                                          |
| `label`, `helperText`, `invalid`, `required`, `disabled`, `readOnly` |                                    |                    | Read from an enclosing `FormField` when unset.                                                                   |
| `reserveHelperSpace`                                                 | `boolean`                          | `false`            | Keeps the helper row's height with no `helperText`.                                                              |
| `status`                                                             | `"warning" \| "success" \| "info"` | —                  | Something to say about the value that is not an error. Put the reason in `helperText`. `invalid` goes before it. |
| `size`                                                               | `"sm" \| "md" \| "lg"`             | `"md"`             |                                                                                                                  |
| `fullWidth`                                                          | `boolean`                          | `false`            |                                                                                                                  |
| `floatingLabel`                                                      | `boolean`                          | `false`            | The label rests in the box and moves up onto the edge, as in an outlined `Textbox`.                              |
| `startAdornment`                                                     | `ReactNode`                        | —                  | Decorative, `aria-hidden`.                                                                                       |
| `menuMaxHeight`                                                      | `number \| string`                 | `min(60vh, 18rem)` |                                                                                                                  |
| `popupClassName`                                                     | `string`                           | —                  |                                                                                                                  |
| `classNames` / `slotProps`                                           | per part                           | —                  | root, label, control, input, helper, popup, listbox, option.                                                     |
| `messages`                                                           | `Messages`                         | —                  | Replaces the built-in strings, for translation. `UIReloadConfigProvider` sets them for the whole app.            |
| `getOptionGroup`                                                     | `((option: T) => string)`          | —                  | The heading an option stands under. Groups come in the order of their first option. Defaults to `option.group`.  |

Other input attributes (`placeholder`, `autoFocus`, `on*`) go to the `<input>`. `name` and `form` go to a hidden input, which
submits the chosen option's key (from `getOptionKey`), or with `allowCustomValue` the text as typed.

## Floating label

With `floatingLabel`, the outline's gap around the label is cut by a hidden legend (`FloatingNotch`, in
`src/internal`), so it shows on any page or field colour, the same as `Select` and an outlined `Textbox`. The
focus ring and halo leave the gap too. `--uir-combobox-notch-bg` now only paints behind the label, and is
optional. The control carries `data-floating-notch`, `data-notch-raised` and `data-notch-inert`; the outline and halo are
the `uir-floating-notch__outline` and `uir-floating-notch__halo` fieldsets.

## Keyboard

| Key                | Action                                                       |
| ------------------ | ------------------------------------------------------------ |
| `ArrowDown` / `Up` | Opens the list; moves the highlight, skipping disabled ones. |
| `Alt`+`ArrowDown`  | Opens without moving the highlight.                          |
| `Alt`+`ArrowUp`    | Closes.                                                      |
| `Enter`            | Picks the highlighted option.                                |
| `Escape`           | Closes and restores the text; on a closed list, clears.      |
| `Tab`              | Closes and settles the text, then moves on.                  |

## CSS contract

```
.uir-combobox                     data-size, data-open, data-invalid, data-status, data-disabled,
                                  data-full-width, data-loading, data-floating-label, data-raised (the
                                  label is on the edge), data-has-start-adornment
.uir-combobox__label
.uir-combobox__control            the box; focus ring via :focus-within
.uir-combobox__input              role="combobox"
.uir-combobox__clear / __toggle   buttons, out of the tab order
.uir-combobox__helper             data-reserved: an empty row that keeps its height
.uir-combobox__popover            the Popover surface
.uir-combobox__listbox            role="listbox"
.uir-combobox__option             role="option"; data-active, data-selected, data-disabled
.uir-combobox__option-label / __option-description
.uir-combobox__empty              "No options" / "Loading"
.uir-combobox__required
.uir-combobox__adornment
.uir-combobox__group              role="group"
.uir-combobox__group-label
.uir-combobox__group-list
```

Each option also carries `data-index`.

Tokens (read, never declared): `--uir-combobox-border`, `--uir-combobox-border-hover`,
`--uir-combobox-ring`, `--uir-combobox-fill`, `--uir-combobox-radius`,
`--uir-combobox-menu-max-height`, `--uir-combobox-active`.

## On phones and tablets

- The field, its small buttons and the rows of the list are larger on a touch screen, and its text is at least 16px.
- The list opens at the side with more room and is never higher than that, so it does not cover the field or go under
  the keyboard.

## Accessibility

- A `status` has an icon and a word as well as a colour: "Warning: Looks unusual". With no `helperText` the word is shown.
- The input has `role="combobox"`, `aria-expanded`, `aria-controls` and
  `aria-activedescendant`; options have `aria-selected` and `aria-disabled`.
- The clear and toggle buttons are named from `base-messages.ts` and kept out of the tab
  order, because every action they offer is on the keyboard already.
- Selection is shown by weight and an inline-start bar, not by colour alone.

## Gaps

- One option only. Use `MultiCombobox` for several.

## Styling parts

Pass `classNames` to add a class to any part. It is added next to the stable class, never instead
of it, so the library's own rules still apply and yours win by coming later or being more specific.

| `classNames` key | Stable class             |
| ---------------- | ------------------------ |
| `root`           | `.uir-combobox`          |
| `label`          | `.uir-combobox__label`   |
| `control`        | `.uir-combobox__control` |
| `input`          | `.uir-combobox__input`   |
| `helper`         | `.uir-combobox__helper`  |
| `popup`          | `.uir-combobox__popup`   |
| `listbox`        | `.uir-combobox__listbox` |
| `option`         | `.uir-combobox__option`  |

State is exposed as `data-*` attributes on these elements (see above), so style states with
selectors such as `.my-class[data-disabled]` rather than extra props.
