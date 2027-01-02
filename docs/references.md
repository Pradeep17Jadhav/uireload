# Reference libraries

**Agent-only file. Not published.** Nothing in this file ships in the package, and nothing in the
published package refers to it.

## Why this file exists

Every component in this library was designed against two real reference implementations rather than
from memory. That work left a large amount of _provenance_: which file and symbol backed each
non-obvious API choice, and which behaviour was copied, renamed, narrowed or deliberately rejected.

Consumers of the package gain nothing from that provenance, and naming third-party libraries in
published type definitions implies a relationship that does not exist — that these components are
ports of, or compatible with, those projects. They are not. They share a problem domain and nothing
else.

So the provenance lives here, and the shipped code carries only the _reasoning_, which is useful to
everyone and mentions nobody.

## Superseded entries

Entries were written as each component was designed. Where one argues for "the library-wide
four" tones (`neutral`, `accent`, `positive`, `danger`), 0.4.0 has since replaced them with
seven (`primary`, `secondary`, `success`, `warning`, `danger`, `info`, `neutral`); see
`docs/foundations.md` section 4. The provenance below is kept as it was decided.

## How to read the shipped comments

A published comment explains **why a decision was made**, stated in terms of the widget, the ARIA
pattern, WCAG, or platform behaviour. Where a decision was "the obvious competitor library does it
this way and it is right", the shipped comment says what is right rather than who does it.

Examples of the rewrite:

| Shipped as                                  | Reads as                                                                                                |
| ------------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| "Fiori gates `:hover` on `pointer: fine`"   | "every hover rule here is gated on `pointer: fine`"                                                     |
| "MUI leaves `type` as `string`"             | "Some libraries leave `type` as `string`"                                                               |
| "UI5's `before-close` carries `escPressed`" | "A before-close event often carries `{ escPressed: boolean }`, and a boolean cannot tell the two apart" |

The reasoning is never deleted, only de-attributed. Where a comment was _only_ a citation with no
reasoning attached, it is deleted.

## The two libraries

| Library | Packages                                                  | Path                                                            |
| ------- | --------------------------------------------------------- | --------------------------------------------------------------- |
| A       | `@mui/material`, `@mui/icons-material`, `@emotion/*`      | `../referenceUILibraries/node_modules/@mui/material/`           |
| B       | `@ui5/webcomponents`, `@ui5/webcomponents-fiori`, `-base` | `../referenceUILibraries/node_modules/@ui5/webcomponents/dist/` |

Read-only. Never edit anything under `node_modules/` in either project. See `AGENTS.md` §1–3 for the
navigation rules and the worked example.

For the second round of components a third library was read as well, `antd` 6.7.4, because neither of the two has most of
them. The same rules hold: its API and its documented behaviour were read, and nothing was copied.

## Citation record

### Button — `src/components/button/`

| Concern                    | Source                                                                                                                                                                 |
| -------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Prop decomposition         | `@mui/material/Button/Button.d.ts` — `ButtonOwnProps`                                                                                                                  |
| Class-name contract        | `@mui/material/Button/buttonClasses.d.ts` — `ButtonClasses`                                                                                                            |
| Behaviour, slots, parts    | `@ui5/webcomponents/dist/Button.d.ts` — `design`, `icon`, `endIcon`, `type`, `@csspart button` / `icon` / `endIcon`                                                    |
| Design enum values         | `@ui5/webcomponents/dist/types/ButtonDesign.d.ts`                                                                                                                      |
| Form type enum             | `@ui5/webcomponents/dist/types/ButtonType.d.ts`                                                                                                                        |
| Size / state tokens        | `@ui5/webcomponents/dist/generated/themes/sap_horizon/parameters-bundle.css.js` — `--_ui5_button_base_height`, `_base_min_width`, `_base_padding`, `_base_icon_margin` |
| Hover gating               | `@ui5/webcomponents/dist/css/themes/Button.css` — `:not([_is-touch])` around `:hover`                                                                                  |
| Unfilled hover/press split | `@ui5/webcomponents/dist/css/themes/Button.css` — `Transparent` design, distinct `_Hover_Background`                                                                   |
| Press timing               | `@ui5/webcomponents/dist/css/themes/Button.css` — `[active]` on mousedown                                                                                              |
| Disabled pointer-events    | `@ui5/webcomponents/dist/css/themes/Button.css` — `pointer-events: unset`                                                                                              |
| Translate crash            | `mui/material-ui#27853`                                                                                                                                                |
| `type` default             | `@mui/material/ButtonBase/ButtonBase.js` — `@default 'button'`                                                                                                         |

### IconButton — `src/components/icon-button/`

| Concern             | Source                                                                                   |
| ------------------- | ---------------------------------------------------------------------------------------- |
| Prop decomposition  | `@mui/material/IconButton/IconButton.d.ts` — `IconButtonOwnProps`                        |
| Icon placement      | `@mui/material/IconButton/IconButton.js` — `children` into the root                      |
| Icon-only handling  | `@ui5/webcomponents/dist/Button.d.ts` + `css/themes/Button.css` — `[icon-only]` branches |
| Template            | `@ui5/webcomponents/dist/ButtonTemplate.js` — icon is a sibling of `ui5-button-text`     |
| Tooltip requirement | `@ui5/webcomponents/dist/Button.d.ts` — `tooltip`                                        |

### Textbox — `src/components/textbox/`

| Concern                                         | Source                                                                                                                                                                                                                     |
| ----------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Prop decomposition                              | `@mui/material/TextField/TextField.d.ts` — `BaseTextFieldProps`; `@mui/material/InputBase/InputBase.d.ts`                                                                                                                  |
| `type` vocabulary                               | `@ui5/webcomponents/dist/types/InputType.d.ts` — `Text`, `Email`, `Number`, `Tel`, `URL`, `Password`, `Date`                                                                                                               |
| `type` documented as "a valid HTML5 input type" | `@mui/material/InputBase/InputBase.d.ts`                                                                                                                                                                                   |
| Parts                                           | `@ui5/webcomponents/dist/Input.d.ts` — `@csspart`                                                                                                                                                                          |
| Value-state vocabulary                          | `@ui5/webcomponents/dist/Input.d.ts` — `valueState`, `valueStateMessage`                                                                                                                                                   |
| Focus ring on wrapper                           | `@mui/material/OutlinedInput/OutlinedInput.js` — `.Mui-focused`; `@ui5/webcomponents/dist/css/themes/Input.css` — `_ui5-input-focus-outline` via `::after`                                                                 |
| Required marker                                 | `@mui/material/InputLabel/InputLabel.js` — `::after`                                                                                                                                                                       |
| Disabled pointer-events                         | `@mui/material/ButtonBase/ButtonBase.js`                                                                                                                                                                                   |
| Variant axis                                    | `@mui/material/TextField/TextField.d.ts` - `variant?: 'standard' \| 'outlined' \| 'filled'`; `TextField`'s own union rather than the shared `ButtonBase` `variant`                                                         |
| Label compact state                             | `@mui/material/FormControl/FormControl.js` — `filled` state, `onFilled`/`onEmpty`; `@mui/material/InputBase/InputBase.js` — calls them from the value effect; `@mui/material/InputLabel/InputLabel.js` — consumes `shrink` |
| `shrink` is consumer-overridable                | `@mui/material/InputLabel/InputLabel.d.ts` line 44 — `shrink?: boolean \| undefined`                                                                                                                                       |
| `type="number"` caveat                          | `mui.com/material-ui/react-text-field/` — _Limitations_, `type="number"`                                                                                                                                                   |
| `helperText` changes field height               | `mui.com/material-ui/react-text-field/` — _Limitations_, helper text reserving height                                                                                                                                      |
| Floating-label state flagged as unreliable      | `mui.com/material-ui/react-text-field/` — _Limitations_, floating label / shrink needing a manual override                                                                                                                 |

The variant axis is the one place this component now diverges from a shared foundation type, and it is worth
recording why rather than leaving it to look like an oversight.

`@mui/material/TextField/TextField.d.ts` declares its **own** `variant` union - `'standard' | 'outlined' |
'filled'` - rather than reusing the `ghost | outline | solid` ladder that `@mui/material/ButtonBase`
and the button family share. So the reference implementation itself treats a field's emphasis axis as a
different question from a control's: `Button`'s variant is one thing, visual weight, while a field's covers
both how the box is drawn and where its label sits.

`Textbox` goes further, to four values, because `simple` keeps the label outside the box and the other three
integrate it. That is the axis a shared three-value ladder cannot express, and reusing it would have left
the integrated-label variants nowhere to live. `ghost` and `solid` were dropped rather than kept as aliases;
a deprecated name that still renders is a second thing to keep in step, and `tests/stories.test.ts` now
fails if one reappears in a Storybook control.

The floating label's own mechanism is not taken from either library. Both integrate the label into the box, and
both reach the label's compact state through a chain rather than deriving it where the value already is.
`FilledInput.js` and `OutlinedInput.js` are not where that happens — both delegate to `InputBase`, whose value
effect calls `onFilled()` / `onEmpty()` on a context (`InputBase.js` lines 340-350). The state itself lives in
`FormControl.js` as a `useState` (`filled`, line 155), travels back down through context, and is handed to the
label as a `shrink` prop, which applies the class and writes `data-shrink` (`InputLabel.js` lines 35, 188). Three
files and a context, to answer a question the component holding the value could answer directly.

That chain is also why the reference documentation warns that the floating-label state is unreliable and needs
a manual override in some cases. Here the label is a single semantic `<label for>` whose position is CSS, keyed
on `:focus-within` and on a `data-populated` attribute the component derives from the value it already holds — so
no second copy of the input's value exists, no context carries it, and no focus state is tracked in React. The
derivation is the answer to that class of problem rather than a workaround for it, and it is also why a native
`form.reset()` is the one case it cannot see (recorded in the component `README.md`).

Two further findings from the same page are recorded as divergences, because `Textbox` keeps behaviour the
documentation argues against rather than silently inheriting it:

- **`type="number"` stays in the union.** The reference documentation explicitly recommends against it. Measured
  here rather than taken on trust, and the strongest reason is not the one the documentation leads with: a number
  input accepts `.` as its only decimal separator regardless of the user's locale, so in a comma-decimal locale it
  silently refuses the correct local input, discarding it to `""` with no error. It also keeps values that are not
  plain numbers (`1e5` survives an assignment intact). The component `README.md` records the full measured table
  under _Choosing a `type`_, along with the `type="text"` + `inputMode="decimal"` construction the documentation
  points at, which the `NumberType` story demonstrates. Removing the value from the union would be a smaller API
  than the reference offers; the caveat is documented instead.
- **`helperText` still occupies a line.** The same page notes that adding helper text changes a field's height,
  so side-by-side fields misalign unless one reserves the space. Confirmed here by measurement — and the page's
  suggested remedy does not survive contact with a browser: a single space in `helperText` produces a 0px helper
  element and reserves nothing, because a lone collapsible space generates no line box. Only a non-breaking
  space does. The component `README.md` records the measured table under _Helper text takes a line_, and the
  `HelperTextHeight` story shows the mismatched pair, the plain-space pair that is _still_ mismatched, the
  non-breaking-space pair that aligns, and the default grid stretch that hides the entire difference.

### Switch — `src/components/switch/`

| Concern             | Source                                                                                                   |
| ------------------- | -------------------------------------------------------------------------------------------------------- |
| Prop decomposition  | `@mui/material/Switch/Switch.d.ts`; `@mui/material/internal/SwitchBase.d.ts`                             |
| `readonly` (2.21.0) | `@ui5/webcomponents/dist/Switch.d.ts` — `readonly`, `effectiveAriaReadonly`                              |
| Enter toggles       | `@ui5/webcomponents/dist/Switch.d.ts` — `<div role="switch">` with a `keydown` handler                   |
| Graphical design    | `@ui5/webcomponents/dist/Switch.d.ts` — `SwitchDesign.Graphical`, `textOn` / `textOff`                   |
| Track/handle ratio  | `@ui5/webcomponents/dist/css/themes/Switch.css` — `_ui5_switch_track_width` / `_ui5_switch_handle_width` |
| Hover gating        | `@ui5/webcomponents/dist/css/themes/Switch.css`                                                          |
| Icon props          | `@mui/material/Switch/Switch.js` — `icon` / `checkedIcon`                                                |
| Two-tier sizes      | `@mui/material/Switch/Switch.js` — `small \| medium`                                                     |

### ToggleButton — `src/components/toggle-button/`

| Concern              | Source                                                                       |
| -------------------- | ---------------------------------------------------------------------------- |
| Prop decomposition   | `@mui/material/ToggleButton/ToggleButton.d.ts` — `ToggleButtonOwnProps`      |
| `pressed`            | `@ui5/webcomponents/dist/ToggleButton.d.ts` — adds `pressed` to `ui5-button` |
| Emphasis inheritance | `@mui/material/ToggleButton/ToggleButton.js` — `variant` from `Button`       |

### ToggleButtonGroup — `src/components/toggle-button-group/`

| Concern                   | Source                                                                                   |
| ------------------------- | ---------------------------------------------------------------------------------------- |
| Prop decomposition        | `@mui/material/ToggleButtonGroup/ToggleButtonGroup.d.ts` — `ToggleButtonGroupProps`      |
| No role declared          | `@mui/material/ToggleButtonGroup/ToggleButtonGroup.d.ts` and `.js` — no `role`           |
| `selectionMode`           | `@ui5/webcomponents/dist/types/SegmentedButtonSelectionMode.d.ts` — `Single \| Multiple` |
| Arrow-key item navigation | `@ui5/webcomponents/dist/SegmentedButton.d.ts` — `ItemNavigation`                        |
| Seam                      | `@ui5/webcomponents/dist/css/themes/SegmentedButton.css` — `:host(:not(:first-child))`   |
| Boolean alternative       | `@mui/material/ToggleButtonGroup/ToggleButtonGroup.d.ts` — `exclusive`                   |

### Popover — `src/components/popover/`

| Concern              | Source                                                                                   |
| -------------------- | ---------------------------------------------------------------------------------------- |
| Prop decomposition   | `@mui/material/Popover/Popover.d.ts` — `PopoverProps`                                    |
| Virtual element      | `@mui/material/Popover/Popover.d.ts` — `PopoverVirtualElement`                           |
| Placement vocabulary | `@ui5/webcomponents/dist/types/PopoverPlacement.d.ts` — `Start`, `End`, `Top`, `Bottom`  |
| Two align enums      | `@ui5/webcomponents/dist/types/PopoverVerticalAlign.d.ts`, `PopoverHorizontalAlign.d.ts` |
| Viewport margin      | `@ui5/webcomponents/dist/Popover.d.ts` — `VIEWPORT_MARGIN`                               |
| Anchor-out-of-view   | `@ui5/webcomponents/dist/Popover.d.ts` — `IntersectionObserver`                          |
| Parts                | `@ui5/webcomponents/dist/Popover.d.ts` — `@csspart header` / `content` / `footer`        |
| Close reason         | `@ui5/webcomponents/dist/Popover.d.ts` — `before-close`, `{ escPressed }`                |
| Arrow                | `@ui5/webcomponents/dist/Popover.d.ts` — `hideArrow`                                     |
| Element duck-typing  | `@ui5/webcomponents/dist/types/UI5AbstractElement.d.ts` — `isUI5AbstractElement`         |
| Portal               | `@mui/material/Modal/Modal.d.ts` — `container`                                           |

### Dialog — `src/components/dialog/`

