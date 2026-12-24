# Stack

A one-dimensional flex layout with a gap, and optional dividers between children.

```tsx
<Stack direction="row" spacing={1} alignItems="center">
  <Avatar name="Ravi" />
  <Text>Ravi</Text>
</Stack>

<Stack divider={<Divider />} spacing={2}>
  {sections}
</Stack>
```

## Props

| Prop             | Type                                                     | Default    | Notes                                                                               |
| ---------------- | -------------------------------------------------------- | ---------- | ----------------------------------------------------------------------------------- |
| `direction`      | `"row" \| "row-reverse" \| "column" \| "column-reverse"` | `"column"` | Or one for each width: `{ xs: "column", md: "row" }`.                               |
| `spacing`        | `number \| string`                                       | `0`        | A number is a multiple of `--uir-space`. Or one for each width: `{ xs: 1, md: 3 }`. |
| `alignItems`     | CSS value                                                | —          |                                                                                     |
| `justifyContent` | CSS value                                                | —          |                                                                                     |
| `wrap`           | `boolean`                                                | `false`    |                                                                                     |
| `divider`        | `ReactNode`                                              | —          | Rendered between every pair of children.                                            |
| `stackBelowSm`   | `boolean`                                                | `false`    | A row becomes a column below 600px.                                                 |
| `as`             | `ElementType`                                            | `"div"`    |                                                                                     |

## Design notes

Spacing is a real `gap`, so wrapped rows space correctly with no negative margins. Provenance
is in `docs/references.md`.

## CSS contract

```
.uir-stack   data-direction, data-wrap, data-stack-below-sm, data-spacing
```

## Accessibility

Layout only; no roles. Reversed directions change the visual order, not the reading order.
