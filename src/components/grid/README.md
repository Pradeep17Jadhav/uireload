# Grid

A responsive column grid. A `container` lays its children out on `columns` columns (12 by
default); each child takes a `size` per breakpoint. The breakpoints are `sm` 600px, `md` 900px,
`lg` 1200px and `xl` 1536px; `xs` is 0, and a size applies from its breakpoint upwards.

```tsx
<Grid container spacing={4}>
  <Grid size={{ xs: 12, sm: 8 }}>Article</Grid>
  <Grid size={{ xs: 12, sm: 4 }}>Sidebar</Grid>
</Grid>;

{
  /* Migrated shorthand: `item` is accepted and ignored, `xs` alone means grow. */
}
<Grid container spacing={2}>
  <Grid item xs>
    Title
  </Grid>
  <Grid item>Actions</Grid>
</Grid>;
```

The layout is pure CSS: spans are written to custom properties and the stylesheet picks the
right one, so it renders the same on the server. Widths subtract the parent's gaps exactly, so
spans add up to a full row whatever the spacing.

## Design notes

`size`/`offset`/`columns`/`spacing` follow the current grid API of the familiar library; the
`item`/`xs`/`sm` shorthands are kept for code written against its older grid. Provenance is in
`docs/references.md`.

## Props

| Prop                           | Type                                      | Default       | Notes                                                                                                                                                    |
| ------------------------------ | ----------------------------------------- | ------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `container`                    | `boolean`                                 | `false`       | Lays children out on the grid.                                                                                                                           |
| `columns`                      | `number`                                  | `12`          | Columns in this container.                                                                                                                               |
| `minItemWidth`                 | `number \| string`                        | —             | Lets a `container` decide how many columns fit: as many as can be this wide, all as wide as each other. The items need no `size`. A number is in pixels. |
| `spacing`                      | `number \| string`                        | `0`           | Gap; a number is a multiple of `--uir-space`. Or one for each width: `{ xs: 1, md: 3 }`.                                                                 |
| `rowSpacing` / `columnSpacing` | `number \| string`                        | —             | One axis only, in the same forms.                                                                                                                        |
| `direction`, `wrap`            | flex values                               | `row`, `wrap` |                                                                                                                                                          |
| `alignItems`, `justifyContent` | CSS values                                | —             |                                                                                                                                                          |
| `size`                         | `GridSpan \| { xs?, sm?, md?, lg?, xl? }` | —             | A number of columns, `"auto"` (content width) or `"grow"`.                                                                                               |
| `xs` `sm` `md` `lg` `xl`       | `GridSpan \| true`                        | —             | Shorthand for `size`; `true` is `"grow"`.                                                                                                                |
| `offset`                       | `number \| { xs?, … }`                    | —             | Columns to skip before the item.                                                                                                                         |
| `item`                         | `boolean`                                 | —             | Accepted for migration; every child of a container is an item.                                                                                           |
| `as`                           | `ElementType`                             | `"div"`       |                                                                                                                                                          |

## CSS contract

```
.uir-grid   data-container, data-item (a child of a container), data-auto,
            data-spacing = responsive, data-parent-spacing = responsive (a gap per breakpoint),
            data-xs | data-sm | data-md | data-lg | data-xl  = span | auto | grow,
            data-offset-xs, data-offset-sm, data-offset-md, data-offset-lg, data-offset-xl
```

Custom properties set inline: `--uir-grid-xs` … `--uir-grid-xl` (spans),
`--uir-grid-offset-xs` …, `--uir-grid-parent-columns`, `--uir-grid-parent-gap`.

## Accessibility

Grid is layout only and adds no roles. Keep the DOM order the reading order: `direction`
reversals and offsets move things visually, not for assistive technology.

## Gaps

- Breakpoints are fixed at 600/900/1200/1536; container queries are not used.
- Responsive `direction` and `columns` (per-breakpoint objects) are not supported;
  set them from your own media query if you need them.