| Concern              | Source                                                                                                                                |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| Prop decomposition   | `@mui/material/Dialog/Dialog.d.ts` — `DialogProps`                                                                                    |
| Close reasons        | `@mui/material/Dialog/Dialog.d.ts` — `(event, reason)`, `"escapeKeyDown" \| "backdropClick"`                                          |
| Role derivation      | `@ui5/webcomponents/dist/Dialog.d.ts` — `_role`: `Negative` / `Critical` → `alertdialog`                                              |
| Modality             | `@ui5/webcomponents/dist/Popup.d.ts` — `blockPageScrolling`, `applyInitialFocus`, `resetFocus`, `preventFocusRestore`, `initialFocus` |
| Value-state enum     | `@ui5/webcomponents-base/dist/types/ValueState.d.ts`                                                                                  |
| Parts                | `@ui5/webcomponents/dist/Dialog.d.ts` — `@csspart header` / `content` / `footer`                                                      |
| Region labels        | `@ui5/webcomponents/dist/Dialog.d.ts` — `_headerAriaLabel`, `_contentAriaLabel`, `_footerAriaLabel`                                   |
| Phone recommendation | `@ui5/webcomponents/dist/Dialog.d.ts` — `stretch`                                                                                     |
| Desktop width        | `@ui5/webcomponents/dist/Dialog.d.ts` — "approximately 90% of the viewport"                                                           |

### Select — `src/components/select/`

| Concern                | Source                                                                                                                                                          |
| ---------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Prop decomposition     | `@mui/material/Select/Select.d.ts` — `SelectProps`                                                                                                              |
| Form integration       | `@mui/material/Select/Select.d.ts` — `InputProps` / `FormControl`; hidden `<input name>`                                                                        |
| Keyboard               | `@ui5/webcomponents/dist/Select.d.ts` — the `keydown` block: `[F4] / [Alt]+[Up] / [Alt]+[Down] / [Space] or [Enter]`, `[ESC]`, `[Home] / [End]`, type-to-select |
| Typeahead timing       | `@ui5/webcomponents/dist/Select.d.ts` — `_typingTimeoutID`, 1000 ms                                                                                             |
| Option model           | `@ui5/webcomponents/dist/Select.d.ts` — `SelectOption`, `OptionCustom`, `value` as `@formProperty`                                                              |
| Grouping               | `@ui5/webcomponents/dist/Select.d.ts` — `<ui5-option-group>`, `headerText`, `_groupCountText`                                                                   |
| Unmatched value        | `@ui5/webcomponents/dist/Select.d.ts` — "no option will be selected and the Select component will be displayed as empty"                                        |
| Empty-value state      | `@ui5/webcomponents/dist/Select.d.ts` — `_isNoValue`                                                                                                            |
| Responsive placement   | `@ui5/webcomponents/dist/ResponsivePopover.d.ts` — `Bottom` desktop, `Left`/`Right` phone                                                                       |
| Required marker        | `@mui/material/InputLabel/InputLabel.js` — `::after`                                                                                                            |
| Highlighting behaviour | `@mui/material/Select/SelectInput.js` — highlights while arrowing (the behaviour rejected here)                                                                 |

### Checkbox - `src/components/checkbox/`

| Concern                     | Source                                                                                                                                                         |
| --------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Prop decomposition          | `@mui/material/Checkbox/Checkbox.d.ts` - `CheckboxSlots` (`root`, `input`), size/colour overrides                                                              |
| Indeterminate contract      | `@ui5/webcomponents/dist/CheckBox.d.ts` - `indeterminate` property, and the ordering rule (indeterminate wins over checked; unchecked wins over indeterminate) |
| Click order                 | `@ui5/webcomponents/dist/CheckBox.d.ts` - a `<div role="checkbox">` with `onclick`                                                                             |
| Tick drawn from two borders | `@ui5/webcomponents/dist/css/themes/CheckBox.css` - the checkmark is a rotated border pair, not an SVG                                                         |
| Hover gating                | `@ui5/webcomponents/dist/css/themes/CheckBox.css` - `:hover` behind `pointer: fine`                                                                            |
| No `readOnly`               | `@ui5/webcomponents/dist/CheckBox.d.ts` - offers `readonly`; `@ui5/webcomponents/dist/Switch.d.ts` documents why it cannot be honoured on an input             |

Rejected: `icon` / `checkedIcon` (`@mui/material/Checkbox/Checkbox.d.ts`) — the tick is two borders,
so there is nothing to import. `color` (same file) — tone is a local token, not a palette key.

### RadioGroup - `src/components/radio-group/`

| Concern                    | Source                                                                                                                                                                                                               |
| -------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Prop decomposition         | `@mui/material/RadioGroup/RadioGroup.d.ts` - `RadioGroupProps`: `defaultValue`, `name`, `onChange(event, value)`, `value`                                                                                            |
| Group inherits a form role | `@mui/material/RadioGroup/RadioGroup.d.ts` - `Omit<FormGroupProps, 'onChange'>`                                                                                                                                      |
| Keyboard handling          | `@ui5/webcomponents/dist/RadioButton.d.ts` - "Space and Enter select; Arrow Down/Up and Arrow Left/Right change selection between next/previous radio buttons in one group, while TAB and SHIFT+TAB leave the group" |
| Cannot deselect            | `@ui5/webcomponents/dist/RadioButton.d.ts` - "If `ui5-radio-button` is not part of a group, it can be selected once, but can not be deselected back"                                                                 |
| `textValue`                | `@ui5/webcomponents/dist/Item.d.ts` - `textValue` for a display string separate from content                                                                                                                         |
| Per-option disabled        | `@mui/material/Radio/Radio.d.ts` - `disabled`; `@ui5/webcomponents/dist/RadioButton.d.ts` - arrows skip it                                                                                                           |
| Two sizes                  | `@mui/material/Radio/Radio.d.ts` - `small \| medium`                                                                                                                                                                 |

Rejected: children-based options (`<RadioGroup><Radio/></RadioGroup>`, every counterpart) — the
component takes a typed `options` array instead; see the component README for the reasoning.
Rejected: `row` (`@mui/material/FormGroup/FormGroup.d.ts`) as a boolean — replaced by `orientation`,
which also drives the arrow axis. `color` — tone is a local token. Enter-to-select
(`@ui5/webcomponents/dist/RadioButton.d.ts`) — a real `<input type="radio">` is activated by Space;
Enter is the platform's submit key and binding it here would swallow form submission.

### Chip - `src/components/chip/`

| Concern               | Source                                                                                                                                     |
| --------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| Prop decomposition    | `@mui/material/Chip/Chip.d.ts` - `ChipOwnProps`: `label`, `icon`, `avatar`, `deleteIcon`, `onDelete`, `clickable`, `variant`, `size`       |
| Slot names            | `@mui/material/Chip/Chip.d.ts` - `ChipSlots` (`root`, `label`)                                                                             |
| Design enum           | `@ui5/webcomponents/dist/types/TagDesign.d.ts` - `Neutral`, `Information`, `Positive`, `Negative`, `Critical`, plus two colour-scheme sets |
| Interactive contract  | `@ui5/webcomponents/dist/Tag.d.ts` - `interactive: boolean`, "focusable and pressable", default `false`                                    |
| State icon per design | `@ui5/webcomponents/dist/Tag.d.ts` - `hideStateIcon`, `_semanticIconName` per design                                                       |
| Single styleable part | `@ui5/webcomponents/dist/Tag.d.ts` - `@csspart root` only                                                                                  |
| Wrapping              | `@ui5/webcomponents/dist/Tag.d.ts` - `wrappingType`; our own single-line truncation rule                                                   |
| Text in a tag         | `@ui5/webcomponents/dist/Tag.d.ts` - "strongly recommended that you only use text in order to preserve the intended design"                |

Rejected: `avatar` (`@mui/material/Chip/Chip.d.ts`) — an avatar in a chip is an `icon` holding an
`<img>`, and a dedicated slot would be a prop with no behaviour. `clickable` plus `deleteIcon` as
separate booleans — collapsed into the three-state `intent`, because a chip that is both activatable
and removable has two tab stops and two accessible names. `nativeButton`
(`@mui/material/Chip/Chip.d.ts`) — `intent` always decides the element, so that choice is never the
consumer's. `colorScheme` (`@ui5/webcomponents/dist/Tag.d.ts`, 1-10) — a ten-step hue ramp is not the
tone ladder. `color` — tone is a local token, not a palette key.

### Slider - `src/components/slider/`

| Concern                | Source                                                                                                                                                                                                                                                              |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Prop decomposition     | `@mui/material/Slider/Slider.d.ts` - `SliderOwnProps`: `min`, `max`, `step`, `value`, `defaultValue`, `onChange`, `onChangeCommitted`, `marks`, `orientation`, `track`, `getAriaValueText`, `valueLabelDisplay`                                                     |
| One value or many      | `@mui/material/Slider/Slider.d.ts` - `value: number \| number[]`; ours is always `readonly number[]`                                                                                                                                                                |
| `disableSwap`          | `@mui/material/Slider/Slider.d.ts` — exists because two thumbs can cross; our neighbour clamp makes that unreachable, and the component README records the divergence                                                                                               |
| Keyboard handling      | `@ui5/webcomponents/dist/Slider.d.ts` — "Left or Down Arrow ... Right or Up Arrow ... `Plus` / `Minus` ... `Home` ... `End` ... `Page Up` / `Page Down` ... `Escape` - Resets the value property after interaction, to the position prior the component's focusing" |
| Coarse step is a tenth | `@ui5/webcomponents/dist/Slider.d.ts` — "Moves the handle to the left with step equal to 1/10th of the entire range"                                                                                                                                                |
| Styleable parts        | `@ui5/webcomponents/dist/Slider.d.ts` - `@csspart progress-container`, `progress-bar`, `handle`                                                                                                                                                                     |
| A zero step disables   | `@ui5/webcomponents/dist/Slider.d.ts` — `step`: "If set to 0 the slider handle movement is disabled"                                                                                                                                                                |

Rejected: `scale` (`@mui/material/Slider/Slider.d.ts`) — a logarithmic value mapping with no keyboard
or form-submission story; recorded as a gap rather than half-built. `shiftStep`
(`@mui/material/Slider/Slider.d.ts`) — a second step size for one modifier key, when `PageUp` already
covers coarse movement on every platform. `marks` as a boolean — a boolean can only mean "evenly
spaced", which is a decision about layout dressed up as a value. `color` — tone is a local token.
The Ctrl/Cmd coarse step: implemented as `PageUp` / `PageDown` rather than a modifier, because a
modifier-only shortcut is undiscoverable and unavailable on a numeric keypad.

### Text - `src/components/text/`

| Concern            | Source                                                                                                                                         |
| ------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| Prop decomposition | `@mui/material/Typography/Typography.d.ts` - `TypographyOwnProps`: `align`, `gutterBottom`, `noWrap`, `variant`, `component`, `variantMapping` |
| Level is the rank  | `@ui5/webcomponents/dist/types/TitleLevel.d.ts` — "H1 = Renders `h1` tag", one entry per level                                                 |
| Level prop naming  | `@ui5/webcomponents/dist/Title.d.ts` — `level` and `size`, both typed as `TitleLevel`                                                          |
| Wrapping           | `@ui5/webcomponents/dist/Title.d.ts` - `wrappingType`; our own single-line truncation rule                                                     |

Rejected: `variantMapping` (`@mui/material/Typography/Typography.d.ts`) — a map from a visual variant
to an element is exactly the two-sources-of-one-fact problem the component removes; `as` is the
narrow, explicit escape hatch instead. `color` as a palette key
(`@mui/material/Typography/Typography.d.ts`) — replaced by `tone`, which defaults to `inherit` because
a text component cannot see what it sits on. `size` as a separate axis
(`@ui5/webcomponents/dist/Title.d.ts`, where `size` and `level` are both `TitleLevel`) — collapsed into
`variant`.

### Title - recorded as not implemented

A request for a separate `Title` component is recorded in `src/components/text/README.md` rather than
answered with a thin alias over `Text`. The counterpart in each reference library
(`@mui/material/Typography` and `@ui5/webcomponents/dist/Title.d.ts`) is a heading, and this library's
`Text` already renders real heading elements whose level is their rank — so a `Title` would add a name
and no behaviour.

### Link - `src/components/link/`

| Concern             | Source                                                                                                                                                                                               |
| ------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Prop decomposition  | `@mui/material/Link/Link.d.ts` - `LinkOwnProps`: `color`, `underline`, `variant`, `component`                                                                                                        |
| Underline modes     | `@mui/material/Link/Link.d.ts` - `underline: 'none' \| 'hover' \| 'always'`                                                                                                                          |
| Rendering decision  | `@ui5/webcomponents/dist/Link.d.ts` - "If the `href` property is set, the link behaves as the HTML anchor tag (`<a></a>`) and opens the specified URL in the given target frame (`target` property)" |
| `target` constraint | `@ui5/webcomponents/dist/Link.d.ts` - "This property must only be used when the `href` property is set."                                                                                             |
| Modifier-key detail | `@ui5/webcomponents/dist/Link.d.ts` - `altKey`, `ctrlKey`, `metaKey`, `shiftKey` on the click detail                                                                                                 |
| Wrapping            | `@ui5/webcomponents/dist/Link.d.ts` - `wrappingType`; our own break-word rule                                                                                                                        |
| Parts               | `@ui5/webcomponents/dist/Link.d.ts` - `@csspart icon`, `@csspart endIcon`                                                                                                                            |

Rejected: `LinkDesign` (`@ui5/webcomponents/dist/types/LinkDesign.d.ts` — `Default`, `Subtle`,
`Emphasized`) — three named visual modes where this library has one axis that covers them; `color` as a
palette key — `tone` is a local token.

### Tile - `src/components/tile/`

| Concern                | Source                                                                                                           |
| ---------------------- | ---------------------------------------------------------------------------------------------------------------- |
| Elevation              | `@mui/material/Card/Card.d.ts` - `raised?: boolean`                                                              |
| Slot decomposition     | `@mui/material/Alert/Alert.d.ts` - `AlertSlots`: `root`, `icon`, `message`, `action`, `closeButton`, `closeIcon` |
| Single styleable part  | `@ui5/webcomponents/dist/Card.d.ts` - `@csspart root`, `@csspart content`                                        |
| Header / content split | `@ui5/webcomponents/dist/Card.d.ts` - `header: Slot<CardHeader>`, `content: DefaultSlot<HTMLElement>`            |
| Loading state          | `@ui5/webcomponents/dist/Card.d.ts` - `loading: boolean`, `loadingDelay: number`                                 |
| Sticky header          | `@ui5/webcomponents/dist/Card.d.ts` - `stickyHeader: boolean`                                                    |
| Expandable panel       | `@ui5/webcomponents/dist/Panel.d.ts` - `@csspart header-wrapper`, `header`, `content`                            |

Rejected: `raised` as a boolean — folded into a three-tier `elevation`, because "flat" and "raised" as a
boolean pair forces every consumer to remember which polarity means what. `component` as a prop
(`@mui/material/Card/Card.d.ts`) — `as` covers the non-interactive case and `interactive` / `href` cover
the interactive ones, so a general override would be a third answer to a question with two.
`CardHeader` as a required slot — `header` takes arbitrary content, which is what a slot system is for
and what a props API for one slot is not. The accordion behaviour of `@ui5/webcomponents/dist/Panel.d.ts`
is a different component.

### TabBar - `src/components/tab-bar/`

