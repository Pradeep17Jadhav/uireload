# Textbox

A single-line or multi-line text field with a visible label, an announced description and
a validation state.

## Design notes

The provenance for this component — which reference implementation backed each non-obvious
choice — is recorded in `docs/references.md`, which is not published.

The pattern is the WAI-ARIA APG Textbox, with the native `<label for>` and `<input>` supplying
role, name and validation.

The `type` union is the seven values every enterprise input publishes: `Text`, `Email`, `Number`,
`Password`, `Tel`, `URL` and `Search`.

## Props

| Prop                        | Type                                              | Default     | Notes                                                                                                                                                                                       |
| --------------------------- | ------------------------------------------------- | ----------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `label`                     | `ReactNode`                                       | —           | Visible `<label for>`.                                                                                                                                                                      |
| `helperText`                | `ReactNode`                                       | —           | Announced via `aria-describedby`.                                                                                                                                                           |
| `invalid`                   | `boolean`                                         | `false`     | `aria-invalid` + the `danger` role set, whatever the tone.                                                                                                                                  |
| `status`                    | `"warning" \| "success" \| "info"`                | —           | Something to say about the value that is not an error. Put the reason in `helperText`. `invalid` goes before it.                                                                            |
| `size`                      | `"sm" \| "md" \| "lg"`                            | `"md"`      | `docs/foundations.md` §2.                                                                                                                                                                   |
| `variant`                   | `"simple" \| "outlined" \| "filled" \| "regular"` | `"simple"`  | A field's own ladder. See below.                                                                                                                                                            |
| `tone`                      | any of the seven tones                            | `"neutral"` | Advisory intent. `invalid` overrides it.                                                                                                                                                    |
| `disabled`                  | `boolean`                                         | `false`     | Native `disabled`: out of the tab order, not submitted.                                                                                                                                     |
| `readOnly`                  | `boolean`                                         | `false`     | Native `readonly`: still focusable, still submitted.                                                                                                                                        |
| `required`                  | `boolean`                                         | `false`     | Native `required` + a hidden "Required" in the label.                                                                                                                                       |
| `fullWidth`                 | `boolean`                                         | `false`     | The only layout-affecting prop, as on every control.                                                                                                                                        |
| `multiline`                 | `boolean`                                         | `false`     | Renders a `<textarea>`; `type` is dropped.                                                                                                                                                  |
| `rows`                      | `number`                                          | browser     | Textarea only. A fixed height.                                                                                                                                                              |
| `minRows` / `maxRows`       | `number`                                          | —           | Textarea only. Either one turns auto-sizing on.                                                                                                                                             |
| `reserveHelperSpace`        | `boolean`                                         | `false`     | Keeps the helper row's height with no `helperText`.                                                                                                                                         |
| `startAdornment`            | `ReactNode`                                       | —           | Decorative, `aria-hidden`.                                                                                                                                                                  |
| `endAdornment`              | `ReactNode`                                       | —           | Decorative, `aria-hidden`.                                                                                                                                                                  |
| `startAction` / `endAction` | `ReactNode`                                       | —           | Interactive (a clear button); stays in the a11y tree.                                                                                                                                       |
| `classNames` / `slotProps`  | per part                                          | —           | root, label, control, input, helper, start/endAdornment.                                                                                                                                    |
| `value`                     | `string`                                          | —           | Controlled value.                                                                                                                                                                           |
| `defaultValue`              | `string`                                          | `""`        | Uncontrolled initial value.                                                                                                                                                                 |
| `onValueChange`             | `(value: string) => void`                         | —           | Every keystroke.                                                                                                                                                                            |
| `type`                      | `TextboxType`                                     | `"text"`    | Text types plus `date`, `time`, `datetime-local`, `month`, `week`, `color`.                                                                                                                 |
| `ref`                       | `Ref<TextboxElement>`                             | —           | The `<input>`, or the `<textarea>` when `multiline`.                                                                                                                                        |
| `className`                 | `string`                                          | —           | Always merged onto the **root**, never the input.                                                                                                                                           |
| `messages`                  | `Messages`                                        | —           | Replaces the built-in strings, for translation. `UIReloadConfigProvider` sets them for the whole app.                                                                                       |
| `showCount`                 | `boolean`                                         | `false`     | Counts the letters, under the field at its end: "42 / 200" with a `maxLength`, and "42" without one. What is left is read out near the end.                                                 |
| `clearable`                 | `boolean`                                         | `false`     | Adds a button that empties the field while it has text.                                                                                                                                     |
| `allowOver`                 | `boolean`                                         | `false`     | Lets people type past `maxLength`, and turns the count red. For text that is pasted and then cut down, where the browser would silently drop the rest. Check the length before you send it. |
| `getCount`                  | `((value: string) => number)`                     | —           | Counts something else, such as words: `(text) => text.split(/\s+/).filter(Boolean).length`. Use it with `allowOver`.                                                                        |

