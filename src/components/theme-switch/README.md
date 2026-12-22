# ThemeSwitch

Lets people choose between light, dark and their system's setting.

A secondary component, built on `IconButton`, `Menu`, `ToggleButton` and `ToggleButtonGroup`.

```tsx
<ThemeSwitch />
```

## Usage

- `appearance="segmented"` shows every choice, `menu` puts them behind one button, and `toggle` is a button that goes between light and dark.
- It changes the whole page and saves the choice. The next visit starts with it.
- Put `colorSchemeScript()` in the document's head, so that the page does not flash on load. If you change `storageKey`, pass the same one to both.
- `options` leaves out a choice or adds `"high-contrast"`.
- `showLabels` writes the names beside the icons.
- For a control of your own, use the `useColorScheme` hook.

## Props

| Prop            | Type                                            | Default                       | Notes                                                                                                                                 |
| --------------- | ----------------------------------------------- | ----------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| `appearance`    | `"segmented" \| "menu" \| "toggle"`             | `"segmented"`                 | `segmented` shows every choice, `menu` puts them behind one button, and `toggle` is a button that only goes between light and dark. * |
| `options`       | `readonly ColorSchemePreference[]`              | `["light", "dark", "system"]` | The choices, in order. `toggle` ignores them.                                                                                         |
| `showLabels`    | `boolean`                                       | `false`                       | Writes the name of each choice beside its icon.                                                                                       |
| `label`         | `string`                                        | `"Theme"`                     | What the control is. Its accessible name.                                                                                             |
| `size`          | `Size`                                          | `"md"`                        | Size of the control.                                                                                                                  |
| `variant`       | `Variant`                                       | `"ghost"`                     | Look of the button, for `menu` and `toggle`.                                                                                          |
| `storageKey`    | `string`                                        | —                             | Where the choice is saved. Use the same key as `colorSchemeScript`.                                                                   |
| `onValueChange` | `((preference: ColorSchemePreference) => void)` | —                             | Called after the scheme has changed, with the new choice.                                                                             |
| `messages`      | `Messages`                                      | —                             | Replaces the built-in strings, for translation.                                                                                       |

`className`, `style`, `ref` and native attributes reach the root. `classNames` takes a class for each inner part.

## Design notes

Provenance is in `docs/references.md`.

- Several switches on one page stay in step.

## CSS contract

```
.uir-theme-switch          data-appearance
.uir-theme-switch__option
.uir-theme-switch__button
```

Variables (read, never declared): `--uir-theme-switch-option-size`.

## Keyboard

- `segmented` is one tab stop. The arrow keys move through the choices, and `Enter` or `Space` chooses.
- `menu` works as a `Menu`. `toggle` is a button.

## Accessibility

- It is named "Theme". Each icon has the name of its choice.
- The button of `menu` says the current choice, and the button of `toggle` says what it will do: "Switch to dark".
