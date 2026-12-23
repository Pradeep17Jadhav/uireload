# DataTable

A table from columns and rows, with sorting, selection, pages, row details, and loading and empty states.

A secondary component, built on `Table`, `Checkbox`, `Pagination`, `Select`, `EmptyState`, `Skeleton`, `Loader`, `IconButton`, `Link`, `Button` and `Text`.

```tsx
<DataTable
  title="Orders"
  rows={orders}
  columns={[
    { id: "customer", header: "Customer", sortable: true },
    { id: "total", header: "Total", align: "end", sortable: true },
  ]}
  selectionMode="multiple"
  selectionActions={(ids) => <Button onClick={() => remove(ids)}>Delete</Button>}
  defaultPageSize={10}
/>
```

## Usage

- A column reads the property named like its `id`. `value` reads something else, and `cell` draws it.
- Pressing a heading sorts one way, then the other, then not at all. Text sorts by language, "Item 9" comes before "Item 10", and missing values go last. `compare` sorts in your own way.
- Rows need an identity that lasts, for selection and details: an `id`, or `getRowId`.
- Selected rows stay selected on other pages. The box in the heading takes the rows of this page. `selectionActions` replace the title while there is a selection.
- When a server does the work, set `sortMode="server"` and `rowCount`, pass one page of `rows`, and fetch on `onSortChange` and `onPageChange`.
- `loading` shows placeholder rows the first time and a bar over the old rows after that. `empty` and `error` take the place of the rows.
- `renderDetail` puts content under a row. `onRowClick` opens a row, and turns its name into a button for the keyboard.
- `hideBelow` drops a column when the table is narrow. `maxHeight` keeps the headings in view, and `stickyFirstColumn` the first column.
- A search over the whole table is yours: pass fewer `rows`. A `SearchField` in `actions` fits.
- Keep `columns` outside the component or in `useMemo`, so that rows are not sorted on every render.
- For a layout it does not cover, use `Table` and its parts.
- `filter` on a column puts a filter in its heading: `text`, `select`, `number`, `date` or `boolean`. What is filtered stands over the table, and each can be taken off there. `renderFilter` draws one of your own, and `filterWith` decides what fits.
- With `filterMode="server"` the rows are left alone, and you fetch on `onFiltersChange`.
- `columnMenu` lets people hide columns, except the first and those with `hideable: false`. `resizableColumns` lets them pull each column wider. Save both with `onHiddenColumnsChange` and `onColumnWidthsChange`.
- `onLoadMore` adds rows with a button, or near the end with `loadMore="scroll"`. Leave `pageSize` out then, and leave `onLoadMore` out once there are no more.

## Props