| Concern                | Source                                                                                                              |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------- |
| Prop decomposition     | `@mui/material/Tabs/Tabs.d.ts` - `vertical`, `value`, `onChange`, `orientation`, `scrollButtons`, `indicator`       |
| Slot names             | `@mui/material/Tabs/Tabs.d.ts` - `TabsSlots`: `root`, `scroller`, `list`, `scrollbar`, `indicator`, `scrollButtons` |
| The `tab-select` event | `@ui5/webcomponents/dist/TabContainer.d.ts` - `"tab-select": TabContainerTabSelectEventDetail`                      |
| Fast-navigation group  | `@ui5/webcomponents/dist/TabContainer.d.ts` - "F6 / Shift+F6 / Ctrl+Alt+Down or Ctrl+Alt+Up"                        |
| Parts                  | `@ui5/webcomponents/dist/TabContainer.d.ts` - `@csspart content`, `@csspart tabstrip`                               |
| Tab state              | `@ui5/webcomponents/dist/Tab.d.ts` - `selected: boolean`, `disabled: boolean`, `design`, `movable`                  |
| `forcedTabIndex`       | `@ui5/webcomponents/dist/Tab.d.ts` - the roving tabindex, as an implementation detail                               |
| Overflow into a menu   | `@ui5/webcomponents/dist/Tab.d.ts` - `getElementInOverflow`, `forcedStyleInOverflow`, `posinset`, `setsize`         |

`variant="pill"`, `size` and `fullWidth` came in 0.7.0. `@mui/material/Tabs/Tabs.d.ts` - `variant="fullWidth"` is the only one of the three
in a reference. The pill look is that of our own `ToggleButtonGroup`.

Rejected: `TabSeparator` (`@ui5/webcomponents/dist/TabSeparator.d.ts`) — a non-interactive divider
between groups of tabs, which is a layout element and not a tab; it can be a consumer's own element
between two `TabBar`s. Drag-to-reorder (`@ui5/webcomponents/dist/TabContainer.d.ts` - `move-over`,
`move`) — a second interaction layered on selection, with its own live-region announcement; recorded as a
gap. `TabInOverflow` (`@ui5/webcomponents/dist/Tab.d.ts`) — the overflow dropdown, which is a different
component with its own keyboard contract. The F6 fast-navigation group — it requires importing an
opt-in module and is a global convention rather than a component behaviour.

### Snackbar - `src/components/snackbar/`

| Concern                | Source                                                                                                                                                          |
| ---------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Close reason enum      | `@mui/material/Snackbar/Snackbar.d.ts` - `SnackbarCloseReason = 'timeout' \| 'clickaway' \| 'escapeKeyDown'`                                                    |
| `onClose` signature    | `@mui/material/Snackbar/Snackbar.d.ts` - "Can be: `"timeout"` (`autoHideDuration` expired), `"clickaway"`, or `"escapeKeyDown"`"                                |
| Auto-hide duration     | `@mui/material/Snackbar/Snackbar.d.ts` - `autoHideDuration: number \| null`                                                                                     |
| Placement              | `@mui/material/Snackbar/Snackbar.d.ts` - `vertical: 'top' \| 'bottom'`, `horizontal: 'left' \| 'center' \| 'right'`, `anchorOrigin`                             |
| Slots                  | `@mui/material/Snackbar/Snackbar.d.ts` - `root`, `content`, `clickAwayListener`, `transition`                                                                   |
| Message and action     | `@mui/material/SnackbarContent/SnackbarContent.d.ts` - `message`, `action`                                                                                      |
| Duration and placement | `@ui5/webcomponents/dist/Toast.d.ts` - `duration: number`, `placement: ToastPlacement`, `open: boolean`                                                         |
| Duration floor         | `@ui5/webcomponents/dist/Toast.d.ts` - "If the minimum duration is lower than 500ms, we force" — the existence of a forced floor is the finding; ours is 5000ms |
| Pause on hover / focus | `@ui5/webcomponents/dist/Toast.d.ts` - `hover: boolean`, `focusable`, `focused`, `_onfocusinFn`, `_onfocusoutFn`, `_onmouseoverFn`, `_onmouseleaveFn`           |
| Dismiss event          | `@ui5/webcomponents/dist/MessageStrip.d.ts` - `close: void`, `hideCloseButton`                                                                                  |
| Design enum            | `@ui5/webcomponents/dist/types/MessageStripDesign.d.ts`, `@ui5/webcomponents/dist/types/ToastPlacement.d.ts`                                                    |

Rejected: `ToastPlacement`'s nine values (`@ui5/webcomponents/dist/types/ToastPlacement.d.ts`) — the
three middle placements are not used by a transient message, and logical names mirror in RTL without a
second prop set. `transition` / `TransitionProps` (`@mui/material/Snackbar/Snackbar.d.ts`) — a
motion library's slot in a library whose stated position is that motion is not its concern.
`disableWindowBlurListener` (same file) — pausing on window blur is a desktop-only concern, and the
pointer and focus pauses here cover the cases that actually lose the user's place. `clickaway` as a
reason rather than `dismiss` — it names the mechanism rather than the intent, so it cannot also carry a
close-button press.

### Divider - `src/components/divider/`

| Concern        | Source                                                                                                                                                             |
| -------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Prop surface   | `@mui/material/Divider/Divider.d.ts` - `orientation`, `variant`, `flexItem`, `textAlign`, `absolute`, `children`                                                   |
| Root element   | `@mui/material/Divider/Divider.d.ts` - `defaultComponent: RootComponent`, `RootComponent extends React.ElementType = 'hr'`                                         |
| Semantic name  | The `<hr>` element's implicit `role="separator"`, with `children` removing the role entirely - the same rule `role="presentation"` implements here                 |
| Label position | `@mui/material/Divider/Divider.d.ts` - `textAlign: 'center' \| 'right' \| 'left'`; the label centred by default is the finding, the physical alignment is rejected |
| No counterpart | No `Divider`, `Separator` or `HR` tag exists in either library's `dist/`; a rule is composed from borders by the consumer there                                    |

Rejected: `absolute` (`@mui/material/Divider/Divider.d.ts`) - absolute positioning inside a scrolling
container is a layout decision the consumer owns. `variant: fullWidth | inset | middle` (same file) -
three widths for the same rule, which is a spacing decision rather than a component state; `weight` is
the one axis that changes what the thing _is_. `flexItem` (same file) - a flex-child fix, not a prop.
`textAlign` (same file) - physical, and it names a property rather than a state. Rotated text for a
vertical labelled rule exists in neither library and was rejected here: it is readable in Latin script
and unusable in most others.

### Skeleton - `src/components/skeleton/`

| Concern              | Source                                                                                                           |
| -------------------- | ---------------------------------------------------------------------------------------------------------------- |
| Prop surface         | `@mui/material/Skeleton/Skeleton.d.ts` - `variant`, `animation`, `width`, `height`, `children`                   |
| Shape vocabulary     | `@mui/material/Skeleton/Skeleton.d.ts` - `variant: 'text' \| 'rectangular' \| 'rounded' \| 'circular'`           |
| Number or string     | `@mui/material/Skeleton/Skeleton.d.ts` - `width?: number \| string`, `height?: number \| string`                 |
| Animation vocabulary | `@mui/material/Skeleton/Skeleton.d.ts` - `animation: 'pulse' \| 'wave' \| false`                                 |
| Root element         | `@mui/material/Skeleton/Skeleton.d.ts` - `defaultComponent: RootComponent`, `extends React.ElementType = 'span'` |
| No counterpart       | No `Skeleton` or placeholder tag exists in either library's `dist/`; a busy region is assembled by hand there    |

Rejected: `rectangular` (`@mui/material/Skeleton/Skeleton.d.ts`) - a hard-cornered block is a shape
nothing on a page uses, so `rounded` is the block and there is no third value. `'pulse' | 'wave'`
(same file) - two animations for one job; the difference is decorative and a component that ships both
is a component with a preference to maintain. `children` (same file) - a skeleton with content in it is
not a skeleton. `<span>` as the root (same file) - a span cannot take the block sizing a placeholder
needs. Neither library has any accessibility surface for a loading placeholder at all, which is why
`role="status"`, `aria-busy` and the `aria-hidden` bars here have no citation and are recorded as this
component's own answer to the APG live-region pattern.

### Navbar - `src/components/navbar/`

| Concern            | Source                                                                                                                                        |
| ------------------ | --------------------------------------------------------------------------------------------------------------------------------------------- |
| Landmark element   | `@mui/material/AppBar/AppBar.d.ts` - `position`, `color`, `square`, `enableColorOnDark`, `elevation`                                          |
| Toolbar container  | `@mui/material/Toolbar/Toolbar.d.ts` - `variant`, `disableGutters`, `children`                                                                |
| Brand slot         | `@ui5/webcomponents-fiori/dist/ShellBar.d.ts` - `logo`, `icon`, `branding`                                                                    |
| Trailing actions   | `@ui5/webcomponents-fiori/dist/ShellBar.d.ts` - `actions`, `items`, `count`                                                                   |
| Overflow behaviour | `@ui5/webcomponents-fiori/dist/ShellBar.d.ts` - `collapsed`, `expanded`, `hiddenItemsIds`, `breakpointSize`                                   |
| Search integration | `@ui5/webcomponents-fiori/dist/ShellBar.d.ts` - `hideSearchButton`, `disableSearchCollapse`                                                   |
| Navigation list    | `@ui5/webcomponents-fiori/dist/SideNavigation.d.ts` - `items`, `subItems`, `fixedItems`, `accessibleName`                                     |
| Collapsed sidebar  | `@ui5/webcomponents-fiori/dist/SideNavigation.d.ts` - `collapsed`, `inPopover`, `header`                                                      |
| Current item       | The APG has no navigation pattern; `aria-current="page"` is the ARIA specification's own mechanism, and neither library exposes a prop for it |
| Keyboard contract  | The APG defines no widget pattern for navigation, so no keyboard contract is cited — `Tab` through the links is the whole story               |

Rejected: `color`, `enableColorOnDark` and `elevation` (`@mui/material/AppBar/AppBar.d.ts`) - there is no
theme object and no palette to key into; colour is `--uir-*` tokens and `data-*`. `square` (same file) - a
border-radius decision that this component does not vary. `variant` and `disableGutters`
(`@mui/material/Toolbar/Toolbar.d.ts`) - padding and density are already the `size` prop and the spacing
tokens. `collapsed` / `expanded` / `hiddenItemsIds` / `breakpointSize`
(`@ui5/webcomponents-fiori/dist/ShellBar.d.ts`) - a responsive collapse is a layout decision about the whole
page, and the threshold is the consumer's; guessing one would surprise consumers who have already solved it.
`hideSearchButton` and `disableSearchCollapse` (same file) - search is content, and belongs in `actions` where
a `Textbox` or a `Menu` can be placed. `items` and `subItems`
(`@ui5/webcomponents-fiori/dist/SideNavigation.d.ts`) - a data-driven `items` array is this component's whole
API; `subItems` is a nested navigation tree, which is a different widget. `inPopover` (same file) - the same
responsive-collapse concern as `ShellBar`. `fixedItems` (same file) - pinning a group within the bar is a
layout concern the stylesheet owns; a consumer overrides `position` per item if they need it.

Neither library attaches `aria-current` to the current entry, and neither declares a keyboard contract, so
both of this component's most important behaviours are recorded here as this repository's own answer rather
than as a citation. That is why the landmark name and `aria-current="page"` are documented as the component's
entire accessibility contract in its README.

Collapsing (`collapseBelow`): `@ui5/webcomponents-fiori/dist/ShellBar.d.ts` moves items that do not fit into
an overflow popover it measures for itself (`handleOverflowClick`), and `@mui/material/AppBar/AppBar.d.ts`
leaves it to the application. A named breakpoint sits between them: no measuring, so the server's markup is
right. The button follows the APG disclosure pattern for navigation. `linkComponent` stands in for
`component` on the MUI link parts, once for the bar instead of per item.

`items` inside an item (0.8.0): `subItems` in `@ui5/webcomponents-fiori/dist/SideNavigationItem.d.ts`, one level deep as
there. The panel follows the APG example of a disclosure navigation menu, without its optional arrow keys.

### Menu - `src/components/menu/`

| Concern               | Source                                                                                                                            |
| --------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| Trigger binding       | `@ui5/webcomponents/dist/Menu.d.ts` - `opener?: HTMLElement \| string \| null`, plus `anchorEl` in the equivalent React component |
| Open state            | `@ui5/webcomponents/dist/Menu.d.ts` - `open: boolean`                                                                             |
| Item row semantics    | `@ui5/webcomponents/dist/MenuItem.d.ts` - `checked: boolean`, `disabled: boolean`, `text?`, `icon?`, `additionalText?`            |
| Grouping and dividers | `@ui5/webcomponents/dist/Menu.d.ts` - items may be menu items, groups or separators                                               |
| Popup placement       | `@ui5/webcomponents/dist/Menu.d.ts` - `placement: \`${PopoverPlacement}\``, `horizontalAlign: \`${PopoverHorizontalAlign}\``      |
| Per-item loading      | `@ui5/webcomponents/dist/MenuItem.d.ts` - `loading: boolean`, `loadingDelay`                                                      |
| Positioning primitive | `@mui/material/Menu/Menu.d.ts` - `anchorEl`, `open`, `onClose`, `variant`, `slotProps.paper`                                      |
| Item-level props      | `@mui/material/MenuItem/MenuItem.d.ts` - `selected`, `dense`, `divider`, `disabled`, `autoFocus`                                  |
| Auto-focus policy     | `@mui/material/Menu/Menu.d.ts` - `autoFocus`, `disableAutoFocusItem`                                                              |
| Menu anatomy          | `@mui/material/Menu/Menu.d.ts` - `slotProps.list`, `slotProps.paper`, `slotProps.root`                                            |
| Keyboard contract     | The APG Menu and Menubar patterns: the two libraries declare none, so the pattern is the only source                              |

Rejected: `anchorEl` and `variant` (`@mui/material/Menu/Menu.d.ts`) - one prop choosing between a menu and a
popover is a prop whose legal values are two different widgets; `Menu` is the menu and `Popover` is the
popover, and the two are separate components here. `slotProps.paper` / `slotProps.root` (same file) - there
is no override-object mechanism in this library; state is `data-*` and the surface is styled from tokens.
`autoFocus` and `disableAutoFocusItem` (same file) - the pattern requires focus to move into the menu when it
opens, so there is no compliant way to leave it on the trigger; which row is focused is exposed as
`initialFocus` instead. `selected` (`@mui/material/MenuItem/MenuItem.d.ts`) - a menu runs actions rather than
committing a value, so a highlighted "current" item is a listbox concept; `checked` on the two checkable roles
is the menu's own vocabulary. `dense` and `divider` (same file) - spacing is the stylesheet's business, and a
divider is a first-class entry in `items` rather than a boolean on the row above it. `loading` and
`loadingDelay` (`@ui5/webcomponents/dist/MenuItem.d.ts`) - a per-row spinner is a composition of `Spinner`, and
`MenuItem.label` is a `ReactNode`, so a caller who wants one supplies it; `disabled` is the honest signal for
a row that cannot be used. `additionalText` (`MenuItem.d.ts`) - `description` here, because "additional" does
not say whether the text is beside or under the label. `PopoverHorizontalAlign` (`Menu.d.ts`) - alignment
along the cross axis is not a menu decision the caller should make; `placement` already says which logical
side the menu appears on.

The keyboard contract is taken from the APG Menu and Menubar patterns rather than from either library, because
neither declares one. Two pattern details are load-bearing and are implemented as specified: a disabled item is
**focusable** but not activatable, and a checkable item does **not** close the menu on activation while a plain
`menuitem` does. Arrow-key wrapping is marked optional by the pattern and is implemented, matching every native
menu.

Focus is managed with roving tabindex rather than `aria-activedescendant`. The pattern accepts either approach;
roving is chosen because it puts real DOM focus on the row and because the same helper already backs the
library's other composite widgets.