Everything else in `InputHTMLAttributes` is forwarded to the text entry element, so
`name`, `form`, `placeholder`, `autoComplete`, `maxLength`, `inputMode`, `enterKeyHint` and
every `on*` handler behave exactly as on a bare `<input>`.

### Where a `data-*` attribute lands

Every attribute UIReload does not own is forwarded to the text entry element, so a
`data-testid`, a `data-*` styling hook or an `aria-*` lands on the `<input>` rather than
on the wrapper. That is deliberate: the field is the element a consumer queries, labels,
serialises and wires to a form library, and putting its test id on a div would mean every
consumer writes a descendant selector to reach it.

The consequence, worth knowing: the wrapper is reachable only through its own class
(`.uir-textbox`), which is also how consumer CSS reaches it. `className` and `style` are
the documented exception, and they always land on the root.

### Helper text takes a line

`helperText` occupies a line below the control, and that line is part of the field's
height. Measured at `md`: the control is 39.6px with or without a helper, and the
helper line is 22.4px, so a field carrying helper text is 22.4px taller than one that
is not. The field does **not** reserve the line when there is no helper text.

The trap is that in a default grid this is invisible. Grid items stretch to the
tallest item in the row, so a pair of fields looks aligned whether or not anything
reserved anything. Set `align-items: start` and the difference appears. That is why
this survives a visual check, and why it is worth knowing before a form is laid out
with `flex-start`, `align-items: start`, or inline-block.

**A plain space does not reserve the line.** Measured:

| `helperText` | helper element height | field height |
| ------------ | --------------------- | ------------ |
| absent       | no element            | 39.6px       |
| `""`         | 0px                   | 39.6px       |
| `" "`        | 0px                   | 39.6px       |
| `"\u00a0"`   | 22.4px                | 62.0px       |

A lone collapsible space generates no line box, so `helperText=" "` is not the fix it
looks like. A non-breaking space is, because it does not collapse. Reserve the line
that way only where a row of fields genuinely shares one rhythm — a non-breaking space
is still a described-by target, so the field announces a blank description. Where the
fields do not need to match, let them be different heights; that is the honest result.
The `HelperTextHeight` story shows all four rows.

### Choosing a `type`

`type` is forwarded to the native element, so all of this is platform behaviour that
the component neither adds to nor papers over. It is recorded because `type="number"`
behaves in ways that are not obvious from the attribute name, and because the obvious
alternative is usually the wrong one.

Measured in a browser by assigning each string to the field and reading back what the
element kept:

| Assigned  | `type="number"` | `type="text"` |
| --------- | --------------- | ------------- |
| `1e5`     | `1e5`           | `1e5`         |
| `1.5`     | `1.5`           | `1.5`         |
| `abc`     | `""`            | `abc`         |
| `1e`      | `""`            | `1e`          |
| `+`       | `""`            | `+`           |
| `-`       | `""`            | `-`           |
| `1,5`     | `""`            | `1,5`         |
| `12abc`   | `""`            | `12abc`       |
| `0x10`    | `""`            | `0x10`        |
| `"  7  "` | `""`            | `"  7  "`     |
| `1.2.3`   | `""`            | `1.2.3`       |

Three consequences worth knowing before choosing it:

- **It discards input rather than reporting it.** Anything the element cannot parse is
  dropped and `.value` reads back as `""`, with no error and no way to recover what was
  typed. A field can therefore be visibly full and hold nothing, and the difference is
  invisible until submission.
- **It accepts values that are not numbers.** `1e5` is kept as-is, so the field can
  hold scientific notation the consumer never intended and would have to strip.
- **It is locale-sensitive in a way `type="text"` is not.** `1,5` is rejected outright,
  because the element only ever accepts `.` as the decimal separator regardless of the
  user's locale. In a comma-decimal locale that is the _correct_ local input, and the
  field will silently refuse it. Surrounding whitespace is rejected too.

