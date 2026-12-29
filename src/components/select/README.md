# Select

A dropdown list: a button that opens a listbox in a popover.

## Design notes

The provenance for this component — which reference implementation backed each non-obvious
choice — is recorded in `docs/references.md`, which is not published.

The keyboard and focus model is the WAI-ARIA APG Listbox pattern, implemented with
`useRovingFocus` from `src/internal/focus.ts`.

The published keyboard vocabulary, taken from the documentation every comparable select carries:
`F4` / `Alt`+`Up` / `Alt`+`Down` / `Space` / `Enter` open and close; `Escape` closes without changing
the selection; `Home` / `End` move to the first and last option; and typing selects without opening.

## Props

| Prop                              | Type                                        | Default              | Notes                                                                                                            |
| --------------------------------- | ------------------------------------------- | -------------------- | ---------------------------------------------------------------------------------------------------------------- |
| `options`                         | `readonly SelectItem[]`                     | —                    | Required. Options and groups.                                                                                    |
| `label`                           | `ReactNode`                                 | —                    | Visible `<label for>`.                                                                                           |
| `multiple`                        | `boolean`                                   | `false`              | Several values; the list stays open.                                                                             |
| `value`                           | `string` (`string[]` when `multiple`)       | —                    | Controlled.                                                                                                      |
| `defaultValue`                    | `string` (`string[]` when `multiple`)       | —                    | Uncontrolled. Read once at mount.                                                                                |
| `onValueChange`                   | `(value) => void`, value as above           | —                    | Reports a **value**, not an event.                                                                               |
| `onChange`                        | `(value) => void`                           | —                    | Deprecated: the old name of `onValueChange`, with the same value. Both are called.                               |
| `renderValue`                     | `(option \| options) => ReactNode`          | —                    | Custom trigger content.                                                                                          |
| `menuMaxHeight`                   | `string \| number`                          | `min(60vh, 18rem)`   | Longer lists scroll.                                                                                             |
| `popupClassName`                  | `string`                                    | —                    | On the popup surface.                                                                                            |
| `classNames` / `slotProps`        | per part                                    | —                    | Parts: root, label, trigger, value, helper, popup, listbox, option.                                              |
| `placeholder`                     | `string`                                    | `"Select an option"` | Shown when nothing matches.                                                                                      |
| `clearable`                       | `boolean`                                   | `false`              | Adds a button that empties the field while something is chosen. Backspace and Delete do the same.                |
| `loading`                         | `boolean`                                   | `false`              | Shows a spinner in place of the arrow, and "Loading" in the list while there are no options.                     |
| `showSelectAll`                   | `boolean`                                   | `false`              | With `multiple`, a button above the options that chooses all, or none. Ctrl+A does the same.                     |
| `helperText`                      | `ReactNode`                                 | —                    | Announced via `aria-describedby`.                                                                                |
| `size`                            | `"sm" \| "md" \| "lg"`                      | `"md"`               | Shared ladder.                                                                                                   |
| `variant`                         | `"ghost" \| "outline" \| "soft" \| "solid"` | `"outline"`          | Box emphasis.                                                                                                    |
| `tone`                            | any of the seven tones                      | `"neutral"`          | Advisory intent.                                                                                                 |
| `invalid`                         | `boolean`                                   | `false`              | Overrides `tone`; sets `aria-invalid`.                                                                           |
| `reserveHelperSpace`              | `boolean`                                   | `false`              | Keeps the helper row's height with no `helperText`.                                                              |
| `status`                          | `"warning" \| "success" \| "info"`          | —                    | Something to say about the value that is not an error. Put the reason in `helperText`. `invalid` goes before it. |
| `disabled`                        | `boolean`                                   | `false`              | Native `disabled`.                                                                                               |
| `required`                        | `boolean`                                   | `false`              | Hidden "Required" on the label, and the browser stops a form that is sent without a choice.                      |
| `fullWidth`                       | `boolean`                                   | `false`              |                                                                                                                  |
| `floatingLabel`                   | `boolean`                                   | `false`              | The label rests in the box and moves up onto the edge, as in an outlined `Textbox`.                              |
| `closeOnSelect`                   | `boolean`                                   | `!multiple`          |                                                                                                                  |
| `closeOnOutsidePress`             | `boolean`                                   | `true`               |                                                                                                                  |
| `typeahead`                       | `boolean`                                   | `true`               | See "typing commits, browsing does not".                                                                         |
| `typeaheadDelay`                  | `number`                                    | `1000`               | UI5's `_typingTimeoutID` default.                                                                                |
| `name`                            | `string`                                    | —                    | Emits a hidden input for form submission.                                                                        |
| `startAdornment` / `endAdornment` | `ReactNode`                                 | —                    | Inside the trigger.                                                                                              |
| `className`                       | `string`                                    | —                    | Merged onto the **root**.                                                                                        |
| `ref`                             | `Ref<HTMLButtonElement>`                    | —                    | The trigger.                                                                                                     |
| `messages`                        | `Messages`                                  | —                    | Replaces the built-in strings, for translation. `UIReloadConfigProvider` sets them for the whole app.            |

