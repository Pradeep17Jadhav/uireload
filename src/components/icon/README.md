# Icon

The generic SVG wrapper, and `createIcon` for making reusable icon components from your own
SVG content. Both share the icon set's contract exactly: decorative unless given a `title`,
`1em` unless given a `size`, the `uir-icon` class, `currentColor` paint.

```tsx
import { Icon, createIcon } from "uireload";

<Icon viewBox="0 0 24 24" size="sm" title="Trend">
  <path d="M4 17 9.5 11.5l4 4L20 9" fill="none" stroke="currentColor" strokeWidth={2} />
</Icon>;

const Candle = createIcon("Candle", <path d="M11 4h2v16h-2z" />);
```

The named set lives in `uireload/icons/*`; see `src/icons/README.md`.

## Props

| Prop       | Type                       | Default       | Notes                                                  |
| ---------- | -------------------------- | ------------- | ------------------------------------------------------ |
| `children` | `ReactNode`                | —             | SVG content.                                           |
| `viewBox`  | `string`                   | `"0 0 24 24"` | The coordinate system of `children`.                   |
| `variant`  | `"filled" \| "outlined"`   | `"filled"`    | Default paint; elements may set their own fill/stroke. |
| `size`     | `sm \| md \| lg \| string` | `1em`         | Token names map to `--uir-icon-size-*`; else a length. |
| `title`    | `string`                   | —             | Accessible name. Omit it and the icon is decorative.   |

Every other `<svg>` attribute is forwarded. The ref is the `<svg>`.

`createIcon(displayName, content, { variant, viewBox })` returns a component taking `size`,
`title`, `className`, `style` and any `<svg>` attribute.

## CSS contract

```
.uir-icon               the svg (base layer, shared with the icon set)
```

State attributes: `data-size` (token sizes only), `data-variant` (`Icon` only).

Component token: `--uir-icon-color` (read, never declared; defaults to `currentColor`).