Its steppers are real and reachable: `stepUp()` and `stepDown()` move the value by
`step`, which the element also exposes to the pointer as arrows. Whether it responds to
a scroll wheel over the field is browser-dependent and was not reproduced here, so treat
it as a possibility rather than a certainty.

**The recommendation is `type="text"` with `inputMode="decimal"`.** It keeps the
numeric keypad on a phone, accepts whatever the user's locale actually produces, and
cannot be altered by a stray click on a stepper or a scroll wheel. Validate the
resulting string yourself and report failure through `invalid` and `helperText`. The
`NumberType` story shows both constructions side by side.

`type="search"` shows a cancel affordance in some engines — a button that appears once
there is text. It lives inside the control and is drawn by the browser rather than by
us, so it is worth checking in the target engine set instead of designing around it.

The date and time types (`date`, `time`, `datetime-local`, `month`, `week`) and `color`
render the browser's own picker. Their label always floats, because the browser paints a
format hint in the empty field. For a picker in this library's own look, with typed entry and
a calendar popover, use `DateField`. `range` and `file` remain absent: neither is a field.

## The four variants

`simple` is the default, so the least surprising rendering is the one you get without asking.

| Value      | Box                        | Label                                  |
| ---------- | -------------------------- | -------------------------------------- |
| `simple`   | Bordered, transparent fill | **Outside**, above the box             |
| `outlined` | Bordered, opaque fill      | **Inside**, floating over the top edge |
| `filled`   | Filled, bottom edge only   | **Inside**, floating to the top edge   |
| `regular`  | Underline only             | **Inside**, floating to the top edge   |

```text
simple                    outlined                  filled          regular

Label                      ┌──────────────┐              Label          Label
┌──────────────────────┐   │ Label        │      ┌────────────────┐   Value
│ Value                 │   │              │      │ Value          │  ────────────
└──────────────────────┘   └──────────────┘      │                │
                           ┌── Label ─────────┐   └────────────────┘
                           │ Value            │
                           └──────────────────┘
```

`outlined`, `filled` and `regular` are the **integrated** variants: their label is rendered _inside_
`.uir-textbox__control`. `simple` keeps the classic sibling layout. That is a DOM difference, not a visual
one, which is why it cannot be left to CSS to rearrange.

### One label, not two

Every variant renders **exactly one** `<label for>`. The integrated variants move it rather than adding a
second one, so:

- the accessible name is identical in all four;
- the label is still a click target for the field;
- `input.labels` has length 1, so nothing depends on which label a consumer happened to query.

There is no `::before`/`::after` standing in for a label, and no second element that exists only to animate.

### Why the label floats, and how that is decided

The label is in its compact state when the field **is focused** or **has a value**.

The focused half is pure CSS, on `.uir-textbox__control:focus-within`. That is deliberately _not_
`:focus-visible`: the ring is a focus **indicator** and `docs/accessibility.md` rule 4 requires one to be
keyboard-only, but the label's position is not an indicator — it is the field restating what it is. A label
that stayed put while the field was focused would leave an empty field looking like a filled one.

The populated half is `data-populated`, emitted by the component from the value it already holds. CSS
cannot answer this on its own; `:placeholder-shown` would, but only when you happened to pass a
`placeholder`, and a label that floated conditionally on an unrelated prop would stop floating the moment
that prop was omitted.

It is **derived, not stored**: `value` is already the single source of truth for controlled and uncontrolled
use alike, so there is no second copy of the input's value to fall out of step with the first, and no
`focused`/`hasValue`/`labelShrunk` state was introduced to move it.

### The label never moves the field

The label is absolutely positioned in **both** states, resting and floated, so it is never in flow and
the field cannot reflow when it moves. The space it floats into is reserved statically:

- `outlined` pads the root's block start by half the floated label's line box, which is exactly how far
  the floated label pokes above the border.
- `filled` and `regular` pad the input's block start by a fixed label band (`--uir-control-font-size-xs`
  times its line height, plus a hairline), so the value sits under the floated label.

Resting, the label is centred in the box (`inset-block-start: 50%; translate: 0 -50%`), which is where
the placeholder would be drawn; a multiline field rests it on the first line instead. Floated, it shrinks
to `--uir-control-font-size-xs` and moves onto the top border (`outlined`) or to the top of the box
(`filled`, `regular`). Both moves are transitions on position and size, and stop under reduced motion.

### The notch, and only for `outlined`