**Floating label gap.** With `floatingLabel`, the gap in the border around the label is cut by a hidden
legend inside a decorative `fieldset`, not painted with a solid background. The gap therefore works on any
page or field colour. The focus ring and the open shadow leave the same gap. The label stays the accessible
name; the `fieldset` is `aria-hidden`. `--uir-select-notch-bg` now only paints behind the label and is
optional. The field carries `data-floating-notch`, `data-notch-raised`, `data-notch-inert`, `data-notch-disabled` and
`data-notch-plain`; the outline and halo are the `uir-floating-notch__outline` and `uir-floating-notch__halo` fieldsets.

**There is no `closeOnEscape` prop.** It is typed as `closeOnEscape?: never` so that passing it is a
type error rather than a silently ignored prop. A listbox that cannot be dismissed with Escape
strands a keyboard user inside it, and UI5 documents Escape as "Closes the drop-down without
changing the selection" with no opt-out.

Native `HTMLAttributes` are forwarded to the **trigger `<button>`**, not the root — see
`select.types.ts` for why that is the right boundary and why `onChange` is excluded from it.

## Reconciled design

| Decision                  | Choice                                     | Why                                                                                                  |
| ------------------------- | ------------------------------------------ | ---------------------------------------------------------------------------------------------------- |
| Options shape             | a `readonly SelectItem[]` prop             | One typed prop beats children: the custom-render escape hatches are not needed for a single-select.  |
| Option name vs value      | `label` and `value`, both required         | Collapsing the two into one means a value can silently change when someone rewords a label.          |
| `onValueChange` signature | `(value: string) => void`                  | Neither the DOM change event nor a custom event says _which option_ was chosen without unpacking it. |
| Trigger element           | a real `<button>`                          | The platform then gives Space/Enter activation for free. See "Space and Enter".                      |
| Highlight vs selected     | separate `data-active` and `aria-selected` | APG listbox: moving the highlight does not select. This is the component's reason to exist.          |
| Popup behaviour           | composed from `Popover`                    | The positioning, portal and dismissal are not worth reimplementing.                                  |
| Grouping                  | `role="group"` + `aria-label`              | A nested listbox would make each group its own composite widget.                                     |
| Empty value               | `data-empty`                               | "No selection" is a distinct state from `""`.                                                        |

### Typing commits, browsing does not

This is the decision most worth arguing for, because it departs from native `<select>` behaviour.

The APG listbox pattern specifies that on a **closed** listbox, `Down Arrow` "opens the listbox if
it is not already displayed and moves visual focus to the first option" — it does **not** change the
selection. Native `<select>` elements do the opposite: they change the value and stay closed.

Honouring APG here has a consequence that has to be answered rather than ignored: if arrows open the
list, and opening the list does not commit anything, then **there is no arrow-key route to changing
the value without opening a popup.** Typeahead is that route. It is on by default, it commits, and
it never opens the list — which is exactly what browsers added it for.

So the contract is: **typing commits, browsing does not.** `typeahead={false}` is available and the
`Typeahead` story exists to show what that costs.

### Why roving focus and not `aria-activedescendant`

The listbox is in a portal. `aria-activedescendant` keeps DOM focus on the trigger and points at
the active option, which would mean an activedescendant reference crossing a document-position
boundary that assistive technology is not required to resolve — and the browser's own scrolling of
the active descendant does not work across it either. Moving real focus into the listbox works with
every assistive technology that implements the listbox pattern at all, and `useRovingFocus` already
does it for the composite widgets elsewhere in this library.

