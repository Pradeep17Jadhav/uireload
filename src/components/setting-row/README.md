# SettingRow

A label and a description, with a control at the end of the line.

A secondary component, built on `FormField`.

```tsx
<SettingRow label="Weekly summary" description="An email every Monday morning">
  <Switch checked={weekly} onCheckedChange={setWeekly} />
</SettingRow>
```

## Usage

- The control inside takes its name, description, `required` and `disabled` from the row. Do not label it again.
- It works with every control that works in a `FormField`. A `Button` needs a text that makes sense by itself.
- `layout="stacked"` puts a wide control under the text. An inline row stacks by itself when there is no room.
- `error` says what is wrong, and marks the control as invalid.
- `badge` sits beside the label, for "New" or "Beta".
- In a form that is filled in and sent, use `FormField`.

## Props

| Prop          | Type                    | Default    | Notes                                                                                                                                                            |
| ------------- | ----------------------- | ---------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `label`       | `ReactNode`             | —          | The setting's name. It labels the control.                                                                                                                       |
| `description` | `ReactNode`             | —          | What the setting does. Read out with the control.                                                                                                                |
| `children`    | `ReactNode`             | —          | The control: a `Switch`, `Select`, `Button` or anything else.                                                                                                    |
| `icon`        | `ReactNode`             | —          | An icon before the text. Decorative.                                                                                                                             |
| `badge`       | `ReactNode`             | —          | Beside the label, such as a `Chip` with "New".                                                                                                                   |
| `error`       | `ReactNode`             | —          | What is wrong with the setting. Marks the control as invalid.                                                                                                    |
| `required`    | `boolean`               | `false`    | Marks the control as required.                                                                                                                                   |
| `disabled`    | `boolean`               | `false`    | Disables the control and greys out the text.                                                                                                                     |
| `layout`      | `"inline" \| "stacked"` | `"inline"` | `inline` keeps the control at the end of the line. `stacked` puts it under the text, for a wide control. An inline row stacks by itself when there is no room. * |
| `divider`     | `boolean`               | `true`     | Draws a line under the row.                                                                                                                                      |
| `size`        | `Size`                  | `"md"`     | Space around the row.                                                                                                                                            |
| `controlId`   | `string`                | —          | `id` for the control. One is made when left out.                                                                                                                 |

`className`, `style`, `ref` and native attributes reach the root. `classNames` takes a class for each inner part.

## Design notes

Provenance is in `docs/references.md`.

- It uses the same context as `FormField`, so a control needs no extra props in either.

## CSS contract

```
.uir-setting-row               data-layout, data-size, data-divider, data-disabled, data-invalid
.uir-setting-row__icon
.uir-setting-row__copy
.uir-setting-row__heading
.uir-setting-row__label
.uir-setting-row__description
.uir-setting-row__error
.uir-setting-row__control
```

Variables (read, never declared): `--uir-setting-row-copy-min`, `--uir-setting-row-divider`, `--uir-setting-row-icon`, `--uir-setting-row-measure`, `--uir-setting-row-pad`.

## Keyboard

- None of its own. The control keeps its keys, and pressing the label moves to it.

## Accessibility

- The label is a `label` for the control. The description and the error are read after its name.
- A disabled row greys out its text along with the control.