`outlined`'s floated label straddles the control's top border. The gap in that border is cut by the legend of
a decorative fieldset (`FloatingNotch`, in `src/internal`), not painted with a background, so it shows on any
page or field colour. The focus ring and the halo leave the same gap, and the label stays the accessible name.
The box draws no border of its own while it has an outlined label. `--uir-textbox-notch-bg` still works, but
it now only paints behind the label, and is optional. The control carries `data-floating-notch`, `data-notch-raised` and
`data-notch-inert` (read-only or disabled); the outline and halo are the `uir-floating-notch__outline` and
`uir-floating-notch__halo` fieldsets. `filled` and `regular` float inside the box and paint
no background.

### The label clears a start adornment

`data-has-start-adornment` is on the root whenever `startAdornment` renders anything. The integrated
variants position their label absolutely, so it takes no part in the flex layout that places the adornment
before the input — left at the control's own padding, the label began at _exactly_ the adornment's inline
edge. Measured in a browser, both were at `left 53` across the same vertical band, so an adornment and the
label text were drawn on top of each other.

The reservation is the adornment's largest plausible width plus the control's gap, both from tokens, so a
narrower adornment leaves a slightly wider gap rather than an overlap. A gap is invisible; a collision is
not.

It is sized from `--uir-icon-size-*` rather than measured, because measuring would need a layout pass and a
resize observer to stay correct — a runtime cost, and a second source of truth for a box the browser already
knows the size of.

## Reconciled design

| Decision        | UIReload                                           | Why                                                                                                                  |
| --------------- | -------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| Emphasis axis   | field's own `simple`/`outlined`/`filled`/`regular` | See below — a field's variant axis is not a button's.                                                                |
| Validation      | `invalid` boolean                                  | Validation and intent are separate decisions. Named for `aria-invalid` and `:invalid`.                               |
| Advisory state  | `tone`                                             | Reuses the library's tone set rather than inventing a second vocabulary.                                             |
| `invalid` wins  | overrides `tone`                                   | A green field above a red message is worse than no colour.                                                           |
| Label           | real `<label for>`                                 | A real label is clickable and needs no JavaScript; a floating label is a design idiom with its own contrast problem. |
| Description     | `helperText` + automatic wiring                    | Auto-wired, because an unannounced message is the usual way this goes wrong.                                         |
| Required marker | hidden "Required" word + `*`                       | A CSS asterisk tells a screen reader nothing (`docs/foundations.md` §8).                                             |
| Native `type`   | narrowed to seven values                           | A typo becomes a compile error, as `ButtonType` already does.                                                        |
| Ref target      | the `<input>`/`<textarea>`                         | The element with focus is the thing worth a ref, and `ref` beats `inputRef` because this component is not a wrapper. |

### Rejected, with reasons

- **The shared `Variant` ladder for this component.** `Button`, `IconButton` and `ToggleButton` take
  `ghost | outline | solid`, and `Textbox` did too. It no longer does, and the reason is that the two axes are not
  the same question. `Button`'s variant is one thing — how much visual weight the control carries. A field's
  variant is two: how the box is drawn _and_ whether the label is integrated into it. A shared three-value
  ladder cannot express the second, so borrowing it meant the integrated-label variants had nowhere to live.
  `ghost` and `solid` were dropped rather than kept as aliases: a deprecated name that still renders is a
  second thing to keep in step, and `tests/stories.test.ts` now fails if one reappears in a control.
- **`:focus-visible` for the label's floating state.** It would leave the label at rest while a
  mouse-clicked field is focused, so an empty focused field would look like a placeholder rather than a
  labelled field. The ring keeps `:focus-visible`; the label position is not an indicator and does not need
  the same rule. `tests/textbox-foundation.test.ts` asserts that no `:focus-within` rule may declare an
  outline, which is the distinction that matters.
- **`inputRef` in addition to `ref`.** Two ways to reach the same node is two ways to
  disagree. The component is not a wrapper around somebody else's input, so the ordinary
  `ref` is the whole contract.
- **Floating label.** A shrinking label sits inside the border and only then does the empty
  field show a placeholder. It carries its own animation and its own contrast problem, and it is
  a design idiom rather than an accessibility improvement.
- **`FormControl` context.** Threading `error`, `disabled`, `size` and `margin` down through React
  context from a wrapper is common. This library has no provider (`docs/roadmap.md`), and a
  context is a runtime cost for something two props do.
- **`margin: 'dense' | 'none'`.** Density here is `[data-uir-density]` in
  `src/theme/tokens.css`, applied to a subtree, not a per-field prop.