The one visible consequence is that the listbox needs exactly one tab stop, which is why the
"highlight nothing when nothing is selected" option was rejected (see `openList` in `select.tsx`).

### Space and Enter are deliberately not handled

The trigger is a real `<button>`, so the browser already activates it on both keys and fires a
`click`. Handling them in `keydown` as well means every press opens the list and then immediately
closes it — the keydown handler runs first, and the `click` that follows toggles the now-open list
shut. This was a real bug, caught by the `opens with Space and Enter` test.

### What is composed, and what is not

`Popover` is composed for positioning, the portal, the outside-press dismissal and the
anchor-out-of-view dismissal. What `Select` keeps to itself is the keyboard contract, the selection
model and the roles, because those are the component. `closeOnEscape` is passed `false` because the
listbox handles Escape itself in order to restore its highlight first.

Unlike `Dialog`, this composition _is_ appropriate: a dropdown and a popover are the same widget
with different content and a keyboard contract the caller owns.

## Keyboard

| Key                           | Behaviour                                                                                          |
| ----------------------------- | -------------------------------------------------------------------------------------------------- |
| `Space` / `Enter`             | Opens the list, natively, via the button's own activation.                                         |
| `ArrowDown` / `ArrowUp`       | Closed: opens the list and moves the highlight one step. Open: moves the highlight. Never commits. |
| `Home` / `End`                | Moves the highlight to the first / last enabled option. Never commits.                             |
| `Enter` / `Space` (list open) | Commits the highlighted option, closes, and returns focus to the trigger.                          |
| `Escape`                      | Closes without committing and restores the highlight to the selection.                             |
| `Tab`                         | Closes. Focus is **not** prevented, so it continues to the next control.                           |
| `F4`, `Alt`+`ArrowUp`/`Down`  | Toggles the list. UI5's two documented spellings.                                                  |
| A printable character, closed | Typeahead: selects the first match without opening.                                                |
| A printable character, open   | Moves the highlight to the match. The same letter again goes to the next one.                      |

Not implemented, and recorded rather than approximated: `PageUp`/`PageDown` (UI5 has neither),
`Alt`+`Home`/`End`, and any `multiple` selection.

## CSS contract

```
.uir-select                  the root; data-size, data-variant, data-tone, data-empty, data-clearable, data-loading
.uir-select__label           <label for>; carries the id that aria-labelledby points at
.uir-select__trigger         the <button>; aria-haspopup="listbox", aria-expanded
.uir-select__value           the selected label or the placeholder; absorbs the ellipsis
.uir-select__chevron         two borders meeting at a point, rotated when open
.uir-select__adornment       --start / --end
.uir-select__helper          the announced description
.uir-select__popover         the composed Popover surface; padding removed
.uir-select__listbox         role="listbox"; the scrollport
.uir-select__group           role="group"
.uir-select__group-label     aria-hidden; the group's name comes from the role
.uir-select__option          role="option"; data-active, data-selected, data-disabled
.uir-select__option-label    the label plus the optional detail
.uir-select__clear
.uir-select__all
```

State attributes on the root: `data-size`, `data-status`, `data-variant`, `data-tone`, `data-invalid`,
`data-disabled`, `data-required`, `data-full-width`, `data-empty`, `data-multiple`, `data-floating-label`, `data-raised`
(the label is on the edge) and `data-has-start-adornment`. On the helper row, `data-reserved`.

Options may carry an `icon` (rendered in `.uir-select__option-icon`). With `multiple`, each option
shows a drawn check square (`.uir-select__check`) and the listbox has `aria-multiselectable`; the
option itself stays the one control, with `aria-selected`.

Component token: `--uir-select-menu-max-height` (read, never declared).

Component-local tokens: `--uir-select-height`, `--uir-select-border`, `--uir-select-border-hover`,
`--uir-select-ring`, `--uir-select-helper`, `--uir-select-fill`, `--uir-select-active`,
`--uir-select-active-border`, `--uir-select-hover`.

**`--uir-select-active`, `--uir-select-active-border` and `--uir-select-hover` are declared on the
root, not on the listbox, and that is load-bearing.** The listbox is inside a portal, and CSS
custom properties do not cross a portal boundary — a token declared on `.uir-select__listbox` would
be fine, but one that the root owns has to be _inherited through_ a portal to reach it, which it is
not. Declaring them on the root and letting them fall back to the global values is what keeps the
listbox styled at all. Same constraint as `Dialog` and `Popover`.