Submenus came in 0.7.0: `@ui5/webcomponents/dist/MenuItem.d.ts` - `items`, `endContent` for the shape, and the APG Menu pattern for the
keys (Right Arrow opens, Left Arrow closes). Opening on hover with a short pause is common to both libraries.

### Accordion - `src/components/accordion/`

| Concern                | Source                                                                                                                                                          |
| ---------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Structural slots       | `@mui/material/Accordion/accordionClasses.d.ts` - `root`, `heading`, `region`, plus `expanded`, `disabled`, `rounded`, `gutters`                                |
| Region wiring          | `@mui/material/Accordion/Accordion.js` - the region slot is given `role: 'region'`, `id: summary.props['aria-controls']`, `'aria-labelledby': summary.props.id` |
| Controlled and default | `@mui/material/Accordion/Accordion.d.ts` - `expanded`, `defaultExpanded`, `onChange?: (event, expanded) => void`                                                |
| Disabled header        | `@mui/material/Accordion/Accordion.js` - `disabled` is forwarded to the summary, whose root is a `ButtonBase`                                                   |
| Heading element        | `@mui/material/Accordion/Accordion.d.ts` - `heading?: React.ElementType`, `slotProps.heading: SlotProps<'h3', ...>`                                             |
| Expand affordance      | `@mui/material/AccordionSummary/AccordionSummary.d.ts` - `expandIcon?: React.ReactNode`                                                                         |
| Header level           | `@ui5/webcomponents/dist/Panel.d.ts` - `headerLevel: \`${TitleLevel}\``; values `H1`–`H6`in`dist/types/TitleLevel.d.ts`                                         |
| Custom header content  | `@ui5/webcomponents/dist/Panel.d.ts` - `header: Slot<HTMLElement>`                                                                                              |
| Collapsed state        | `@ui5/webcomponents/dist/Panel.d.ts` - `collapsed: boolean`                                                                                                     |
| Header parts           | `@ui5/webcomponents/dist/Panel.d.ts` - `@csspart header-wrapper`, `@csspart header`, `@csspart content`                                                         |
| Sticky header          | `@ui5/webcomponents/dist/Panel.d.ts` - `stickyHeader: boolean`                                                                                                  |
| Toggle button naming   | `@ui5/webcomponents/dist/Panel.d.ts` - `useAccessibleNameForToggleButton: boolean`                                                                              |

Rejected: `slotProps` / `slots` (`Accordion.d.ts`) - the library's contract is `data-*` attributes and
`className`/`style` on the root only; there is no override-object mechanism to map onto. `onChange(event,
expanded)` (same file) - an extra unused event argument and a boolean about a panel that this component
identifies by id; `onExpandedChange(id)` carries the same information and nothing else. `disableGutters`
and `square` (same file) - two boolean props describing one visual axis, which is a single `variant` prop
here. `TransitionComponent` / `TransitionProps` (same file) - a transition-technique hook, and height
animation is incompatible with the `hidden` attribute that keeps a collapsed panel out of the tab sequence.
`stickyHeader` (`Panel.d.ts`) - a scroll-position behaviour layered on a disclosure widget; it needs a
scroll container the library does not own, so it is recorded as a gap in the component README. `header` as
a slot (`Panel.d.ts`) - the header here is a button whose only permitted child is its label, so a slot for
arbitrary header content would change the heading's accessible name; `items[].title` is a `ReactNode` and
covers rich labels without touching the structure. `fixed`, `noAnimation`, `accessibleRole`,
`accessibleName` (`Panel.d.ts`) - `ui5-panel` is a generic container that has to be told what it is, whereas
an accordion panel is a region by definition and an accordion is not a landmark.

`AccordionHeadingLevel` excludes `1`: `TitleLevel` offers `H1`, but a document has exactly one `h1` and an
accordion is a section of a page rather than the page itself. `headingLevel` is a prop at all because the
correct value depends on the page's outline, which the library cannot know.

The keyboard contract comes from the APG Accordion pattern rather than from either library, because neither
declares one: the pattern specifies Enter, Space and Tab, and keeps every header and every expanded panel in
the natural tab sequence. Neither library adds arrow-key navigation, so none is implemented here — a roving
tabindex would make Up and Down disagree with the tab order that is actually in force.

### Spinner - `src/components/spinner/`

| Concern              | Source                                                                                                               |
| -------------------- | -------------------------------------------------------------------------------------------------------------------- |
| The two modes        | `@mui/material/CircularProgress/CircularProgress.d.ts` - `variant: 'determinate' \| 'indeterminate'`                 |
| Ring width           | `@mui/material/CircularProgress/CircularProgress.d.ts` - `thickness?: number`                                        |
| Diameter             | `@mui/material/CircularProgress/CircularProgress.d.ts` - `size?: number \| string`                                   |
| Track behind the arc | `@mui/material/CircularProgress/CircularProgress.d.ts` - `enableTrackSlot?: boolean`                                 |
| Animation technique  | `@mui/material/CircularProgress/CircularProgress.d.ts` - `disableShrink?: boolean`                                   |
| Size ladder          | `@ui5/webcomponents/dist/BusyIndicator.d.ts` - `size`, values from `dist/types/BusyIndicatorSize.d.ts` (`S`/`M`/`L`) |
| Caption              | `@ui5/webcomponents/dist/BusyIndicator.d.ts` - `text`, `textPlacement` (values `Top`/`Bottom`)                       |
| Show-delay           | `@ui5/webcomponents/dist/BusyIndicator.d.ts` - `delay?: number`                                                      |
| Blocking behaviour   | `@ui5/webcomponents/dist/BusyIndicator.d.ts` - `active`, `focusForward`                                              |
| No a11y surface      | Neither progress tag in either library declares a role, a label or a live-region treatment for its own indicator     |

Rejected: `variant` (`CircularProgress.d.ts`) - the whole reason this component exists as a separate
name is that it has no other mode, so a prop selecting between two states would have one legal value.
`size?: number | string` (same file) - a raw pixel diameter cannot be asked to match a neighbouring
control without the consumer counting pixels; `sm | md | lg` is the shared vocabulary, so a spinner
beside a button can be told to match it. `thickness?: number` (same file) - an absolute ring width, which
closes the arc's gap at small diameters until the ring reads as a solid disc; here the width is a
fraction of `--uir-spinner-size` so the gap scales with it, and the values are `thin | md | thick`.
`disableShrink` (same file) - a knob for one library's two-ring animation technique, not part of any
contract. `enableTrackSlot` (same file) - slot plumbing; the track is always drawn, and a ring with no
track behind it cannot show rotation. `text` / `textPlacement`
(`BusyIndicator.d.ts`) - a caption is content, not an indicator, and this component's job is the ring;
`@ui5/webcomponents/dist/BusyIndicator.d.ts` composes the two differently from a slot. `delay` (same
file) - a product threshold, not a component one: guessing it adds a visible delay to work that is
genuinely fast. `active` / `focusForward` (same file) - that is the blocking overlay form, a different
component with a real focus contract; `aria-busy` on a region plus a spinner inside it is the
composition, and it is recorded as a gap in the component README.

Neither library attaches an accessibility surface to a progress indicator at all - no role, no label, no
live-region policy. The `label`-decides-the-role fork here is therefore this component's own answer, and
it is recorded as such because an unlabelled `progressbar` is an accessibility failure rather than a
style choice.

### Loader - `src/components/loader/`

| Concern            | Source                                                                                                                                                                                    |
| ------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Range props        | `@mui/material/LinearProgress/LinearProgress.d.ts` - `value`, `min`, `max`                                                                                                                |
| Mode vocabulary    | `@mui/material/LinearProgress/LinearProgress.d.ts` - `variant: 'determinate' \| 'indeterminate' \| 'buffer' \| 'query'`                                                                   |
| Percentage scale   | `@ui5/webcomponents/dist/ProgressIndicator.d.ts` - `value: number`, documented "in percent for the length of the component"                                                               |
| Out-of-range value | `@ui5/webcomponents/dist/ProgressIndicator.d.ts` - "If a value greater than 100 is provided, the percentValue is set to 100"                                                              |
| Show the number    | `@ui5/webcomponents/dist/ProgressIndicator.d.ts` - `hideValue: boolean`, `displayValue?: string`                                                                                          |
| Status tint        | `@ui5/webcomponents/dist/ProgressIndicator.d.ts` - `valueState`; values from `@ui5/webcomponents-base/dist/types/ValueState.d.ts` (`None`/`Positive`/`Critical`/`Negative`/`Information`) |
| Fill and remainder | `@ui5/webcomponents/dist/ProgressIndicator.d.ts` - `@csspart bar`, `@csspart remaining-bar`                                                                                               |

Rejected: `variant` (`LinearProgress.d.ts`) - both references express determinate and indeterminate as
one component with a flag, and it is a reasonable API. Not used here because a caller choosing between
"I know how much is left" and "I do not" is describing their own data, and a flag makes the two shapes
interchangeable in a way they are not. `Spinner` and `Loader` are separate components instead: the value
is optional, and an absent value is the specified indeterminate form of the role (no `aria-valuenow`)
rather than a `0`. `min` (`LinearProgress.d.ts`) - a bar whose zero is not zero cannot be drawn as a
proportion, so the low end is fixed and only `max` is exposed. `buffer` / `query`
(same file) - the buffered amount of a stream is not knowable by a general-purpose loader, so exposing
the variant would be exposing a prop that cannot be honoured. `hideValue` / `displayValue`
(`ProgressIndicator.d.ts`) - two props for one decision, split here into `showValue` for the visible
number and `valueLabel` for text describing the current step, because the two answer different questions
and callers need them independently. `valueState` (same file) - a visual status tint is `tone`, which
this library already has, and the semantic states do not survive the trip to a progress value: a "failed"
bar at 40% tells a screen reader the work is a third done when it has stopped, so there is no dedicated
failure state. Recorded as a gap in the component README.

`@ui5/webcomponents/dist/ProgressIndicator.d.ts` clamps an over-range value to 100 and an invalid one to
0; the same clamp is applied here in JS rather than CSS, because CSS can correct what is drawn and has
no way to correct what is announced.

### Avatar - `src/components/avatar/`

| Concern            | Source                                                                                                                                                                                          |
| ------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Prop surface       | `@ui5/webcomponents/dist/Avatar.d.ts` - `initials`, `shape`, `size`, `colorScheme`, `interactive`, `fallbackIcon`, `icon`, `accessibleName`                                                     |
| Slots              | `@ui5/webcomponents/dist/Avatar.d.ts` - `image: DefaultSlot<HTMLElement>`, `badge: Slot<HTMLElement>`                                                                                           |
| Image-failure path | `@ui5/webcomponents/dist/Avatar.d.ts` - `_imageLoadError: boolean`, `_hasImage: boolean`                                                                                                        |
| Accessible mode    | `@ui5/webcomponents/dist/types/AvatarMode.d.ts` - `Image`, `Decorative`, `Interactive`, each documented with the `role` it renders internally (`img`, `presentation` + `aria-hidden`, `button`) |
| Shape vocabulary   | `@ui5/webcomponents/dist/types/AvatarShape.d.ts` - `Circle`, `Square`                                                                                                                           |
| Size ladder        | `@ui5/webcomponents/dist/types/AvatarSize.d.ts` - `XS`, `S`, `M`, `L`, `XL`                                                                                                                     |
| Prop decomposition | `@mui/material/Avatar/Avatar.d.ts` - `src`, `srcSet`, `alt`, `variant`, `sizes`, `children`                                                                                                     |
| Slots              | `@mui/material/Avatar/Avatar.d.ts` - `AvatarSlots`: `root`, `img`, `fallback`                                                                                                                   |
| Shape vocabulary   | `@mui/material/Avatar/Avatar.d.ts` - `variant: 'circular' \| 'rounded' \| 'square'`                                                                                                             |

Rejected: `Square` (`@ui5/webcomponents/dist/types/AvatarShape.d.ts`,
`@mui/material/Avatar/Avatar.d.ts`) - a hard square at avatar sizes is what a company logo wants, which
is an image rather than an avatar; at large sizes it reads as a rounded circle. `Decorative` as a
_mode_ (`@ui5/webcomponents/dist/types/AvatarMode.d.ts`) - the same declarative answer is available by
passing `alt=""`, and a mode that must be kept in sync with `alt` is a second way to be wrong. `colorScheme`
`'Accent1'..'Accent10'` and `Placeholder` / `Transparent` (same file) - twelve scheme values over an
accent ramp is a palette this library does not have; `tone` reuses the library-wide four. `Auto`
(same file) - deriving a colour from a name is a guess a component should not make. `fallbackIcon` and
`children` (`@mui/material/Avatar/Avatar.d.ts`) - an initials fallback is always available and always
correct, so a second fallback is a choice with no correct answer. `srcSet` (same file) - a resolution
concern the `src` prop cannot express but which needs no new API. `AvatarMode` as an explicit prop
(same file) - `interactive` already answers the only question it asks.

### Alert - `src/components/alert/`

| Concern                   | Source                                                                                                                                 |
| ------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| Slot vocabulary           | `@mui/material/Alert/Alert.d.ts` - `AlertSlots`: `root`, `icon`, `message`, `action`, `closeButton`, `closeIcon`                       |
| Prop surface              | `@mui/material/Alert/Alert.d.ts` - `action`, `icon`, `role`, `onClose`, `closeText`, `severity`, `variant`, `iconMapping`              |
| Severity vocabulary       | `@mui/material/Alert/Alert.d.ts` - `AlertColor = 'success' \| 'info' \| 'warning' \| 'error'`                                          |
| Fill vocabulary           | `@mui/material/Alert/Alert.d.ts` - `variant: 'standard' \| 'filled' \| 'outlined'`                                                     |
| `role` as a prop          | `@mui/material/Alert/Alert.d.ts` - `role?: string`, defaulted to `'alert'`; the existence of an overridable role is the finding        |
| Design vocabulary         | `@ui5/webcomponents/dist/types/MessageStripDesign.d.ts` - `Information`, `Positive`, `Negative`, `Critical`, `ColorSet1`, `ColorSet2`  |
| Parts                     | `@ui5/webcomponents/dist/MessageStrip.d.ts` - `@csspart icon`, `icon: Slot<IIcon>`                                                     |
| Close behaviour           | `@ui5/webcomponents/dist/MessageStrip.d.ts` - `close: void`, `hideCloseButton`, `hideIcon`                                             |
| No live-region vocabulary | Neither API states an `aria-live` value for the message container; the `status` / `alert` split is this component's own reconciliation |

Rejected: `'warning'` (`@mui/material/Alert/Alert.d.ts`) and `Information` / `ColorSet1` / `ColorSet2`
(`@ui5/webcomponents/dist/types/MessageStripDesign.d.ts`) - six or four severities for a message that
has not changed what the user should _do_; a tone has to change the required action, and that is the
argument `docs/foundations.md` already makes for the library-wide four. `'info'` and `'success'` /
`'error'` (same file) - re-mapped onto the library's `neutral` / `positive` / `danger` rather than
carried across, because the names encode a reference library's semantics rather than this one's.
`onClose` firing with the event (`@mui/material/Alert/Alert.d.ts`) - an alert's dismiss has exactly one
reason, so a reason parameter would be a parameter with one legal value, and the consumer does not need
the event. `iconMapping` (same file) - a four-entry lookup table whose whole content is four glyphs, and
`icon` already accepts a node. `closeText` (same file) - one default that is right for every alert, with
`dismissLabel` for the page that has several; the name is retained. `standard` (same file) - renamed to
`subtle` for the same reason `Chip` uses `filled`, since `standard` names nothing. `hideIcon` and
`hideCloseButton` (`@ui5/webcomponents/dist/MessageStrip.d.ts`) - a neutral alert draws no glyph
because a mark beside text that says nothing is decoration, and the dismiss control appears with
`dismissible` rather than being hidden by default.