| Prop                    | Type                                                                 | Default    | Notes                                                                                                                                                   |
| ----------------------- | -------------------------------------------------------------------- | ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `columns`               | `readonly DataTableColumn<Row>[]`                                    | —          | The columns, in order.                                                                                                                                  |
| `rows`                  | `readonly Row[]`                                                     | —          | The data. With `rowCount` set, only the rows of the current page.                                                                                       |
| `getRowId`              | `((row: Row, index: number) => string)`                              | —          | Identity of a row. Its `id` property by default, or its position.                                                                                       |
| `label`                 | `string`                                                             | —          | Accessible name of the table. Needed when there is no `title`.                                                                                          |
| `title`                 | `ReactNode`                                                          | —          | Heading above the table.                                                                                                                                |
| `description`           | `ReactNode`                                                          | —          | Text under the heading.                                                                                                                                 |
| `actions`               | `ReactNode`                                                          | —          | Controls beside the heading, such as a `SearchField` or a `Button`.                                                                                     |
| `titleAs`               | `"h1" \| "h2" \| "h3" \| "h4" \| "h5" \| "h6"`                       | `"h2"`     | Element of the heading. Pick the rank the page needs.                                                                                                   |
| `sort`                  | `DataTableSort \| null`                                              | —          | The sort, when controlled. `null` keeps the order of `rows`.                                                                                            |
| `defaultSort`           | `DataTableSort \| null`                                              | —          | The sort to start with, when uncontrolled.                                                                                                              |
| `onSortChange`          | `((sort: DataTableSort \| null) => void)`                            | —          | Called with the new sort. A third press on a heading gives `null`.                                                                                      |
| `sortMode`              | `"client" \| "server"`                                               | `"client"` | `server` leaves the order of `rows` alone, because you fetch them sorted.                                                                               |
| `selectionMode`         | `"none" \| "single" \| "multiple"`                                   | `"none"`   | Adds a column of checkboxes. `single` keeps one row at a time.                                                                                          |
| `selected`              | `readonly string[]`                                                  | —          | Ids of the selected rows, when controlled.                                                                                                              |
| `defaultSelected`       | `readonly string[]`                                                  | —          | Ids of the rows selected to start with, when uncontrolled.                                                                                              |
| `onSelectedChange`      | `((selected: string[]) => void)`                                     | —          | Called with the ids of the selected rows. They stay selected across pages.                                                                              |
| `isRowSelectable`       | `((row: Row) => boolean)`                                            | —          | Whether a row can be selected.                                                                                                                          |
| `selectionActions`      | `ReactNode \| ((selected: readonly string[]) => ReactNode)`          | —          | Controls for the selected rows. They take the place of the heading while there is a selection.                                                          |
| `pageSize`              | `number`                                                             | —          | Rows per page. Leave it out to show them all. When controlled, pass `onPageSizeChange` too.                                                             |
| `defaultPageSize`       | `number`                                                             | —          | Rows per page to start with, when uncontrolled.                                                                                                         |
| `onPageSizeChange`      | `((pageSize: number) => void)`                                       | —          | Called with the new number of rows per page.                                                                                                            |
| `pageSizeOptions`       | `readonly number[]`                                                  | —          | Offers these page sizes in a select.                                                                                                                    |
| `page`                  | `number`                                                             | —          | The page, counted from 0, when controlled.                                                                                                              |
| `defaultPage`           | `number`                                                             | `0`        | The page to start on, counted from 0, when uncontrolled.                                                                                                |
| `onPageChange`          | `((page: number) => void)`                                           | —          | Called with the new page, counted from 0.                                                                                                               |
| `rowCount`              | `number`                                                             | —          | Rows on the server. Set it when `rows` holds one page of a longer list.                                                                                 |
| `paginationProps`       | `Partial<PaginationProps>`                                           | —          | Passed on to the `Pagination` under the table.                                                                                                          |
| `loading`               | `boolean`                                                            | `false`    | Placeholder rows while there is no data yet, a bar over the rows that are there.                                                                        |
| `loadingRows`           | `number`                                                             | —          | Placeholder rows shown while loading. The page size by default, up to 10.                                                                               |
| `empty`                 | `ReactNode`                                                          | —          | Shown in place of the rows when there are none. An `EmptyState` fits.                                                                                   |
| `error`                 | `ReactNode`                                                          | —          | Shown in place of the rows when they could not be loaded.                                                                                               |
| `onRowClick`            | `((row: Row) => void)`                                               | —          | Makes rows clickable. The row's name becomes a button, for the keyboard.                                                                                |
| `renderDetail`          | `((row: Row) => ReactNode)`                                          | —          | Content under a row, behind a button that opens it. Return `null` for a row without any.                                                                |
| `expanded`              | `readonly string[]`                                                  | —          | Ids of the rows whose detail is open, when controlled.                                                                                                  |
| `defaultExpanded`       | `readonly string[]`                                                  | —          | Ids of the rows whose detail starts open, when uncontrolled.                                                                                            |
| `onExpandedChange`      | `((expanded: string[]) => void)`                                     | —          | Called with the ids of the rows whose detail is open.                                                                                                   |
| `getRowProps`           | `((row: Row, index: number) => HTMLAttributes<HTMLTableRowElement>)` | —          | Extra props for a row, such as a `className` or a `data-*` attribute.                                                                                   |
| `narrowColumns`         | `"hide" \| "below"`                                                  | `"hide"`   | What happens to columns with `hideBelow` when the table is too narrow. `below` shows their values under the row.                                        |
| `onRowsReorder`         | `((ids: string[]) => void)`                                          | —          | Adds a handle to each row. Called with the ids of all `rows` in their new order. Off while the table is sorted.                                         |
| `onColumnsReorder`      | `((ids: string[]) => void)`                                          | —          | Adds a handle to each heading. Called with the ids of all `columns` in their new order.                                                                 |
| `hiddenColumns`         | `readonly string[]`                                                  | —          | Ids of columns to leave out, for a column picker of your own.                                                                                           |
| `size`                  | `"sm" \| "md"`                                                       | `"md"`     | Height of the rows.                                                                                                                                     |
| `striped`               | `boolean`                                                            | `false`    | Shades every other row.                                                                                                                                 |
| `hover`                 | `boolean`                                                            | `false`    | Shades the row under the pointer. On by itself when rows can be clicked.                                                                                |
| `bordered`              | `boolean`                                                            | `false`    | Draws lines between columns.                                                                                                                            |
| `maxHeight`             | `number \| string`                                                   | —          | Tallest the table gets before it scrolls under its headings. A number is pixels.                                                                        |
| `stickyFirstColumn`     | `boolean`                                                            | `false`    | Keeps the first column in view when the table scrolls sideways.                                                                                         |
| `locale`                | `string`                                                             | —          | Locale for sorting text and writing numbers. The browser's by default.                                                                                  |
| `messages`              | `Messages`                                                           | —          | Replaces the built-in strings, by key.                                                                                                                  |
| `filters`               | `DataTableFilters`                                                   | —          | The filters that are set, when controlled, by column.                                                                                                   |
| `defaultFilters`        | `DataTableFilters`                                                   | —          | The filters at first, when they are not controlled.                                                                                                     |
| `onFiltersChange`       | `((filters: DataTableFilters) => void)`                              | —          | Called with all filters when one changes. The table goes back to its first page.                                                                        |
| `filterMode`            | `"client" \| "server"`                                               | `"client"` | `server` leaves `rows` alone, because you fetch them filtered.                                                                                          |
| `showFilters`           | `boolean`                                                            | `true`     | Shows the filters that are set above the table, each with a button to remove it.                                                                        |
| `onLoadMore`            | `(() => void)`                                                       | —          | Fetches more rows, for a table without pages. Leave it out when there are no more. With `rowCount` it is known when the last row is there.              |
| `loadingMore`           | `boolean`                                                            | `false`    | More rows are on their way.                                                                                                                             |
| `loadMore`              | `"button" \| "scroll"`                                               | `"button"` | `scroll` also asks for more as the end of the table comes into view.                                                                                    |
| `defaultHiddenColumns`  | `readonly string[]`                                                  | —          | Ids of columns to leave out at first, when they are not controlled.                                                                                     |
| `onHiddenColumnsChange` | `((ids: string[]) => void)`                                          | —          | Called with the ids of the columns that are left out.                                                                                                   |
| `columnMenu`            | `boolean`                                                            | `false`    | Adds a menu above the table, to show and hide columns.                                                                                                  |
| `resizableColumns`      | `boolean`                                                            | `false`    | Lets the user set the width of each column, by dragging the edge of its heading or with the arrow keys. A double click makes it as wide as its content. |
| `columnWidths`          | `Readonly<Record<string, number>>`                                   | —          | Widths of the columns in pixels, by `id`, when controlled.                                                                                              |
| `defaultColumnWidths`   | `Readonly<Record<string, number>>`                                   | —          | Widths of the columns at first, when they are not controlled.                                                                                           |
| `onColumnWidthsChange`  | `((widths: Record<string, number>) => void)`                         | —          | Called with the width of every column on show, once one was changed.                                                                                    |

