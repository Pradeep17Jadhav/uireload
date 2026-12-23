# PasswordField

A field for a password, with a button to read what was typed.

A secondary component, built on `Textbox`, `Button`, `IconButton`, `CheckList` and `Text`.

```tsx
<PasswordField
  label="New password"
  autoComplete="new-password"
  showStrength
  rules={[{ label: "At least 12 characters", test: (password) => password.length >= 12 }]}
/>
```

## Usage

- Set `autoComplete` to `"current-password"` for signing in, which is the default, or to `"new-password"` for choosing one.
- `showStrength` draws a bar from weak to strong. It counts length and variety, and knows nothing of leaked passwords, so check those on your server. `getStrength` puts a check of your own in its place.
- `rules` lists what a password needs, and ticks each one off as it is typed.
- `hideAfter` hides the password again after some milliseconds.
- The props of `Textbox` work here too, such as `helperText`, `invalid` and `size`.

## Props

| Prop              | Type                                       | Default  | Notes                                                                                   |
| ----------------- | ------------------------------------------ | -------- | --------------------------------------------------------------------------------------- |
| `visible`         | `boolean`                                  | —        | Whether the password can be read, when controlled.                                      |
| `defaultVisible`  | `boolean`                                  | `false`  | Whether it starts readable, when uncontrolled.                                          |
| `onVisibleChange` | `((visible: boolean) => void)`             | —        | Called with the new state when the button is pressed.                                   |
| `toggle`          | `"icon" \| "text" \| "none"`               | `"icon"` | The button that shows the password: an eye, a word, or none.                            |
| `hideAfter`       | `number`                                   | —        | Hides the password again after this many milliseconds.                                  |
| `showStrength`    | `boolean`                                  | `false`  | Shows how strong the password is under the field. For choosing one, not for signing in. |
| `getStrength`     | `((password: string) => PasswordStrength)` | —        | Works out the strength your way, for example with the rules of your server.             |
| `rules`           | `readonly PasswordRule[]`                  | —        | What the password has to have, as a list that is ticked off while it is typed.          |
| `capsLockWarning` | `boolean`                                  | `true`   | Says so when Caps Lock is on.                                                           |
| `endAction`       | `ReactNode`                                | —        | Something before the button, such as a link for a forgotten password.                   |

`className` and `style` go to the root. `ref` and native attributes reach the input. `classNames` takes a class for each inner part.

## Design notes

Provenance is in `docs/references.md`.

- `passwordStrength(password)` is exported, to run the same check elsewhere. It gives a number from 0 to 4.
- A password is always written from left to right.

## CSS contract

```
.uir-password-field                   data-full-width, data-met, data-size, data-visible
.uir-password-field__field
.uir-password-field__caps-lock
.uir-password-field__strength         data-level, data-tone
.uir-password-field__strength-bar
.uir-password-field__strength-step    data-on
.uir-password-field__strength-label
.uir-password-field__rules
.uir-password-field__toggle
```

Variables (read, never declared): `--uir-password-field-bar-size`, `--uir-password-field-track`.

## Keyboard

- `Tab` goes from the field to the button, and `Space` or `Enter` shows or hides the password.

## Accessibility

- The button keeps its name, "Show password", and says whether it is pressed.
- The strength and each rule are written in words, and not only in colour.
- Caps Lock is said once, when it is noticed.