### Tooltip - `src/components/tooltip/`

| Concern            | Source                                                                                                                                                                                                         |
| ------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Prop surface       | `@mui/material/Tooltip/Tooltip.d.ts` - `enterDelay`, `enterNextDelay`, `leaveDelay`, `describeChild`, `disableInteractive`, `arrow`, `followCursor`, `open`, `onOpen`, `onClose`, `placement`, `title`         |
| Slots              | `@mui/material/Tooltip/Tooltip.d.ts` - `tooltip`, `popper`, `transition`, `arrow`                                                                                                                              |
| Enter delay        | `@mui/material/Tooltip/Tooltip.d.ts` - `enterDelay?: number`, `enterNextDelay?: number`                                                                                                                        |
| The grace period   | `@mui/material/Tooltip/Tooltip.d.ts` - `leaveDelay?: number`, documented as "the `tooltip` will remain open as long as the user hovers over the tooltip before the `leaveDelay` is expired"                    |
| Describing a child | `@mui/material/Tooltip/Tooltip.d.ts` - `describeChild?: boolean`; the existence of the flag is the finding, and neither `tooltip` nor `describeChild` chooses between `aria-describedby` and `aria-label`      |
| No counterpart     | **No general `Tooltip` tag exists in the second library's `dist/`.** The only `*Tooltip*` files there are `SliderTooltip.d.ts` and `SliderTooltipTemplate.d.ts`, a slider's value bubble rather than a tooltip |

Rejected: `title` (`@ui5/webcomponents/dist/SliderTooltip.d.ts` - a `value` bubble pinned to a slider
thumb) - it cannot be styled, positioned, shown on focus or reached by touch, which is the whole reason
this component exists. `disableInteractive` (`@mui/material/Tooltip/Tooltip.d.ts`) - here it is the
default, because a surface the pointer cannot enter dismisses as the user moves toward it to read the
last word; the arrow is therefore `pointer-events: none` unconditionally. `disableTouchListener`,
`disableHoverListener`, `disableFocusListener` (same file) - a tooltip with no listener at all is a
focus stop that goes nowhere, so none of the three is offered. `followCursor` (same file) - a tooltip
that follows the pointer cannot be read, because it is never still. `enterNextDelay` (same file) - a
shorter delay for re-entering a _different_ tooltip is a refinement to a delay that should not fire in
the first place. `transition` (same file) - a motion library's slot, in a library whose stated position
is that motion is not its concern. Eight `placement` values (`@mui/material/Tooltip/Tooltip.d.ts`) -
`left` / `right` are `inline-start` / `inline-end` on a vertical axis, so the four logical values plus the
shared flip-and-clamp covers all eight. `aria-label` from `String(label)` - a `ReactNode` has no string
form, so the attribute is applied only when `label` is a string.

### Drawer - `src/components/drawer/`

| Concern                | Source                                                                                                                                                           |
| ---------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Edge vocabulary        | `@mui/material/Drawer/Drawer.d.ts` - `anchor?: 'left' \| 'top' \| 'right' \| 'bottom'`                                                                           |
| Persistence vocabulary | `@mui/material/Drawer/Drawer.d.ts` - `variant?: 'permanent' \| 'persistent' \| 'temporary'`                                                                      |
| Default                | `@mui/material/Drawer/Drawer.js` - `variant = 'temporary'`, the module-level default                                                                             |
| Slots                  | `@mui/material/Drawer/Drawer.d.ts` - `DrawerSlots`: `root`, `docked`, `paper`, `transition`, `backdrop`                                                          |
| Modal inheritance      | `@mui/material/Drawer/Drawer.d.ts` - `DrawerProps extends StandardProps<ModalProps, ...>`, so it inherits the focus trap, scroll lock and `aria-modal` wholesale |
| Collapsible navigation | `@ui5/webcomponents-fiori/dist/SideNavigation.d.ts` - `collapsed: boolean`, `accessibleName`, `items`, `fixedItems`, `header`                                    |
| Fixed vs. overlay      | `@ui5/webcomponents-fiori/dist/SideNavigation.d.ts` - `inPopover: boolean`, `_popoverContents` - the split between a panel in the layout and one over it         |
| No counterpart         | No `Drawer` tag exists in the second library's `dist/`; `SideNavigation` is a navigation list rather than a panel, and has no overlay mode of its own            |

Rejected: `anchor: 'left' | 'right'` (`@mui/material/Drawer/Drawer.d.ts`) - physical, so an RTL consumer
has to think about direction to place a navigation drawer, which is what logical properties exist to
stop; `inline-start` / `inline-end` cover both with no second prop set.
`variant: 'permanent' | 'persistent'` (same file) - three names for two behaviours: a permanent drawer is a
layout column, which is a `Tile` grid rather than an overlay, and a persistent one is this component
with `showClose`. `transition` / `TransitionProps` (same file) - a motion library's slot.
`ModalProps` inheritance (same file) - this component composes the shared portal, scroll-lock and
focus-trap helpers directly so that `modal` can be **off**, which inheriting a `Modal` cannot express.
`collapsed` (`@ui5/webcomponents-fiori/dist/SideNavigation.d.ts`) - a navigation list's own state, and
its popover mode is the overlay case rather than a prop of the panel. `header` and `fixedItems` (same
file) - taken as the `header` and `footer` slots, which is the useful part.

### Pagination - `src/components/pagination/`

| Concern          | Source                                                                                                                                                                                                  |
| ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Prop surface     | `@mui/material/Pagination/Pagination.d.ts` - `PaginationProps extends UsePaginationProps, StandardProps<React.HTMLAttributes<HTMLElement>, 'children' \| 'onChange'>`                                   |
| Core props       | `@mui/material/usePagination/usePagination.d.ts` - `count`, `page`, `defaultPage`, `boundaryCount`, `siblingCount`, `disabled`, `hideNextButton`, `hidePrevButton`, `showFirstButton`, `showLastButton` |
| Item vocabulary  | `@mui/material/usePagination/usePagination.d.ts` - `type: 'page' \| 'first' \| 'last' \| 'next' \| 'previous' \| 'start-ellipsis' \| 'end-ellipsis'`                                                    |
| Item shape       | `@mui/material/usePagination/usePagination.d.ts` - `{ onClick, type, page, selected, disabled }`                                                                                                        |
| Accessible names | `@mui/material/Pagination/Pagination.d.ts` - `getItemAriaLabel?: (type, page, selected) => string`                                                                                                      |
| Shape and fill   | `@mui/material/Pagination/Pagination.d.ts` - `shape: 'circular' \| 'rounded'`, `variant: 'text' \| 'outlined'`, `color`, `size`                                                                         |
| No counterpart   | No pagination tag exists in the second library's `dist/`; there is no `*aginat*` file in either package                                                                                                 |
| No live region   | **Neither API has any live-region or `aria-live` surface.** `getItemAriaLabel` names a control; nothing announces the position after a change                                                           |

Rejected: `renderItem` and `PaginationRenderItemParams`
(`@mui/material/Pagination/Pagination.d.ts`) - an escape hatch that replaces the whole component, at
which point the consumer is writing a pagination control and the library is in the way. `shape` and
`variant` (same file) - two axes for a row of equal squares, and `rounded` on a 40px target stops being
a shape difference. `color` (same file) - the current page is a _position_, carried by `aria-current`;
`aria-current` plus a token is enough and a four-value colour scale on a number row is a chart.
`showFirstButton` / `showLastButton` / `hideNextButton` / `hidePrevButton` as four booleans (same file) -
four independent switches whose four meaningful combinations are one (`showEdges`), and the two "hide"
flags cannot express "hide previous but keep first", which is a real configuration.
`defaultPage` (same file) - `page` is fully controlled here, because the collection being paged is the
consumer's state and a component that keeps its own copy is a component that can disagree with it.
`boundaryCount` (same file) - kept as the always-present first and last rather than a count, because
the ends of a collection are one click away in every configuration or the control has failed at its one
job. The `role="status"` region and `formatMessage`'s `{total}` template are this component's own
answer to the live-region gap both APIs share.

### Stepper - `src/components/stepper/`

| Concern               | Source                                                                                                                                               |
| --------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| Prop surface          | `@mui/material/Stepper/Stepper.d.ts` - `activeStep`, `alternativeLabel`, `nonLinear`, `orientation`, `connector`                                     |
| Step prop surface     | `@mui/material/Step/Step.d.ts` - `active`, `completed`, `disabled`, `expanded`, `index`, `StepLabelProps`                                            |
| Step slots            | `@mui/material/Step/Step.d.ts` - `StepSlots`: `root`, `label`, `icon`, `optional`, `completed`, `expanded`, `description`                            |
| Orientation           | `@mui/material/Stepper/Stepper.d.ts` - `orientation?: Orientation`, and the `connector` element's placement rule                                     |
| Step identity         | `@ui5/webcomponents-fiori/dist/WizardStep.d.ts` - `titleText`, `subtitleText`, `icon`, `disabled`, `selected`                                        |
| Branching steps       | `@ui5/webcomponents-fiori/dist/WizardStep.d.ts` - `branching: boolean`                                                                               |
| Separators            | `@ui5/webcomponents-fiori/dist/Wizard.d.ts` - `hideSeparator`, `activeSeparator`, `branchingSeparator`                                               |
| Parts                 | `@ui5/webcomponents-fiori/dist/Wizard.d.ts` - `@csspart navigator`, `@csspart step-content`                                                          |
| Fast-navigation group | `@ui5/webcomponents-fiori/dist/Wizard.d.ts` - `F6` / `Shift+F6` / `Ctrl+Alt+Down`, requiring `@ui5/webcomponents-base/dist/features/F6Navigation.js` |
| Step count            | `@ui5/webcomponents-fiori/dist/Wizard.d.ts` - `ariaSetsize: number`, `ariaPosinset: number`                                                          |

Rejected: `alternativeLabel` (`@mui/material/Stepper/Stepper.d.ts`) - a second presentation of the same
steps, which doubles the strip's content to restate what the state already says. `nonLinear` (same
file) - kept, but **inverted in meaning**: it governs the steps _ahead_ of the current one, whereas a
boolean named after linearity reads as "can I jump anywhere". `connector` as a React element (same
file) - a layout element; the connector here is drawn by the CSS, and `vertical` reuses the same grid so
nothing about the markup changes between orientations. `expanded` and `StepLabelProps` (same file) -
an expandable step is a disclosure, which is a different component. `WizardStep`'s `branching` and
`Wizard`'s `branchingSeparator` (both `@ui5/webcomponents-fiori/dist/Wizard*.d.ts`) - a wizard whose
step list depends on earlier answers needs its own model of which steps exist; this component takes a
flat list and renders what it is given. The F6 fast-navigation group (same file) - it requires
importing an opt-in module and is a global convention rather than a component behaviour, and it is
already rejected for `TabBar` on the same grounds. `ariaSetsize` / `ariaPosinset`
(`@ui5/webcomponents-fiori/dist/Wizard.d.ts`) - the strip is an `<ol>`, which already gives a screen
reader the position and the count; the explicit attributes would say it twice.

### Icon - `src/components/icon/`

| Concern               | Source                                                                                                  |
| --------------------- | ------------------------------------------------------------------------------------------------------- |
| Generic wrapper       | `@mui/material/SvgIcon/SvgIcon.d.ts` — children as path data, `viewBox`, `titleAccess`                  |
| Factory               | `@mui/material/utils/createSvgIcon.d.ts` — `createSvgIcon(path, displayName)`                           |
| Decorative by default | `@ui5/webcomponents/dist/Icon.d.ts` — `mode` (`Image` / `Decorative` / `Interactive`), `accessibleName` |

### FormField, Label, HelperText - `src/components/form-field/`

| Concern          | Source                                                                                                                        |
| ---------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| Field context    | `@mui/material/FormControl/FormControl.d.ts` — `required`, `error`, `disabled` shared with descendants                        |
| Label            | `@mui/material/FormLabel/FormLabel.d.ts`; `@ui5/webcomponents/dist/Label.d.ts` — `for`, `required`, `showColon` (not adopted) |
| Description      | `@mui/material/FormHelperText/FormHelperText.d.ts` — `error`                                                                  |
| Render-prop form | Own design: spreads `id`, `aria-describedby`, `aria-invalid` onto any control                                                 |

### Combobox - `src/components/combobox/`

| Concern            | Source                                                                                                                                                                                 |
| ------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Prop decomposition | `@mui/material/useAutocomplete/useAutocomplete.d.ts` — `getOptionLabel`, `isOptionEqualToValue`, `filterOptions`, `openOnFocus`, `autoHighlight`, `freeSolo` (here `allowCustomValue`) |
| Input text model   | `@mui/material/useAutocomplete/useAutocomplete.d.ts` — `inputValue`, `onInputChange` with a reason                                                                                     |
| Filter vs value    | `@ui5/webcomponents/dist/ComboBox.d.ts` — `filterValue` distinct from `value`                                                                                                          |
| Loading row        | `@ui5/webcomponents/dist/ComboBox.d.ts` — `loading`                                                                                                                                    |
| Keyboard and ARIA  | WAI-ARIA APG, editable combobox with list autocomplete; `aria-activedescendant`                                                                                                        |

### Calendar - `src/components/calendar/`

| Concern           | Source                                                                                           |
| ----------------- | ------------------------------------------------------------------------------------------------ |
| Views             | `@ui5/webcomponents/dist/Calendar.d.ts` — day, month and year pickers, `_currentPickerDOM`       |
| Disabled days     | `@ui5/webcomponents/dist/Calendar.d.ts` — `disabledDates`; MUI X `shouldDisableDate` (prop name) |
| Range             | `@ui5/webcomponents/dist/DatePicker.d.ts` — `minDate`, `maxDate`                                 |
| Week start        | `Intl.Locale` week info; UI5 `firstDayOfWeek` (concept)                                          |
| Keyboard and ARIA | WAI-ARIA APG date picker dialog: grid, roving tab stop, Page keys                                |
| Content of a day  | `antd/es/calendar/generateCalendar.d.ts` - `cellRender`, `fullscreen`                            |

### DateField - `src/components/date-field/`

| Concern            | Source                                                                                                     |
| ------------------ | ---------------------------------------------------------------------------------------------------------- |
| Value vs display   | `@ui5/webcomponents/dist/DatePicker.d.ts` — `valueFormat` vs `displayFormat`; ISO value, patterned display |
| Placeholder        | `@ui5/webcomponents/dist/DatePicker.d.ts` — the display format is the placeholder                          |
| Invalid typed text | `@ui5/webcomponents/dist/DatePicker.d.ts` — `isValid`, value state on bad input                            |
| Views / `openTo`   | MoneyReload's month pickers (`views`, `openTo="year"`, `format="MMMM YYYY"`)                               |

### MonthPicker - `src/components/month-picker/`

| Concern     | Source                                                                    |
| ----------- | ------------------------------------------------------------------------- |
| Month grid  | `@ui5/webcomponents/dist/MonthPicker.d.ts` — twelve months, three per row |
| Composition | `DateField` at month granularity, so typing and popup behave the same     |

### Table - `src/components/table/`

| Concern              | Source                                                                                                                         |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| Part family          | `@mui/material/Table*/*.d.ts` - `Table`, `TableHead`, `TableBody`, `TableRow`, `TableCell`, `TableContainer`, `TableSortLabel` |
| Cell props           | `@mui/material/TableCell/TableCell.d.ts` - `align`, `padding`, `sortDirection`, `size`                                         |
| Sticky header, size  | `@mui/material/Table/Table.d.ts` - `stickyHeader`, `size`                                                                      |
| Header row and cells | `@ui5/webcomponents/dist/TableHeaderRow.d.ts`, `TableHeaderCell.d.ts` - `sticky`, header cell semantics                        |
| Row selection state  | `@ui5/webcomponents/dist/TableSelection.d.ts` - selected rows announced on the row                                             |