`className`, `style`, `ref` and native attributes reach the root. `classNames` takes a class for each inner part.

## Design notes

Provenance is in `docs/references.md`.

- The table parts, the boxes, the pages and the rest are the library's own components, and take their variables.
- After a filter or a delete the page can be past the end. The table then shows the last one.

## CSS contract

```
.uir-data-table               data-size, data-loading, data-uir-value, data-resizable
.uir-data-table__cell         data-hide-below, data-sticky, data-dragging, data-drop
.uir-data-table__row          data-clickable, data-open, data-below, data-stripe, data-dragging, data-drop
.uir-data-table__below-row    the values of columns that do not fit; data-show-below, data-clickable, data-stripe
.uir-data-table__below
.uir-data-table__control
.uir-data-table__expand
.uir-data-table__open
.uir-data-table__detail-row
.uir-data-table__detail
.uir-data-table__header
.uir-data-table__heading
.uir-data-table__title
.uir-data-table__description
.uir-data-table__selection
.uir-data-table__count
.uir-data-table__actions
.uir-data-table__frame
.uir-data-table__loader
.uir-data-table__container
.uir-data-table__table   data-fixed
.uir-data-table__head
.uir-data-table__empty-row
.uir-data-table__empty
.uir-data-table__footer
.uir-data-table__page-size
.uir-data-table__footer-text
.uir-data-table__range
.uir-data-table__pagination
.uir-data-table__choices
.uir-data-table__filter-body
.uir-data-table__filter-button  data-active
.uir-data-table__filter
.uir-data-table__resize
.uir-data-table__handle
.uir-data-table__values
.uir-data-table__value  data-show-below
.uir-data-table__columns
.uir-data-table__filters
.uir-data-table__more-row
.uir-data-table__more
.uir-data-table__more-line
```

Variables (read, never declared): `--uir-data-table-detail-fill`, `--uir-data-table-gap`, `--uir-data-table-selection-fill`, `--uir-data-table-selection-text`, `--uir-data-table-filter-width`.

## Keyboard

- `Tab` goes through the headings that sort, the boxes, the details and the pages.
- `Enter` or `Space` presses them. With `onRowClick`, the name in each row is a button.
- With `onRowsReorder` or `onColumnsReorder`, the arrow keys, `Home` and `End` on a handle move its row or column, and the new place is read out.
- The arrow keys on the line at the end of a heading change the width of its column, and a double press gives it back.

## Accessibility

- It is a real `table`. Its name is `label`, or the title.
- The first column names its row, so a screen reader says whose cell it is on. Mark another with `rowHeader`.
- A sorted heading has `aria-sort`. The boxes are named after their row: "Select row Asha Rao".
- With `narrowColumns="below"` each value is in a `dl` under its heading, so it is read with its name.
- Loading and an empty table are read out once, and not row by row.
- It is not a `grid`: cells have no keyboard focus of their own, and the browser's table keys work.

## Gaps

- No editing in cells and no virtual rows. A row moves within the page that is shown. Use pages for long lists.
- One sort column at a time. `compare` can break ties.
