# Kbd

A key or a shortcut, drawn as the keys to press.

```tsx
import { Kbd } from "uireload/components/kbd";

<p>
  Press <Kbd keys="mod+k" /> to search.
</p>;
```

## Props

| Prop       | Type                   | Default | Notes                                                                                |
| ---------- | ---------------------- | ------- | ------------------------------------------------------------------------------------ |
| `keys`     | `string`               | —       | The shortcut, as for `useHotkey`: `"mod+k"`. `mod` is ⌘ on a Mac and Ctrl elsewhere. |
| `children` | `ReactNode`            | —       | One key as it is, such as `F1`. Not used with `keys`.                                |
| `size`     | `"sm" \| "md" \| "lg"` | `"md"`  | Size of the keys.                                                                    |
| `messages` | `Messages`             | —       | Replaces the built-in strings, for translation.                                      |

`className`, `style`, `ref` and native attributes reach the root. `classNames` takes a class for `root` and `key`.

`mod`, `ctrl`, `alt`, `shift`, `meta`, `enter`, `escape`, `backspace`, `delete`, `space`, `pageup`, `pagedown` and the four
`arrow…` keys have a sign or a short name of their own. Anything else is written as it is, with a capital.

## CSS contract

```
.uir-kbd        data-size
.uir-kbd__key
```

Variables: `--uir-kbd-fill`, `--uir-kbd-border`, `--uir-kbd-radius`, `--uir-kbd-color`. They are read and never declared.

## Keyboard

None. It shows keys and does not listen for them: that is `useHotkey`.

## Accessibility

- A `<kbd>` with a `<kbd>` for each key, which is how HTML writes a shortcut.
- Signs such as ⌘ are hidden from screen readers, which hear "Command" in their place, in the language of the app.
- The keys keep their order in right-to-left text, as on the keyboard.

## Behaviour at the edges

- A server writes Ctrl for `mod`. On a Mac it becomes ⌘ when the page starts.
- A shortcut does not break over two lines.

## Gaps

- It does not show keys that are pressed one after the other, such as G then H. Use two of them with a word between.