### Grid - `src/components/grid/`

| Concern           | Source                                                                                                                    |
| ----------------- | ------------------------------------------------------------------------------------------------------------------------- |
| Prop names        | `@mui/material/Grid/Grid.d.ts` - `container`, `columns`, `size`, `offset`, `spacing`, `wrap`                              |
| Breakpoint values | `@mui/system/createBreakpoints/createBreakpoints.d.ts` - `BreakpointsOptions.values` (600 / 900 / 1200 / 1536 by default) |

### Stack, Box - `src/components/stack/`, `src/components/box/`

| Concern     | Source                                                                               |
| ----------- | ------------------------------------------------------------------------------------ |
| Stack props | `@mui/material/Stack/Stack.d.ts` - `direction`, `spacing`, `divider`, `useFlexGap`   |
| Box scope   | `@mui/material/Box/Box.d.ts` - `component`; system shorthands reduced to layout ones |

### Container - `src/components/container/`

| Concern | Source                                                                                                                                                                          |
| ------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Props   | `@mui/material/Container/Container.d.ts` - `maxWidth` (default `lg`), `disableGutters`, `component`. `fixed` is left out: a width that jumps at each breakpoint has no use here |
| UI5     | No counterpart in `@ui5/webcomponents/dist`                                                                                                                                     |

### Colour scheme and baseline - `src/color-scheme.ts`, `src/color-scheme-script.ts`, `src/baseline.css`

| Concern         | Source                                                                                                  |
| --------------- | ------------------------------------------------------------------------------------------------------- |
| Hook            | `@mui/material/styles/ThemeProviderWithVars.d.ts` - `useColorScheme`, minus the provider                |
| No-flash script | `@mui/material/InitColorSchemeScript` - a component there; a string here, so any framework can place it |
| Page baseline   | `@mui/material/CssBaseline` - body margin, background and text colour only                              |

### Collapse - `src/components/collapse/`

| Concern    | Source                                                                                         |
| ---------- | ---------------------------------------------------------------------------------------------- |
| Prop names | `@mui/material/Collapse/Collapse.d.ts` - `in`, `collapsedSize`, `orientation`, `unmountOnExit` |
| Panel role | `@ui5/webcomponents/dist/Panel.d.ts` - collapsed content is not reachable                      |

### List - `src/components/list/`

| Concern          | Source                                                                                                       |
| ---------------- | ------------------------------------------------------------------------------------------------------------ |
| Part family      | `@mui/material/List*/*.d.ts` - `ListItem`, `ListItemButton`, `ListItemIcon`, `ListItemText`, `ListSubheader` |
| Secondary action | `@mui/material/ListItem/ListItem.d.ts` - `secondaryAction`, `disablePadding`, `divider`                      |
| Item content     | `@ui5/webcomponents/dist/ListItemStandard.d.ts` - `text`, `description`, `icon`                              |
| Markers          | Neither library has them on a list; the values are the CSS `list-style-type` keywords                        |
| Group header     | `@ui5/webcomponents/dist/ListItemGroupHeader.d.ts`                                                           |

### Foundations - `src/foundations.ts`, `src/theme/tokens.css`, `docs/foundations.md`

| Concern               | Source                                                                                                   |
| --------------------- | -------------------------------------------------------------------------------------------------------- |
| Variant vocabulary    | `@mui/material/Button/Button.d.ts` — `variant`; `@ui5/webcomponents/dist/types/ButtonDesign.d.ts`        |
| Tone vocabulary       | `@mui/material/Button/Button.d.ts` — `color`; `@ui5/webcomponents/dist/types/ButtonDesign.d.ts`          |
| Size tiers            | `@mui/material/Button/Button.d.ts` — `small \| medium \| large`                                          |
| Control metrics       | `@ui5/webcomponents/dist/generated/themes/sap_horizon/parameters-bundle.css.js` — `--_ui5_button_base_*` |
| Focus ring metrics    | `@ui5/webcomponents/dist/css/themes/Button.css` — `--_ui5_button_focused_border`                         |
| Unfilled variant wash | `@ui5/webcomponents/dist/css/themes/Button.css` — `Transparent` design tokens                            |

### Icons - `src/icons/`

| Concern                       | Source                                                                                                                                          |
| ----------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| Decorative by default         | `@mui/material/SvgIcon/SvgIcon.js` - `aria-hidden: true` unless `titleAccess` is set; `focusable: "false"` unconditionally                      |
| Named form                    | `@mui/material/SvgIcon/SvgIcon.js` - `role: "img"` plus a `<title>` child when `titleAccess` is set                                             |
| Naming of the accessible name | `@ui5/webcomponents/dist/Icon.d.ts` - `accessibleName`; "Every icon should have a text alternative in order to calculate its accessible name"   |
| Decorative / image / role     | `@ui5/webcomponents/dist/types/IconMode.d.ts` - `Decorative` (`role="presentation"` + `aria-hidden`) vs `Image` (`role="img"`) vs `Interactive` |
| One module per icon           | `@ui5/webcomponents-icons/dist/<name>.js` - the published shape of a large SVG set: a module per glyph, not one barrel                          |
| Grid and sizing               | `@ui5/webcomponents/dist/Icon.d.ts` - "set `font-size` on the `ui5-icon` host element" to control glyph size; `em` adopted for the same reason  |
| Default export per icon       | `@mui/icons-material/<Name>.js` - `exports.default = createSvgIcon(...)`, one named glyph per module                                            |

Rejected: `variant` / `filled` / `outlined` as a runtime prop
(`@mui/icons-material/utils/createSvgIcon.js`) - it is a build-time choice baked into which module
you import, so a prop would mean shipping both variants of every icon to offer one.
Rejected: `fontSize` as an enumerated ladder (`@mui/material/SvgIcon/SvgIcon.js`) - the icon
vocabulary here is the three control tokens plus any CSS length, not a closed scale.
Rejected: an `Icon` component wrapper (`@ui5/webcomponents/dist/Icon.d.ts`) - that element
exists to select a glyph from a registry by name at runtime; a module-per-icon API does not
need a runtime registry, and adding one would put the whole set in every bundle.

The geometry is original. Every glyph is drawn on a shared 24 unit grid from a small set of
primitives, and none of it is traced from either library. What both libraries were read for is
the _API_ above.

Which glyphs to draw, and which to decline, was settled against the same two libraries: a name
that already ships here under another spelling is not drawn again. `Automatic` is a
three-quarter ring with an arrowhead, so there is no `Refresh`; `Create` is a pencil, so there
is no `Edit`; `Approve` is a disc with a tick cut out of it, so there is no `Success`; `Cancel`
is a ring with a cross, so there is no `Error`; `Checklist` is three ticked rows, so there is
neither `Task` nor `Priority`; `FullScreen` is the four arrows, so `Expand` and `Collapse` were
drawn twice and discarded twice - the box-and-arrow form is the same eight pixels either way at
20px.

`Build` is the one entry here that has changed rather than held: it shipped as a toothed cog,
which is a settings glyph under a build glyph's name, so adding `Settings` meant `Build` had to
give the gear up. It is a spanner now, which is what the name always meant. The rule itself is
unchanged - one glyph, one name - and the reason it is recorded is that this was the only way to
add `Settings` without shipping two cogs.

Declined on the same grounds after the third batch of a hundred: `Sms` (`ChatBubble` is already
a bubble with lines), `NavigateBefore` / `NavigateNext` (`SkipPrevious` / `SkipNext` stood up),
`Description` (`Note`), `Percent` (the inside of `LocalOffer`), `Replay` (`Automatic`), `Clear`
(a second `Cancel`), `Pending` / `Brightness` / `Storage` / `Inventory` (against `Timer`, `Sun`,
`Database`, `Dns`), `Hub` (against `Lan`), and `Forum` - the set already had `Chat`,
`ChatBubble` and `Comment`, and a fourth speech bubble is not a fourth idea. `Pin` was drawn,
looked next to `PushPin`, and was withdrawn for the same reason.

Path data is restricted to the moveto, lineto, `H`, `V`, arc and closepath commands and their
relative forms. That is a consequence of how the set is checked rather than of either library's
drawing style: `src/icons/icons.test.tsx` bounds-checks each glyph by parsing its own `d`,
because jsdom implements neither `getBBox` nor canvas, and a parser that only has a handful of
commands to understand is one that can be read. A cubic may appear, but nothing relative may
follow it in the same subpath, because the parser reads `C`/`S`/`Q` as bare point lists without
advancing the current point; the drawn-out curves in the set are arcs, which advance correctly.

### Badge - `src/components/badge/`

| Choice             | Source                                                                                                    |
| ------------------ | --------------------------------------------------------------------------------------------------------- |
| Count, limit, zero | `@mui/material/Badge/Badge.d.ts` - `badgeContent`, `max` (99), `showZero`, `invisible`                    |
| Where it sits      | `@mui/material/Badge/Badge.d.ts` - `overlap`, `anchorOrigin`; ours is one `placement` in logical words    |
| Dot                | `@mui/material/Badge/Badge.d.ts` - `variant="dot"`; `@ui5/webcomponents/dist/ButtonBadge.d.ts` - `design` |

`pulse`, `ring` and a spoken `label` are our own.

### Kbd - `src/components/kbd/`

| Choice          | Source                                                                                 |
| --------------- | -------------------------------------------------------------------------------------- |
| Nested elements | HTML standard, "The kbd element": a `kbd` for each key inside a `kbd` for the shortcut |
| Names of keys   | `useHotkey` in `src/hooks.ts`, so that one string shows a shortcut and makes it work   |

Neither library has it.

### Breadcrumbs - `src/components/breadcrumbs/`

| Choice                             | Source                                                                                                                            |
| ---------------------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| Collapsing                         | `@mui/material/Breadcrumbs/Breadcrumbs.d.ts` - `maxItems`, `itemsBeforeCollapse`, `itemsAfterCollapse`, `expandText`, `separator` |
| Collapse to what fits, into a list | `@ui5/webcomponents/dist/Breadcrumbs.d.ts` - overflow into a popover, `item-click`                                                |
| Item shape                         | `@ui5/webcomponents/dist/BreadcrumbsItem.d.ts` - `href`, `accessibleName`                                                         |
| ARIA                               | WAI-ARIA APG, breadcrumb                                                                                                          |

### NumberField - `src/components/number-field/`

| Choice                                 | Source                                                                                     |
| -------------------------------------- | ------------------------------------------------------------------------------------------ |
| Value and limits                       | `@ui5/webcomponents/dist/StepInput.d.ts` - `value`, `min`, `max`, `step`, `valuePrecision` |
| Keys, wheel, buttons off at the limits | `@ui5/webcomponents/dist/StepInput.d.ts` - arrow and page keys, wheel, disabled buttons    |
| ARIA                                   | WAI-ARIA APG, spinbutton                                                                   |

Library A has no number field. Formats go through `Intl.NumberFormat`, and `null` is an empty field.

### SearchField - `src/components/search-field/`

| Choice                  | Source                                                                                                                                              |
| ----------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| Clear, loading, submit  | `@ui5/webcomponents-fiori/dist/SearchField.d.ts` - `showClearIcon`, `value`, `placeholder`; `@ui5/webcomponents-fiori/dist/Search.d.ts` - `loading` |
| Controls inside the box | `@mui/material/InputBase/InputBase.d.ts` - `startAdornment`, `endAdornment`                                                                         |

Scopes are left out: put a `Select` in `endAction`. The delay and the shortcut are our own.

### MultiCombobox - `src/components/multi-combobox/`

| Choice               | Source                                                                                                                                                                   |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Options of any type  | `@mui/material/useAutocomplete/useAutocomplete.d.ts` - `multiple`, `getOptionLabel`, `getOptionKey`, `getOptionDisabled`, `groupBy`, `filterSelectedOptions`, `freeSolo` |
| Folding chips        | `@mui/material/Autocomplete/Autocomplete.d.ts` - `limitTags`, `getLimitTagsText`                                                                                         |
| Select all, clear    | `@ui5/webcomponents/dist/MultiComboBox.d.ts` - `showSelectAll`, `showClearIcon`, `selection-change`                                                                      |
| Moving through chips | `@ui5/webcomponents/dist/Tokenizer.d.ts` - `token-delete`, arrow keys                                                                                                    |
| ARIA                 | WAI-ARIA APG, combobox with a multi-select listbox                                                                                                                       |

The list stays open after a choice. Library A closes it unless told not to.

### DateRangeField - `src/components/date-range-field/`

| Choice                | Source                                                                                                          |
| --------------------- | --------------------------------------------------------------------------------------------------------------- |
| One field, two months | `@ui5/webcomponents/dist/DateRangePicker.d.ts` - `delimiter`, `showTwoMonths`, `startDateValue`, `endDateValue` |
| Presets               | `@ui5/webcomponents/dist/DynamicDateRange.d.ts` - named ranges                                                  |
| Limits                | `@ui5/webcomponents/dist/DatePicker.d.ts` - `minDate`, `maxDate`                                                |

Rejected: one input with both dates as text. Two inputs can each be named, checked and corrected. Library A has none in its core package.

### FileUpload - `src/components/file-upload/`

| Choice                | Source                                                                                                                                 |
| --------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| Choosing and checking | `@ui5/webcomponents/dist/FileUploader.d.ts` - `accept`, `multiple`, `maxFileSize`, `file-size-exceed`                                  |
| Item states           | `@ui5/webcomponents-fiori/dist/UploadCollectionItem.d.ts` - `fileName`, `progress`, `uploadState`, retry, terminate, delete, thumbnail |

Library A has none. The upload itself, with an `AbortSignal`, is our own.

### Toaster - `src/components/toaster/`

| Choice                      | Source                                                                                              |
| --------------------------- | --------------------------------------------------------------------------------------------------- |
| Placement and time          | `@ui5/webcomponents/dist/Toast.d.ts` - `duration`, `placement`, `open`, `close`                     |
| Queue, pause, close reasons | `@mui/material/Snackbar/Snackbar.d.ts` - one at a time, `autoHideDuration`, `onClose` with a reason |

`toast()` from anywhere, the shared queue and following a promise are our own.

### SideNav - `src/components/side-nav/`

| Choice                       | Source                                                                                                                                                                    |
| ---------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Structure                    | `@ui5/webcomponents-fiori/dist/SideNavigation.d.ts` - `items`, `fixedItems`, `header`, `collapsed`; `@ui5/webcomponents-fiori/dist/SideNavigationGroup.d.ts` - `expanded` |
| Item shape                   | `@ui5/webcomponents-fiori/dist/SideNavigationItem.d.ts` - `text`, `icon`, `href`, `items`, `expanded`, `disabled`                                                         |
| Density and the selected row | `@mui/material/ListItemButton/ListItemButton.d.ts` - `selected`, `dense`                                                                                                  |

Rejected: `role="tree"`, which library B uses. A list of links with disclosure buttons keeps the keys people know from every other page.

### ProgressRing - `src/components/progress-ring/`

| Choice                 | Source                                                                                                                 |
| ---------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| Value, size, thickness | `@mui/material/CircularProgress/CircularProgress.d.ts` - `value`, `min`, `max`, `size`, `thickness`, `enableTrackSlot` |

Library B has none. The gauge, the middle and the words for the value are our own. A ring with no value is `Spinner`.

### ButtonGroup - `src/components/button-group/`

| Choice                        | Source                                                                                                            |
| ----------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| Props shared with the buttons | `@mui/material/ButtonGroup/ButtonGroup.d.ts` - `variant`, `size`, `color`, `disabled`, `orientation`, `fullWidth` |

