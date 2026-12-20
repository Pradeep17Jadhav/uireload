# Box

A plain element with a few layout shorthands, written as logical inline styles. It covers the
`display`, `gap`, padding and margin cases migrated code reaches for and nothing that needs a
theme lookup; anything else goes in `style` or a class. `style` wins over the shorthands.

```tsx
<Box display="flex" alignItems="center" gap={1}>
  <CurrencyIcon />
  <span>INR</span>
</Box>
```

## Props

| Prop                                   | Type                           | Notes                                        |
| -------------------------------------- | ------------------------------ | -------------------------------------------- |
| `as`                                   | `ElementType`                  | Default `"div"`.                             |
| `display`, `flexDirection`, `flexWrap` | CSS values                     |                                              |
| `alignItems`, `justifyContent`, `flex` | CSS values                     |                                              |
| `gap`                                  | `number \| string`             | A number is a multiple of `--uir-space`.     |
| `p`, `px`, `py`                        | `number \| string`             | Padding: all sides, inline axis, block axis. |
| `m`, `mx`, `my`, `mt`, `mb`            | `number \| string`             | Margin; `mt`/`mb` are block start/end.       |
| `width`, `height`                      | CSS lengths                    | Written as `inline-size` / `block-size`.     |
| `textAlign`                            | `"start" \| "center" \| "end"` |                                              |

## Design notes

Deliberately small: there is no style-object prop and no theme-aware value parsing, so the
library stays free of a runtime style engine. Provenance is in `docs/references.md`.

## CSS contract

```
.uir-box
```

## Accessibility

Layout only; no roles. Use `as` to pick a semantic element (`section`, `nav`, `ul`).