The highlight is drawn with `inset box-shadow`, not a change of padding, because a padding change
would shift every option below it as the highlight moves and arrowing down a long list would visibly
jitter.

## On phones and tablets

- The field, its small buttons and the rows of the list are larger on a touch screen, and its text is at least 16px.
- The list opens at the side with more room and is never higher than that, so it does not cover the field or go under
  the keyboard.

## Accessibility

- A `status` has an icon and a word as well as a colour: "Warning: Looks unusual". With no `helperText` the word is shown.
- The trigger is a `<button>` with `aria-haspopup="listbox"` and real `aria-expanded`, so "button,
  collapsed" is genuine state rather than decoration.
- `aria-labelledby` points at the visible label rather than `aria-label`, so the two cannot drift.
  The label also carries a real `for`, so clicking it focuses the trigger.
- The listbox is a real `role="listbox"` with `aria-labelledby` to the same label, and every option
  carries `aria-selected`. Groups are `role="group"` with a name, not nested listboxes.
- Roving focus: exactly one option is tabbable, and it is the highlighted one. `data-active` is the
  highlight, `aria-selected` is the selection, and the stylesheet draws them differently — plus a
  `✓` on the selected one, because colour alone would make the two indistinguishable.
- A disabled option is `aria-disabled` and is skipped by click, arrows, `Home`/`End` **and
  typeahead**. It is not `pointer-events: none`, so it stays readable and the cursor is the only
  affordance given up.
- `required` renders a visually hidden "Required" next to an `aria-hidden` asterisk. MUI draws the
  marker from a CSS `::after`, which no screen reader can see.
- `helperText` is wired to `aria-describedby`, so the explanation is announced and not merely drawn.
- Focus moves into the listbox on open, to the first enabled option if nothing is selected, and back
  to the trigger on commit.
- `Tab` closes and is not prevented. Trapping it inside a dropdown is what makes a list of forty
  options impossible to leave.
- `forced-colors` is handled: the highlight uses `Highlight`/`HighlightText` with
  `forced-color-adjust: none`, and the `✓` is a glyph so it survives untouched.
- A development warning when there is no accessible name at all.

## Gaps

- **`multiple` (MUI).** Real and commonly needed. It would change `value` from `string` to
  `string[]`, which is a breaking change to the public types, so it belongs in its own component
  rather than a prop. `closeOnSelect={false}` is provided because it is the one piece of the
  multi-select contract that composes.
- **`renderValue` (MUI) and `OptionCustom` (UI5).** Both allow arbitrary React in the trigger and
  in an option. Here, `label` names the option and `children` decorates it, with `textValue` for
  the announcement. A component whose whole option content is arbitrary React needs its own item
  component with its own announcement contract.
- **`IconComponent` (MUI).** Use `endAdornment`. The chevron is a CSS construction rather than an
  importable icon, because an icon package would be a runtime dependency.
- **The group's option count.** UI5 announces `"3 options"` per group via `_groupCountText`. Not
  reproduced: it is verbose and the count is available from the group label if a consumer needs it.
- **Responsive placement.** UI5's `ResponsivePopover` moves the dropdown to a left/right sheet on a
  phone. `Popover` here flips and stays between the field and the keyboard; a bottom sheet is a different
  component.
- **Entry and exit animation.** Deliberately absent, as elsewhere.

## Styling parts

Pass `classNames` to add a class to any part. It is added next to the stable class, never instead
of it, so the library's own rules still apply and yours win by coming later or being more specific.

| `classNames` key | Stable class           |
| ---------------- | ---------------------- |
| `root`           | `.uir-select`          |
| `label`          | `.uir-select__label`   |
| `trigger`        | `.uir-select__trigger` |
| `value`          | `.uir-select__value`   |
| `helper`         | `.uir-select__helper`  |
| `popup`          | `.uir-select__popup`   |
| `listbox`        | `.uir-select__listbox` |
| `option`         | `.uir-select__option`  |

State is exposed as `data-*` attributes on these elements (see above), so style states with
selectors such as `.my-class[data-disabled]` rather than extra props.
