# FormField, Label, HelperText

Field primitives for any control. `FormField` renders a real `<label for>`, a description
announced through `aria-describedby`, and shares the `invalid`, `required` and `disabled`
flags with the control inside it. Every field of the library reads those
flags automatically, but its own props win. A `Checkbox` or `Switch` with a `label` of its own takes only
`required` and `disabled`, because it may be one of several.

```tsx
<FormField label="Email" helperText="We never share it" required>
  <Textbox type="email" />
</FormField>

<FormField label="Colour" helperText="Any CSS colour">
  {(field) => <input {...field} />}
</FormField>
```

## Props

### FormField

| Prop                       | Type                                | Default     | Notes                                                                                                            |
| -------------------------- | ----------------------------------- | ----------- | ---------------------------------------------------------------------------------------------------------------- |
| `id`                       | `string`                            | generated   | The control's id. Generated ids are selector-safe.                                                               |
| `label`                    | `ReactNode`                         | —           | A `<label for>` pointing at the control.                                                                         |
| `helperText`               | `ReactNode`                         | —           | Its id is `${id}-helper`.                                                                                        |
| `reserveHelperSpace`       | `boolean`                           | `false`     | Keeps the row's height with no `helperText`.                                                                     |
| `invalid`                  | `boolean`                           | `false`     | Danger description; `aria-invalid` on the control.                                                               |
| `status`                   | `"warning" \| "success" \| "info"`  | —           | Something to say about the value that is not an error. Put the reason in `helperText`. `invalid` goes before it. |
| `required`                 | `boolean`                           | `false`     | Marker plus a hidden "Required" in the label.                                                                    |
| `disabled`                 | `boolean`                           | `false`     | Tells the control; dims the label.                                                                               |
| `layout`                   | `"stacked" \| "inline"`             | `"stacked"` | Inline puts the label beside the control.                                                                        |
| `children`                 | `ReactNode \| (field) => ReactNode` | —           | The function form receives props to spread.                                                                      |
| `classNames` / `slotProps` | per part: `root`, `label`, `helper` | —           |                                                                                                                  |
| `messages`                 | `Messages`                          | —           | Replaces the built-in strings, for translation. `UIReloadConfigProvider` sets them for the whole app.            |

### Label

`htmlFor`, `required` and `disabled`, each defaulting from the enclosing `FormField`.

### HelperText

`id`, `invalid` and `status`, each defaulting from the enclosing `FormField`.

## CSS contract

```
.uir-form-field            data-layout, data-invalid, data-status, data-disabled
.uir-form-field__label     the Label
.uir-form-field__control   wraps the control
.uir-form-field__helper    the HelperText; data-reserved when empty and reserved
.uir-label                 data-required, data-disabled
.uir-label__marker         the visible asterisk, aria-hidden
.uir-helper-text           data-invalid, data-status
```

Tokens (read, never declared): `--uir-form-field-gap`, `--uir-label-color`,
`--uir-label-font-size`, `--uir-label-font-weight`, `--uir-helper-text-color`.

## Accessibility

- A `status` has an icon and a word as well as a colour: "Warning: Looks unusual". With no `helperText` the word is shown.
- Text fields, lists and date fields take the colour of the `status` too. `Checkbox`, `RadioGroup`, `Switch`, `ColorPicker` and `FileUpload` only show a `status` of their own, and `Switch` its own `invalid`.
- The label is a real `<label for>`, so clicking it focuses the control.
- The description is wired by `aria-describedby`; a control's own `aria-describedby` wins.
- "Required" is a visually hidden string from `base-messages.ts`; the asterisk is `aria-hidden`.

## Styling parts

Pass `classNames` to add a class to any part. It is added next to the stable class, never instead
of it, so the library's own rules still apply and yours win by coming later or being more specific.

| `classNames` key | Stable class              |
| ---------------- | ------------------------- |
| `root`           | `.uir-form-field`         |
| `label`          | `.uir-form-field__label`  |
| `helper`         | `.uir-form-field__helper` |

State is exposed as `data-*` attributes on these elements (see above), so style states with
selectors such as `.my-class[data-disabled]` rather than extra props.