- **`showSuggestions` / `suggestionItems` (UI5) / `select` (MUI).** A combobox is the
  APG `combobox` pattern, not a textbox. It needs a listbox, typeahead and a popover, and
  it is its own component. Recorded as a gap.
- **`showClearIcon` (UI5).** A clear control is a button, and this library has `Button`.
  Reproducing it here would mean a second button implementation inside a field.
- **`accessibleName` / `accessibleNameRef` (UI5).** A real `<label for>` is strictly
  better: it is visible, clickable, and needs no JavaScript. `aria-label` and
  `aria-labelledby` are forwarded natively for the cases where a visible label is wrong.
- **`aria-errormessage`.** A better fit for a validation message than
  `aria-describedby`, and it is not wired here: it needs the error text to be a sibling
  _of the field_ rather than a description, and its support is recent enough that the
  description is the safer default. Recorded as a gap.

## Keyboard

Native `<input>`/`<textarea>` behaviour; nothing is reimplemented. MUI's `Escape` handling
comes from its `useAutocomplete`; UI5's from its suggestion list, and neither applies to a
plain text field.

| Key               | Behaviour                                                     |
| ----------------- | ------------------------------------------------------------- |
| `Tab`             | Moves focus in and out. A disabled field is skipped entirely. |
| Any printable key | Inserts at the caret. Native IME composition is preserved.    |
| `Home` / `End`    | Start / end of the value.                                     |
| Arrow keys        | Move the caret.                                               |
| `Enter`           | Submits the form only inside a `<form>`.                      |

## CSS contract

```
.uir-textbox                            root
.uir-textbox__label                     <label for>
.uir-textbox__control                   the bordered box
.uir-textbox__input                     the native input / textarea
.uir-textbox__adornment--start          decorative, aria-hidden
.uir-textbox__adornment--end            decorative, aria-hidden
.uir-textbox__helper                    description, carries the announced id
.uir-textbox__foot                      /* the row under the box, with the helper text and the count */
.uir-textbox__count                     /* "14 / 60"; data-over when there are too many */
.uir-textbox__clear
```

Auto-sizing sets `data-autosize` on the root; a reserved, empty helper row carries
`data-reserved`. Interactive slots render in `.uir-textbox__action--start` / `--end`.

State attributes on the root: `data-size`, `data-status`, `data-variant`, `data-tone`, `data-invalid`,
`data-disabled`, `data-readonly`, `data-full-width`, `data-multiline`, `data-populated`,
`data-has-start-adornment`.

Component tokens. Declared on the root and re-pointed by tone and `invalid`:
`--uir-textbox-border`, `--uir-textbox-border-hover`, `--uir-textbox-ring`, `--uir-textbox-helper`,
`--uir-textbox-fill`. Read with fallbacks and never declared, so set them at any scope:
`--uir-textbox-radius`, `--uir-textbox-bg`, `--uir-textbox-notch-bg`, `--uir-textbox-label-color`,
`--uir-textbox-halo` (the pointer-focus halo).

Every other dimension comes from `--uir-control-*`. There are no hardcoded sizes in
`textbox.css`.

### The focus ring

Drawn by the **control**, not the `<input>`, and offset _outwards_ by
`--uir-focus-ring-offset` so a visible gap separates the ring from the border.

The `<input>` cannot carry it. `.uir-textbox__input` has `padding: 0`, so its box _is_
the line box — measured on an `md` field, 181×26 inside a 207×40 control. A ring drawn on
the input therefore traces the text area, with the ring's inner edge **1px inside** the
value rather than around it. It also misdescribed the focusable extent: with an adornment
present the ring stopped short of the adornment, so it marked less area than the control
actually occupies.

```css
.uir-textbox__control:has(.uir-textbox__input:focus-visible) { … }
```

`:has(:focus-visible)`, not `:focus-within`. Verified in the browser on a mouse-clicked
button, which is the case that separates them:

| Selector                     | Mouse-clicked button |
| ---------------------------- | -------------------- |
| `:has(button:focus-visible)` | `false`              |
| `:has(button:focus-within)`  | `true`               |

So the ring stays keyboard-only, which is what `docs/accessibility.md` rule 4 requires and
what `:focus-within` would have lost.

The input's own ring is then suppressed, gated on
`@supports selector(:has(:focus-visible))`. The gate is load-bearing, not defensive
boilerplate: an engine that cannot parse the wrapper selector drops the rule above, so
without the gate it would also drop the suppression and the field would have **no** focus
indicator at all. Inside the gate the two are always in agreement.

