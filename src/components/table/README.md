# Table

Native table markup with the library's look: `Table`, `TableHead`, `TableBody`, `TableFoot`,
`TableRow`, `TableCell`, `TableContainer` and `TableSortLabel`. Every part renders the matching
native element, so the table keeps the semantics assistive technology expects.

```tsx
<TableContainer>
  <Table size="sm" hover>
    <TableHead>
      <TableRow>
        <TableCell>Source</TableCell>
        <TableCell align="end">Annual amount</TableCell>
      </TableRow>
    </TableHead>
    <TableBody>
      {rows.map((row) => (
        <TableRow key={row.id}>
          <TableCell as="th" scope="row">
            {row.source}
          </TableCell>
          <TableCell align="end">{row.amount}</TableCell>
        </TableRow>
      ))}
    </TableBody>
  </Table>
</TableContainer>
```

## Design notes

The parts mirror the familiar `Table*` family so migrated code keeps its shape. Alignment is
logical (`start`/`center`/`end`); `left` and `right` are accepted and mapped. Provenance is
recorded in `docs/references.md`.

## Props

### Table

| Prop           | Type                   | Default | Notes                                              |
| -------------- | ---------------------- | ------- | -------------------------------------------------- |
| `size`         | `"sm" \| "md" \| "lg"` | `"md"`  | Row density.                                       |
| `stickyHeader` | `boolean`              | `false` | Header stays in view inside a scrolling container. |
| `striped`      | `boolean`              | `false` | Shades alternate body rows.                        |
| `hover`        | `boolean`              | `false` | Highlights body rows under the pointer.            |
| `bordered`     | `boolean`              | `false` | Rules between columns too.                         |

### TableCell

| Prop            | Type                                                | Default          | Notes                                       |
| --------------- | --------------------------------------------------- | ---------------- | ------------------------------------------- |
| `align`         | `"start" \| "center" \| "end" \| "left" \| "right"` | `"start"`        | `left`/`right` map to `start`/`end`.        |
| `as`            | `"td" \| "th"`                                      | `th` in the head | A body row header is `as="th" scope="row"`. |
| `padding`       | `"normal" \| "none" \| "checkbox"`                  | `"normal"`       |                                             |
| `sortDirection` | `"asc" \| "desc" \| false`                          | —                | Sets `aria-sort`.                           |
| `noWrap`        | `boolean`                                           | `false`          | One line, with an ellipsis.                 |
| `numeric`       | `boolean`                                           | `align` is `end` | Tabular figures.                            |

### TableRow

`selected` sets `aria-selected` and the selected fill.

### TableContainer

`maxHeight` caps the height and scrolls; `label` names the scrolling region. A scrolling
container is a tab stop, so a keyboard user can scroll it.

### TableSortLabel

A `<button>` for a sortable header: `active`, `direction` (`"asc"`), `disabled`. Pair it with
`sortDirection` on its cell, so `aria-sort` and the arrow agree.

## CSS contract

```
.uir-table-container   data-scroll when maxHeight is set
.uir-table             data-size, data-sticky-header, data-striped, data-hover, data-bordered
.uir-table__head / __body / __foot
.uir-table__row        data-selected
.uir-table__cell       data-section (head | body | foot), data-align, data-numeric,
                       data-padding, data-no-wrap
.uir-table__sort       data-active, data-direction
.uir-table__sort-icon
```

Tokens (read, never declared): `--uir-table-border`, `--uir-table-head-fill`,
`--uir-table-head-text`, `--uir-table-stripe`, `--uir-table-hover`, `--uir-table-selected`,
`--uir-table-cell-pad-block`, `--uir-table-cell-pad-inline`.

## Accessibility

- Header cells in `TableHead` are `<th scope="col">` by default.
- Sorting is announced through `aria-sort` on the header cell; the sort control is a real button.
- A scrolling container is a focusable, named region.
- Selection is shown by a fill and, in forced colours, an outline.

## Gaps

- No built-in pagination, sorting logic, selection state or virtualisation: the table renders
  what it is given. `DataTable` adds all but virtualisation.