`attached={false}` is our own.

### AvatarGroup - `src/components/avatar-group/`

| Choice             | Source                                                                                               |
| ------------------ | ---------------------------------------------------------------------------------------------------- |
| Limit and count    | `@mui/material/AvatarGroup/AvatarGroup.d.ts` - `max`, `total`, `renderSurplus`, `spacing`, `variant` |
| Pressing the count | `@ui5/webcomponents/dist/AvatarGroup.d.ts` - `overflow` event, `overflowButton`                      |

`stacking` is our own.

### SplitButton - `src/components/split-button/`

| Choice               | Source                                                                                                |
| -------------------- | ----------------------------------------------------------------------------------------------------- |
| Two halves, one look | `@ui5/webcomponents/dist/SplitButton.d.ts` - `design`, `disabled`, `activeArrowButton`, `arrow-click` |
| Keys                 | WAI-ARIA APG, menu button                                                                             |

Library B makes it one tab stop with keys of its own. Ours is two buttons, which need no explaining.

### TimeField - `src/components/time-field/`

| Choice                 | Source                                                                                      |
| ---------------------- | ------------------------------------------------------------------------------------------- |
| Value and format apart | `@ui5/webcomponents/dist/TimePicker.d.ts` - `value`, `valueFormat`, `displayFormat`, `open` |
| Columns                | WAI-ARIA APG, listbox                                                                       |

Library A has none in its core package. Rejected: a clock face, which is slow with a keyboard and hard to read out.

### DateTimeField - `src/components/date-time-field/`

| Choice               | Source                                                                                                      |
| -------------------- | ----------------------------------------------------------------------------------------------------------- |
| One field, one popup | `@ui5/webcomponents/dist/DateTimePicker.d.ts`, on `DatePicker.d.ts` - `minDate`, `maxDate`, `formatPattern` |

### Tree - `src/components/tree/`

| Choice            | Source                                                                                                     |
| ----------------- | ---------------------------------------------------------------------------------------------------------- |
| Selection, toggle | `@ui5/webcomponents/dist/Tree.d.ts` - `selectionMode`, `item-toggle`, `noDataText`                         |
| Item shape        | `@ui5/webcomponents/dist/TreeItem.d.ts` - `text`, `additionalText`, `icon`; base `expanded`, `hasChildren` |
| Keys and roles    | WAI-ARIA APG, tree view                                                                                    |

Checking a folder with its contents is our own.

### Toolbar - `src/components/toolbar/`

| Choice     | Source                                                                                                                                              |
| ---------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| Overflow   | `@ui5/webcomponents/dist/ToolbarButton.d.ts` - `overflowPriority`; `@ui5/webcomponents/dist/Toolbar.d.ts` - `overflowButtonAccessibleName`, `items` |
| Arrow keys | WAI-ARIA APG, toolbar                                                                                                                               |

`Toolbar` of library A is a layout box and has no keys.

### Rating - `src/components/rating/`

| Choice                  | Source                                                                                                             |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------ |
| Value, precision, hover | `@mui/material/Rating/Rating.d.ts` - `precision`, `max`, `readOnly`, `onChangeActive`, `getLabelText`, `emptyIcon` |
| One slider              | `@ui5/webcomponents/dist/RatingIndicator.d.ts` - `value`, `max`, `readonly`; keys; WAI-ARIA APG, rating slider     |

Rejected: radio buttons, one for each step, which library A uses. Ten of them for half stars is a lot to go through.

### ExpandableText - `src/components/expandable-text/`

| Choice   | Source                                                                          |
| -------- | ------------------------------------------------------------------------------- |
| In place | `@ui5/webcomponents/dist/ExpandableText.d.ts` - `maxCharacters`, `overflowMode` |

Rejected: counting characters. Lines are what people see, and the text stays whole in the page.

### BottomNav - `src/components/bottom-nav/`

| Choice          | Source                                                                                                                                                                            |
| --------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Items and names | `@mui/material/BottomNavigation/BottomNavigation.d.ts` - `showLabels`, `value`; `@mui/material/BottomNavigationAction/BottomNavigationAction.d.ts` - `icon`, `label`, `showLabel` |

It is a `nav` with links, and marks the page with `aria-current`.

### Splitter - `src/components/splitter/`

| Choice         | Source                        |
| -------------- | ----------------------------- |
| Roles and keys | WAI-ARIA APG, window splitter |

Neither library has one in the installed packages. Closing a panel with Enter is part of the pattern.

### Carousel - `src/components/carousel/`

| Choice              | Source                                                                                                                               |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| Pages, arrows, dots | `@ui5/webcomponents/dist/Carousel.d.ts` - `cyclic`, `itemsPerPage`, `hideNavigationArrows`, `hidePageIndicator`, `pageIndicatorType` |
| Names, pause        | WAI-ARIA APG, carousel                                                                                                               |

Moving is the browser's own scrolling and snapping, not a transform.

### ColorPicker - `src/components/color-picker/`

| Choice                | Source                                                                          |
| --------------------- | ------------------------------------------------------------------------------- |
| Area, hue, alpha, hex | `@ui5/webcomponents/dist/ColorPicker.d.ts` - `value`, `simplified`              |
| Swatches              | `@ui5/webcomponents/dist/ColorPalettePopover.d.ts` - `colors`, `showMoreColors` |

Library A has none. The area is one `slider` that reads both values.

### Transition - `src/components/transition/`

| Choice                                   | Source                                                                          |
| ---------------------------------------- | ------------------------------------------------------------------------------- |
| Effects, `appear`, `direction`, `easing` | `@mui/material/Fade`, `Grow`, `Zoom`, `Slide` - `appear`, `easing`, `direction` |
| Groups with `key`                        | `@types/react-transition-group/TransitionGroup.d.ts`                            |

One component with an `effect`, in place of one for each. The movement is the Web Animations API with our own tokens. `blur`, `flip`, `stagger` and the movement of the other items are our own.

### CheckboxGroup - `src/components/checkbox-group/`

| Choice                | Source                                                |
| --------------------- | ----------------------------------------------------- |
| One value, `options`  | `antd/es/checkbox/Group.d.ts` - `options`, `disabled` |
| Layout                | `@mui/material/FormGroup/FormGroup.d.ts` - `row`      |
| `fieldset`, mixed box | WAI-ARIA APG, checkbox                                |

The cards, the chips, `selectAll` and `maxSelected` are our own.

### OneTimeCodeField - `src/components/one-time-code-field/`

| Choice                       | Source                                                                      |
| ---------------------------- | --------------------------------------------------------------------------- |
| `length`, `mask`, separators | `antd/es/input/OTP/index.d.ts` - `length`, `mask`, `separator`, `formatter` |
| `autocomplete`               | HTML, `one-time-code`                                                       |

The other library has an input for each digit. Here it is one input over drawn boxes, so that filling in and pasting are the browser's.

### EditableText - `src/components/editable-text/`

| Choice                        | Source                                                                                     |
| ----------------------------- | ------------------------------------------------------------------------------------------ |
| Icon or text to start, limits | `antd/es/typography/Base/index.d.ts` - `editable`: `triggerType`, `maxLength`, `enterIcon` |

Waiting for a promise, failing and `onLeave` are our own.

### MentionField - `src/components/mention-field/`

| Choice                     | Source                                                         |
| -------------------------- | -------------------------------------------------------------- |
| Prefixes, options, loading | `antd/es/mentions/index.d.ts` - `prefix`, `options`, `loading` |
| The list                   | WAI-ARIA APG, combobox with a listbox popup                    |

The colouring behind the text and the list of mentions in `onValueChange` are our own.

### LoadingOverlay - `src/components/loading-overlay/`

| Choice                     | Source                                                                          |
| -------------------------- | ------------------------------------------------------------------------------- |
| Delay, whole page, percent | `antd/es/spin/index.d.ts` - `delay`, `fullscreen`, `percent`, `description`     |
| Delay, text                | `@ui5/webcomponents/dist/BusyIndicator.d.ts` - `delay`, `text`, `textPlacement` |
| Cover                      | `@mui/material/Backdrop/Backdrop.d.ts`                                          |

`inert` content, `minDuration` and cancelling are our own.

### Countdown - `src/components/countdown/`

| Choice                   | Source                                                        |
| ------------------------ | ------------------------------------------------------------- |
| Both directions, the end | `antd/es/statistic/Timer.d.ts` - `type`, `format`, `onFinish` |
| Role                     | WAI-ARIA, `timer`                                             |

There is no format string: the names of the units come from `Intl`.

### QRCode - `src/components/qr-code/`

| Choice                            | Source                                                                     |
| --------------------------------- | -------------------------------------------------------------------------- |
| Status, colours, icon, correction | `antd/es/qr-code/interface.d.ts` - `status`, `errorLevel`, `icon`, `color` |
| The code itself                   | ISO/IEC 18004, model 2, versions 1 to 40                                   |

The encoder is written from the standard. While it was made, every version, level and mode was read back with one of two decoders, which are not a dependency.

### Tour - `src/components/tour/`

| Choice             | Source                                                                      |
| ------------------ | --------------------------------------------------------------------------- |
| Steps, mask, looks | `antd/es/tour/interface.d.ts` - `steps`, `mask`, `type`, `indicatorsRender` |
| Focus              | WAI-ARIA APG, dialog                                                        |

The gliding light, waiting for a target and `interactive` are our own.

### ImageViewer - `src/components/image-viewer/`

| Choice                       | Source                                          |
| ---------------------------- | ----------------------------------------------- |
| Preview of a set, a fallback | `antd/es/image/index.d.ts`, `PreviewGroup.d.ts` |
| Focus and keys               | WAI-ARIA APG, dialog and carousel               |

Zoom and pull are pointer events of our own.

### TreeSelect - `src/components/tree-select/`

| Choice                            | Source                                                                                                                                |
| --------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| Checking, what is reported, lines | `antd/es/tree-select/index.d.ts`, `@rc-component/tree-select/es/TreeSelect.d.ts` - `treeCheckable`, `showCheckedStrategy`, `treeLine` |
| The tree                          | As `Tree`; WAI-ARIA APG, tree view                                                                                                    |

A button that opens a dialog with a search and a tree, and not a combobox, because a tree is not a list of options.

### CascadeSelect - `src/components/cascade-select/`

| Choice                         | Source                                                                                                                                 |
| ------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------- |
| Steps, loading, stopping early | `antd/es/cascader/index.d.ts`, `@rc-component/cascader/es/Cascader.d.ts` - `loadData`, `expandTrigger`, `changeOnSelect`, `showSearch` |
| Roles and keys                 | WAI-ARIA APG, tree view                                                                                                                |

The columns are one tree, drawn sideways.

### Chat - `src/components/chat/`

| Choice                                  | Source                                                  |
| --------------------------------------- | ------------------------------------------------------- |
| The parts: messages, waiting, following | The public component table and stories at reltio.design |
| Keyboard and region                     | WAI-ARIA APG, scrollable region; WCAG 2.1.1             |

The groups, the days, the counting button and reading out are our own. No code of the source was read, only its published pages.

### ChatComposer - `src/components/chat-composer/`

| Choice                       | Source          |
| ---------------------------- | --------------- |
| Files, suggestions, stopping | As `Chat`       |
| Files                        | As `FileUpload` |

Built on `Textbox`. Keeping a text that is too long is our own choice.

### CommandPalette - `src/components/command-palette/`

| Choice         | Source                                      |
| -------------- | ------------------------------------------- |
| Roles and keys | WAI-ARIA APG, combobox with a listbox popup |
| The dialog     | As `Dialog`                                 |

How results are ranked, the lists inside lists and `recent` are our own. So are the `actions` of a row: options beside their
item, because ARIA takes everything inside an option for text.

### Sparkline - `src/components/sparkline/`

| Choice           | Source                                                  |
| ---------------- | ------------------------------------------------------- |
| What it is for   | The public component table and stories at reltio.design |
| Naming a picture | WAI-ARIA, `img`; WAI-ARIA Graphics                      |

The curve is a monotone cubic, written from the published method, so it never passes the values it joins.

### Charts - `src/internal/chart-*.ts*`

For `line-chart`, `bar-chart`, `pie-chart`, `scatter-chart`, `heatmap-chart`, `radar-chart` and `gauge-chart`.

Behaviour was compared with the public documentation of two chart libraries. No code was copied from either.

| Choice                               | Source                                                                                                  |
| ------------------------------------ | ------------------------------------------------------------------------------------------------------- |
| Which charts                         | The 28 charts of a finance app that will use this library                                               |
| Lines, areas and bars from one frame | Recharts, `ComposedChart`, `ReferenceLine`, `Bar.maxBarSize`; ECharts, `series.barMaxWidth`, `markLine` |
| Legend that hides a series           | ECharts, `legend.selectedMode`                                                                          |
| Tooltip for a whole label            | ECharts, `tooltip.trigger: "axis"`; Recharts, `Tooltip.shared`                                          |
| Fewer points on long lines           | ECharts, `series-line.sampling: "minmax"`                                                               |
| Rings as a polygon or a circle       | ECharts, `radar.shape`; Recharts, `PolarGrid.gridType`                                                  |
| Dial, ticks and needle               | ECharts, `series-gauge`                                                                                 |
| Role of the dial                     | WAI-ARIA APG, meter                                                                                     |

The way through the values with the arrow keys, the summaries, the colours and the props of each series are our own.

### TrendValue - `src/components/trend-value/`

| Choice         | Source                                                       |
| -------------- | ------------------------------------------------------------ |
| What it is for | Two finance apps that will use this library write it by hand |

The signs, the words that are read and the rounding are our own.

### Meter - `src/components/meter/`

| Choice          | Source                                                                                                                       |
| --------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| Role and values | WAI-ARIA APG, meter                                                                                                          |
| Gauge           | `@mui/x-charts/Gauge/Gauge.d.ts`, `GaugeReferenceArc.d.ts`, `GaugeValueArc.d.ts`: an arc for the scale and one for the value |

The zones, the target and the marker are our own.

### CalendarHeatmap - `src/components/calendar-heatmap/`

| Choice                  | Source                                                       |
| ----------------------- | ------------------------------------------------------------ |
| What it is for          | Two finance apps that will use this library write it by hand |
| One stop and arrow keys | WAI-ARIA APG, roving focus in a grid                         |

The layout by weeks is a common pattern of the web. The scales and the summary are our own.

## Secondary components

Built from primary components, so most behaviour is already covered above. These entries cover the API of the
block itself.

### StatGroup - `src/components/stat-group/`

| Choice                | Source                                                                                                                                       |
| --------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| Label and figure pair | `@ui5/webcomponents/dist/ListItemStandard.d.ts` - `text`, `additionalText`: a label with its value. Drawn as `<dl>` here, which neither does |
| Surface               | `@mui/material/Card/Card.d.ts` - a plain surface with no roles; `Tile` here                                                                  |

Neither library has a joined strip of figures. The layout is our own.

### SectionHeader - `src/components/section-header/`

| Choice               | Source                                                                                        |
| -------------------- | --------------------------------------------------------------------------------------------- |
| Slots                | `@ui5/webcomponents-fiori/dist/DynamicPageTitle.d.ts` - `heading`, `subheading`, `actionsBar` |
| Overline             | `@mui/material/Typography/Typography.d.ts` - the `overline` variant                           |
| Rank apart from look | `@mui/material/Typography/Typography.d.ts` - `variant` with `component`; `titleAs` here       |

### FeatureList - `src/components/feature-list/`

| Choice     | Source                                                                                                                                                   |
| ---------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Item shape | `@mui/material/ListItemText/ListItemText.d.ts` - `primary`, `secondary`; `@ui5/webcomponents/dist/ListItemStandard.d.ts` - `text`, `description`, `icon` |