Both established approaches put the indication on the field rather than on the input: one widens
the field's own border, and the other draws an outline on the wrapper via `::after`.
The offset is the library-wide `--uir-focus-ring-offset`, the same value `Button` and
`Switch` use, so a field and a button in one row agree.

## Accessibility

- A `status` has an icon and a word as well as a colour: "Warning: Looks unusual". With no `helperText` the word is shown.
- Renders a real `<input>`/`<textarea>`, so form participation, constraint validation,
  focus order, IME composition, autofill and the browser's own password manager all work
  without this component implementing them.
- A visible `label` is a real `<label for>`, so it is also a click target for the field.
  They are tied by `id`, which is generated when you do not pass one.
- `helperText` is wired to `aria-describedby` automatically, and is therefore announced
  rather than merely present. A consumer's own `aria-describedby` wins outright instead of
  being merged, because interleaving two independently authored description lists is a
  guess.
- `invalid` produces both `data-invalid` (for CSS) and `aria-invalid` (for assistive
  technology), and `helperText` supplies the text. Colour is never the only signal.
- `required` adds a visually hidden "Required" from the i18n catalog inside the label, with
  the asterisk marked `aria-hidden`, so the word is announced and the symbol is not.
- Adornments are `aria-hidden`. An icon beside a field must not become part of its
  accessible name, and must not add a tab stop; anything interactive belongs after the
  field, as a sibling.
- `disabled` uses `opacity` and leaves `pointer-events` intact, so a tooltip can still
  explain why the field is disabled. `readOnly` deliberately does _not_ dim: the value is
  still meaningful, still submitted, and still read by a screen reader.
- Placeholder text sets `opacity: 1`. The browser default of 0.54 silently drops it below
  the contrast `tests/contrast.test.ts` measures, and a placeholder is text, so SC 1.4.3
  applies to it.
- `forced-colors` is handled explicitly, because a field drawn with only a transparent
  background stops being distinguishable from the page when the OS replaces the palette.

## Gaps

Recorded rather than worked around, per `AGENTS.md` section 7.

- **Combobox / autocomplete.** Not implemented. APG treats it as a separate pattern with
  its own listbox, and it is the natural consumer of the `popover` component.
- **Clear button.** No `showClearIcon` equivalent; compose one with `Button` and
  `endAdornment` is not possible because adornments are `aria-hidden` by design, so put it
  after the field as a sibling.
- **`date` and friends.** See the rejected list.
- **`aria-errormessage`.** See the rejected list.
- **Auto-sizing textarea.** See the rejected list.
- **Character counter.** UI5 has no equivalent and MUI has no prop either; it would be a
  `helperText` the consumer renders from the value.

### Limitations of the floating label

- **The floated label's line box intersects the input's.** Measured, the label's line box ends 8.6px below
  the control's top edge while the input's begins 7.2px below it, so the two boxes overlap by ~1.4px. The
  glyphs inside them do not: the label's descenders fall at roughly +6.9px and the input's ascenders rise at
  roughly +12.2px, leaving about 5px of clearance. This is inherent to a label that straddles a border
  rather than sitting clear of it, and it is why the label is centred on the top edge instead of being
  pushed further out — further out would stop the border running through the text, which is the thing the
  notch exists to prevent.
- **Adornment clearance at `sm` is tight.** The floated label and a vertically-centred adornment occupy
  overlapping bands at the smallest size. The `VariantAdornments` story exists to make that visible rather
  than to assert a geometry jsdom cannot measure.
- **`prefers-reduced-motion` removes the transition, not the movement.** The label still moves between its
  two positions instantly. Suppressing the movement itself would leave a focused empty field displaying a
  resting label, which is a much worse bug than an animation.

## Styling parts

Pass `classNames` to add a class to any part. It is added next to the stable class, never instead
of it, so the library's own rules still apply and yours win by coming later or being more specific.

| `classNames` key | Stable class            |
| ---------------- | ----------------------- |
| `root`           | `.uir-textbox`          |
| `label`          | `.uir-textbox__label`   |
| `control`        | `.uir-textbox__control` |
| `input`          | `.uir-textbox__input`   |
| `helper`         | `.uir-textbox__helper`  |

State is exposed as `data-*` attributes on these elements (see above), so style states with
selectors such as `.my-class[data-disabled]` rather than extra props.