`title` and `description` are used for the names, as in the other secondary components.

### StepCards - `src/components/step-cards/`

| Choice     | Source                                                                                  |
| ---------- | --------------------------------------------------------------------------------------- |
| Item shape | `@ui5/webcomponents-fiori/dist/TimelineItem.d.ts` - `titleText`, `subtitleText`, `icon` |

Not the wizard or stepper of either library: those are controls, and this is static text in an `<ol>`.

### ActionCard - `src/components/action-card/`

| Choice                   | Source                                                                                                                                                                           |
| ------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Whole card is the target | `@mui/material/CardActionArea/CardActionArea.d.ts` - a button that wraps the content                                                                                             |
| Slots                    | `@mui/material/CardHeader/CardHeader.d.ts` - `title`, `subheader`, `avatar`, `action`; `@ui5/webcomponents/dist/CardHeader.d.ts` - `titleText`, `subtitleText`, `additionalText` |

Rejected: wrapping the content in the control. Its name becomes every word on the card, and no second control fits inside. A stretched title link gives the same target.

### FilterBar - `src/components/filter-bar/`

| Choice           | Source                                                                                      |
| ---------------- | ------------------------------------------------------------------------------------------- |
| Search field     | `@ui5/webcomponents-fiori/dist/SearchField.d.ts` - `value`, `placeholder`, `accessibleName` |
| Categories       | `@ui5/webcomponents/dist/SegmentedButton.d.ts` - `selectionMode`, `selection-change`        |
| Ends of the bar  | `@ui5/webcomponents/dist/Bar.d.ts` - `startContent`, `endContent`                           |
| Panel of filters | WAI-ARIA APG, dialog, as `Popover`                                                          |

### CheckList - `src/components/check-list/`

| Choice          | Source                                                                        |
| --------------- | ----------------------------------------------------------------------------- |
| Item shape      | `@mui/material/ListItemText/ListItemText.d.ts` - `primary`, `secondary`       |
| Decorative icon | `@mui/material/ListItemIcon/ListItemIcon.d.ts` - an icon slot before the text |

### CallToAction - `src/components/call-to-action/`

| Choice                  | Source                                                                                                        |
| ----------------------- | ------------------------------------------------------------------------------------------------------------- |
| Slots                   | `@ui5/webcomponents-fiori/dist/IllustratedMessage.d.ts` - `titleText`, `subtitleText`, actions                |
| Actions beside or below | `@ui5/webcomponents-fiori/dist/HeroBanner.d.ts` - `overlineText`, `headerText`, `actions`, `actionsPlacement` |

### PageFooter - `src/components/page-footer/`

| Choice               | Source                                                            |
| -------------------- | ----------------------------------------------------------------- |
| Ends of the last row | `@ui5/webcomponents/dist/Bar.d.ts` - `startContent`, `endContent` |

Neither library has a site footer. The layout is our own.

### MetricPanel - `src/components/metric-panel/`

| Choice | Source                                                                                                                                                           |
| ------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Header | `@ui5/webcomponents/dist/CardHeader.d.ts` - `titleText`, `additionalText`, `action`; `@mui/material/CardHeader/CardHeader.d.ts` - `title`, `subheader`, `action` |

The trend and the supporting figures are our own.

### DataTable - `src/components/data-table/`

| Choice                 | Source                                                                                                                                                                          |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Pages                  | `@mui/material/TablePagination/TablePagination.d.ts` - `count`, `page`, `rowsPerPage`, `rowsPerPageOptions`, `labelDisplayedRows`                                               |
| Sorting                | `@mui/material/TableSortLabel/TableSortLabel.d.ts` - `active`, `direction`; `@ui5/webcomponents/dist/TableHeaderCell.d.ts` - `sortIndicator`, `width`, `minWidth`, `importance` |
| Selection              | `@ui5/webcomponents/dist/TableSelectionMulti.d.ts` - `selected`, `headerSelector`                                                                                               |
| States                 | `@ui5/webcomponents/dist/Table.d.ts` - `noDataText`, `loading`, `alternateRowColors`, `row-click`                                                                               |
| Search and filters     | `@mui/x-data-grid/models/gridFilterModel.d.ts` - `quickFilterValues`; `gridFilterOperator.d.ts` - one list of operators for each type                                           |
| Editing                | `@mui/x-data-grid/models/props/DataGridProps.d.ts` - `processRowUpdate`: a promise, and going back when it fails                                                                |
| Headings over headings | `@mui/x-data-grid/models/gridColumnGrouping.d.ts`                                                                                                                               |
| Saved views            | `@mui/x-data-grid/hooks/features/statePersistence/` - the idea of one object to save                                                                                            |
| Keys in cells          | WAI-ARIA APG, grid pattern, data grid; `aria-rowcount`, `aria-rowindex`                                                                                                         |
| Row actions            | `@ui5/webcomponents/dist/Table.d.ts` - `rowActionCount`                                                                                                                         |
| CSV                    | RFC 4180; OWASP, CSV injection                                                                                                                                                  |

The two kits have the parts of a table and not the table. The grid package was read for 0.8.0, for its API only. Its groups,
rows in rows and pinned columns are in a paid package that was not read: those are our own. The table stays a native
one, and becomes an ARIA grid only when its cells can be reached.

### EmptyState - `src/components/empty-state/`

| Choice | Source                                                                                                                 |
| ------ | ---------------------------------------------------------------------------------------------------------------------- |
| Slots  | `@ui5/webcomponents-fiori/dist/IllustratedMessage.d.ts` - `titleText`, `subtitleText`, `design`, actions, `decorative` |

No illustrations are shipped: `icon` or your own `media`.

### ConfirmDialog - `src/components/confirm-dialog/`

| Choice         | Source                                                                                                          |
| -------------- | --------------------------------------------------------------------------------------------------------------- |
| Frame and role | As `Dialog`: `alertdialog`                                                                                      |
| Initial focus  | `@ui5/webcomponents/dist/Popup.d.ts` - `initialFocus`; WAI-ARIA APG, alert dialog: the least destructive action |

The promise, the failure text and the typed word are our own.

### ConfirmPopover - `src/components/confirm-popover/`

| Choice                 | Source                                                                               |
| ---------------------- | ------------------------------------------------------------------------------------ |
| Question by the button | `antd/es/popconfirm/index.d.ts` - `onConfirm`, `okType`, `showCancel`, `description` |
| Initial focus          | As `ConfirmDialog`                                                                   |

The promise, the failure text and `skip` are our own.

### CopyButton - `src/components/copy-button/`

| Choice              | Source                                            |
| ------------------- | ------------------------------------------------- |
| Copied for a moment | `antd/es/typography/Base/index.d.ts` - `copyable` |

The field and fetching the text on press are our own.

### PasswordField - `src/components/password-field/`

| Choice                         | Source                                                           |
| ------------------------------ | ---------------------------------------------------------------- |
| Button to show it              | `antd/es/input/Password.d.ts` - `visibilityToggle`, `iconRender` |
| `aria-pressed`, `autocomplete` | WAI-ARIA, `button`; HTML, `current-password` and `new-password`  |

The strength, the rules, the Caps Lock hint and hiding again are our own.

### ErrorBoundary - `src/components/error-boundary/`

| Choice      | Source                                                                  |
| ----------- | ----------------------------------------------------------------------- |
| Catching    | React documentation, `getDerivedStateFromError` and `componentDidCatch` |
| The message | As `EmptyState`; WAI-ARIA, `alert`                                      |

`resetKeys`, the three displays and the details are our own.

### BarList - `src/components/bar-list/`

| Choice             | Source                                                       |
| ------------------ | ------------------------------------------------------------ |
| What it is for     | Two finance apps that will use this library write it by hand |
| Limit and the rest | As `List` and `ExpandableText`                               |

Drawn with our own list and text.

### RecordCard - `src/components/record-card/`

| Choice                   | Source                                                                                |
| ------------------------ | ------------------------------------------------------------------------------------- |
| Header, content, actions | `@mui/material/CardHeader/CardHeader.d.ts` - `avatar`, `title`, `subheader`, `action` |
| One target               | As `ActionCard`                                                                       |

The figure, the facts and the checkbox are our own.

### PeriodNavigator - `src/components/period-navigator/`

| Choice           | Source                                                       |
| ---------------- | ------------------------------------------------------------ |
| What it is for   | Two finance apps that will use this library write it by hand |
| Writing a period | ECMA-402, `Intl.DateTimeFormat.prototype.formatRange`        |

The units and the callbacks are our own.

### KeyValueList - `src/components/key-value-list/`

| Choice             | Source                                                                                  |
| ------------------ | --------------------------------------------------------------------------------------- |
| Label beside value | `@ui5/webcomponents/dist/Form.d.ts` - `accessibleMode="Display"`, `labelSpan`, `layout` |

A `dl`, with a total of our own.

### PageHeader - `src/components/page-header/`

| Choice | Source                                                                                                                        |
| ------ | ----------------------------------------------------------------------------------------------------------------------------- |
| Slots  | `@ui5/webcomponents-fiori/dist/DynamicPageTitle.d.ts` - `heading`, `subheading`, `breadcrumbs`, `actionsBar`, `navigationBar` |

Rejected: a header that shrinks while scrolling. It moves the page under the reader.

### AppShell - `src/components/app-shell/`

| Choice               | Source                                                                                  |
| -------------------- | --------------------------------------------------------------------------------------- |
| Frame and collapsing | `@ui5/webcomponents-fiori/dist/NavigationLayout.d.ts` - `mode`, `header`, `sideContent` |

The drawer, the skip link and `aside` are our own.

### SettingRow - `src/components/setting-row/`

| Choice       | Source         |
| ------------ | -------------- |
| Label wiring | As `FormField` |

Neither library has it.

### ThemeSwitch - `src/components/theme-switch/`

| Choice | Source                                       |
| ------ | -------------------------------------------- |
| Parts  | `ToggleButtonGroup`, `Menu` and `IconButton` |

Neither library has it. The logic is `useColorScheme`.

### Timeline - `src/components/timeline/`

| Choice  | Source                                                                                           |
| ------- | ------------------------------------------------------------------------------------------------ |
| Items   | `@ui5/webcomponents-fiori/dist/TimelineItem.d.ts` - `titleText`, `subtitleText`, `icon`, `state` |
| Layouts | `@ui5/webcomponents-fiori/dist/Timeline.d.ts` - `layout`                                         |

`split`, `alternate` and `upcoming` are our own.

### UserMenu - `src/components/user-menu/`

| Choice | Source                                                                                              |
| ------ | --------------------------------------------------------------------------------------------------- |
| Slots  | `@ui5/webcomponents-fiori/dist/UserMenu.d.ts` - `menuItems`, `accounts`, `footer`, `sign-out-click` |

Switching accounts is left to `children`.

### Wizard - `src/components/wizard/`

| Choice | Source                                                                                                                                                                               |
| ------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Steps  | `@ui5/webcomponents-fiori/dist/Wizard.d.ts` - `contentLayout="SingleStep"`, `step-change`; `@ui5/webcomponents-fiori/dist/WizardStep.d.ts` - `titleText`, `subtitleText`, `disabled` |

The checks and the promise are our own. Rejected: all steps on one scrolling page.

### NotificationList - `src/components/notification-list/`

| Choice | Source                                                                                                                |
| ------ | --------------------------------------------------------------------------------------------------------------------- |
| Items  | `@ui5/webcomponents-fiori/dist/NotificationListItem.d.ts` - `showClose`, `avatar`, `importance`, `footnotes`, `state` |
| Events | `@ui5/webcomponents-fiori/dist/NotificationList.d.ts` - `item-click`, `item-close`, `noDataText`                      |

### Callout, BreakdownBar, PresetSlider, PricingCard, TableOfContents - `src/components/callout/`, `breakdown-bar/`, `preset-slider/`, `pricing-card/`, `table-of-contents/`

| Choice    | Source                                              |
| --------- | --------------------------------------------------- |
| All of it | Our own, from the needs in `docs/new-components.md` |

Neither library has them. The ARIA is that of the parts they are built from.

### MediaFeature - `src/components/media-feature/`

| Choice    | Source                                                                                                         |
| --------- | -------------------------------------------------------------------------------------------------------------- |
| All of it | Our own. `@ui5/webcomponents-fiori/dist/MediaGallery.d.ts` was read and is something else: it browses pictures |

### Small screens and touch

Read when every component was checked on a phone and a tablet.

| Choice                                  | Source                                                                                                             |
| --------------------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| Rows of 44px and more on touch          | `@mui/material/MenuItem/MenuItem.js` and `Autocomplete/Autocomplete.js` - `minHeight: 48` below `sm`               |
| `pointer: coarse` and not a width       | `@mui/material/Slider/Slider.js` - `@media (pointer: coarse)` grows the rail's padding                             |
| 16px text in fields                     | `@mui/material/InputBase/InputBase.js` - `body1`, which is 1rem                                                    |
| A message over the whole width          | `@mui/material/Snackbar/Snackbar.js` - `left: 8, right: 8` below `sm`                                              |
| `Pagination` and `Stepper` `responsive` | Our own. `@mui/material/Pagination/Pagination.js` wraps, and `Stepper` leaves the change of orientation to the app |

### Keys with Alt, Ctrl or Command

Read when every component was reviewed for keys that belong to the browser.

| Choice                                   | Source                                                                                                       |
| ---------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| Arrow keys with a modifier do nothing    | `@ui5/webcomponents-base/dist/Keys.js` - `isLeft`, `isRight` and the others end in `!hasModifierKeys(event)` |
| The same in `TabBar` and `Slider`        | Our own. `@mui/material/Tabs/Tabs.js` and `Slider/useSlider.js` do not look at modifiers                     |
| One message for the name of `Pagination` | `@mui/material/Pagination/Pagination.js` - `aria-label` is one text, "pagination navigation"                 |

### Search engines

Read when every component was reviewed for what a crawler gets. Neither library writes structured data, uses
`hidden="until-found"`, or sets `rel="prev"` and `"next"`.

| Choice                                                      | Source                                                                                                                                                   |
| ----------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Closed panels stay in the HTML                              | `@mui/material/Accordion/Accordion.js` and `Collapse/Collapse.js` - mounted unless `unmountOnExit`                                                       |
| `prerender` on `Dialog`, `Drawer`, `Popover`, `ImageViewer` | `@mui/material/Modal/Modal.d.ts` - `keepMounted`, "useful in SEO situation". Named otherwise, because ours mounts the content again when it opens        |
| Hidden steps of `Breadcrumbs` stay links in the page        | `@ui5/webcomponents/dist/BreadcrumbsTemplate.js` - the overflow keeps its links. `@mui/material/Breadcrumbs/Breadcrumbs.js` drops them                   |
| Pages as links                                              | `@mui/material/PaginationItem/PaginationItem.js` - `component` and `href`                                                                                |
| No `rel` by itself                                          | Against `@ui5/webcomponents/dist/Link.js`, which adds `noreferrer noopener` to a link of another site in a new tab. Browsers do the second by themselves |
| Pictures as `<img>`                                         | Against `@mui/material/CardMedia/CardMedia.js`, which draws a CSS background unless `component="img"`                                                    |
| Names of icons                                              | `@mui/material/SvgIcon/SvgIcon.js` - `titleAccess` as `<title>`; `@ui5/webcomponents/dist/IconTemplate.js` - the same                                    |
| Structured data, `until-found`, names as text in icon links | Our own                                                                                                                                                  |

## Versions

Read from `../referenceUILibraries/package.json` and the installed `package.json` before citing a
number; both use caret ranges and float on reinstall. At the time of writing: library A 9.4.0,
library B 2.27.2.
