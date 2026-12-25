# DataTable

A table from columns and rows, with sorting, filters, search, groups, editing, selection, pages, and saved views.

A secondary component, built on `Table`, `Checkbox`, `Pagination`, `Select`, `Menu`, `Popover`, `EmptyState`, `Skeleton`, `Loader`, `IconButton`, `Link`, `Button`, `Textbox`, `NumberField`, `DateField` and `Text`.

```tsx
<DataTable
  title="Orders"
  rows={orders}
  columns={[
    { id: "customer", header: "Customer", sortable: true, filter: "text" },
    { id: "total", header: "Total", align: "end", sortable: true, aggregate: "sum" },
  ]}
  searchable
  selectionMode="multiple"
  selectionActions={(ids) => <Button onClick={() => remove(ids)}>Delete</Button>}
  defaultPageSize={10}
/>
```

## Usage

- Everything beyond columns and rows is off until you ask for it, so a small table stays small.
- **Columns.** A column reads the property named like its `id`. `value` reads something else, and `cell` draws it. Keep `columns` outside the component or in `useMemo`, so that rows are not sorted on every render.
- **Identity.** Rows need one that lasts, for selection, details and editing: an `id`, or `getRowId`.
- **Sorting.** Pressing a heading sorts one way, then the other, then not at all. Text sorts by language, "Item 9" comes before "Item 10", and missing values go last. `compare` sorts in your own way. With `multiSort`, `Shift` and a press adds a second column, and `sorts` holds them all.
- **Search.** `searchable` adds a field that looks in every column, except those with `searchable: false`.
- **Filters.** `filter` on a column puts a filter in its heading: `text`, `select`, `number`, `date` or `boolean`. `filterOperators` also lets people choose how to compare, such as "Starts with" or "Is empty". What is set stands over the table, and each can be taken off there. `renderFilter` draws one of your own, and `filterWith` decides what fits.
- **Groups.** `groupBy` puts rows with equal values under one line, which counts them. `aggregate` on a column writes its sum, average, lowest, highest or your own value there. `groupValue` groups by something else, such as the month of a date.
- **Rows in rows.** `getSubRows` returns the rows inside a row, and the name of the row gets a button that opens them. Sorting stays inside each parent, and a search shows what it finds with the rows around it.
- **Editing.** Columns with `editable` can be changed once the table has `onCellEdit`. `editor` picks the field, `validate` refuses a value with a reason, and `renderEditor` draws a field of your own. Return a promise from `onCellEdit` to show that it is being saved. When it fails, the field opens again with what was typed.
- **Selection.** Selected rows stay selected on other pages. The box in the heading takes the rows of this page, and the bar then offers all of them. `Shift` and a press selects everything between two rows. `selectionActions` replace the title while there is a selection.
- **Columns people arrange.** `columnMenu` hides columns, `resizableColumns` sets widths, `onColumnsReorder` moves them, `pinnedColumns` keeps some in view at either side, and `headerMenu` puts sorting, pinning, grouping and hiding in one menu for each heading. `columnGroups` writes one heading over several.
- **Saved views.** `onViewChange` reports sorts, filters, search, groups, hidden and pinned columns, widths and row height as one plain object that fits in JSON. Pass it back as `view`. That is all a list of saved views needs.
- **Row actions.** `rowActions` returns the items of a menu at the end of each row.
- **Many rows.** `virtualized` draws only the rows in view, for thousands of them. It needs a `maxHeight`. Rows can have different heights. `onLoadMore` adds rows with a button, or near the end with `loadMore="scroll"`. Leave `pageSize` out then, and leave `onLoadMore` out once there are no more.
- **A server.** With `sortMode="server"`, `filterMode="server"` and `rowCount`, pass one page of `rows`, and fetch on `onSortChange`, `onFiltersChange`, `onSearchChange` and `onPageChange`.
- **Export.** `exportFileName` adds a button that downloads what the table shows, on all pages, as a CSV file. `toCsv` and `downloadCsv` do the same from your own code.
- **States.** `loading` shows placeholder rows the first time and a bar over the old rows after that. `empty` and `error` take the place of the rows.
- **Details.** `renderDetail` puts content under a row. `onRowClick` opens a row, and turns its name into a button for the keyboard.
- **Small screens.** `hideBelow` drops a column when the table is narrow. `narrowColumns="below"` shows its value under the row, and `cards` turns every row into a card. `maxHeight` keeps the headings in view, and `stickyFirstColumn` the first column.
- For a layout it does not cover, use `Table` and its parts.

## Props

| Prop                    | Type                                                                 | Default    | Notes                                                                                                                                                                                                                                            |
| ----------------------- | -------------------------------------------------------------------- | ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `columns`               | `readonly DataTableColumn<Row>[]`                                    | —          | The columns, in order.                                                                                                                                                                                                                           |
| `rows`                  | `readonly Row[]`                                                     | —          | The data. With `rowCount` set, only the rows of the current page.                                                                                                                                                                                |
| `getRowId`              | `((row: Row, index: number) => string)`                              | —          | Identity of a row. Its `id` property by default, or its position.                                                                                                                                                                                |
| `label`                 | `string`                                                             | —          | Accessible name of the table. Needed when there is no `title`.                                                                                                                                                                                   |
| `title`                 | `ReactNode`                                                          | —          | Heading above the table.                                                                                                                                                                                                                         |
| `description`           | `ReactNode`                                                          | —          | Text under the heading.                                                                                                                                                                                                                          |
| `actions`               | `ReactNode`                                                          | —          | Controls beside the heading, such as a `SearchField` or a `Button`.                                                                                                                                                                              |
| `titleAs`               | `"h1" \| "h2" \| "h3" \| "h4" \| "h5" \| "h6"`                       | `"h2"`     | Element of the heading. Pick the rank the page needs.                                                                                                                                                                                            |
| `sort`                  | `DataTableSort \| null`                                              | —          | The sort, when controlled. `null` keeps the order of `rows`.                                                                                                                                                                                     |
| `defaultSort`           | `DataTableSort \| null`                                              | —          | The sort to start with, when uncontrolled.                                                                                                                                                                                                       |
| `onSortChange`          | `((sort: DataTableSort \| null) => void)`                            | —          | Called with the new sort. A third press on a heading gives `null`.                                                                                                                                                                               |
| `multiSort`             | `boolean`                                                            | `false`    | Sorts by several columns. A press on a heading with Shift held adds it to the sort.                                                                                                                                                              |
| `sorts`                 | `readonly DataTableSort[]`                                           | —          | Every column of the sort, the first one first, when controlled. In place of `sort`.                                                                                                                                                              |
| `defaultSorts`          | `readonly DataTableSort[]`                                           | —          | The sort to start with, when uncontrolled. In place of `defaultSort`.                                                                                                                                                                            |
| `onSortsChange`         | `((sorts: DataTableSort[]) => void)`                                 | —          | Called with every column of the sort.                                                                                                                                                                                                            |
| `sortMode`              | `"client" \| "server"`                                               | `"client"` | `server` leaves the order of `rows` alone, because you fetch them sorted.                                                                                                                                                                        |
| `filters`               | `DataTableFilters`                                                   | —          | The filters that are set, when controlled, by column.                                                                                                                                                                                            |
| `defaultFilters`        | `DataTableFilters`                                                   | —          | The filters at first, when they are not controlled.                                                                                                                                                                                              |
| `onFiltersChange`       | `((filters: DataTableFilters) => void)`                              | —          | Called with all filters when one changes. The table goes back to its first page.                                                                                                                                                                 |
| `searchable`            | `boolean`                                                            | `false`    | Adds a search field above the table, which looks in every column.                                                                                                                                                                                |
| `search`                | `string`                                                             | —          | The text to search for, when controlled.                                                                                                                                                                                                         |
| `defaultSearch`         | `string`                                                             | —          | The text to search for at first, when uncontrolled.                                                                                                                                                                                              |
| `onSearchChange`        | `((search: string) => void)`                                         | —          | Called with the text of the search field.                                                                                                                                                                                                        |
| `filterMode`            | `"client" \| "server"`                                               | `"client"` | `server` leaves `rows` alone, because you fetch them filtered and searched.                                                                                                                                                                      |
| `showFilters`           | `boolean`                                                            | `true`     | Shows the filters that are set above the table, each with a button to remove it.                                                                                                                                                                 |
| `selectionMode`         | `"none" \| "single" \| "multiple"`                                   | `"none"`   | Adds a column of checkboxes. `single` keeps one row at a time.                                                                                                                                                                                   |
| `selected`              | `readonly string[]`                                                  | —          | Ids of the selected rows, when controlled.                                                                                                                                                                                                       |
| `defaultSelected`       | `readonly string[]`                                                  | —          | Ids of the rows selected to start with, when uncontrolled.                                                                                                                                                                                       |
| `onSelectedChange`      | `((selected: string[]) => void)`                                     | —          | Called with the ids of the selected rows. They stay selected across pages.                                                                                                                                                                       |
| `isRowSelectable`       | `((row: Row) => boolean)`                                            | —          | Whether a row can be selected.                                                                                                                                                                                                                   |
| `selectionActions`      | `ReactNode \| ((selected: readonly string[]) => ReactNode)`          | —          | Controls for the selected rows. They take the place of the heading while there is a selection.                                                                                                                                                   |
| `pageSize`              | `number`                                                             | —          | Rows per page. Leave it out to show them all. When controlled, pass `onPageSizeChange` too.                                                                                                                                                      |
| `defaultPageSize`       | `number`                                                             | —          | Rows per page to start with, when uncontrolled.                                                                                                                                                                                                  |
| `onPageSizeChange`      | `((pageSize: number) => void)`                                       | —          | Called with the new number of rows per page.                                                                                                                                                                                                     |
| `pageSizeOptions`       | `readonly number[]`                                                  | —          | Offers these page sizes in a select.                                                                                                                                                                                                             |
| `page`                  | `number`                                                             | —          | The page, counted from 0, when controlled.                                                                                                                                                                                                       |
| `defaultPage`           | `number`                                                             | `0`        | The page to start on, counted from 0, when uncontrolled.                                                                                                                                                                                         |
| `onPageChange`          | `((page: number) => void)`                                           | —          | Called with the new page, counted from 0.                                                                                                                                                                                                        |
| `rowCount`              | `number`                                                             | —          | Rows on the server. Set it when `rows` holds one page, or the first part, of a longer list.                                                                                                                                                      |
| `paginationProps`       | `Partial<PaginationProps>`                                           | —          | Passed on to the `Pagination` under the table.                                                                                                                                                                                                   |
| `onLoadMore`            | `(() => void)`                                                       | —          | Fetches more rows, for a table without pages. Leave it out when there are no more. With `rowCount` it is known when the last row is there.                                                                                                       |
| `loadingMore`           | `boolean`                                                            | `false`    | More rows are on their way.                                                                                                                                                                                                                      |
| `loadMore`              | `"button" \| "scroll"`                                               | `"button"` | `scroll` also asks for more as the end of the table comes into view.                                                                                                                                                                             |
| `loading`               | `boolean`                                                            | `false`    | Placeholder rows while there is no data yet, a bar over the rows that are there.                                                                                                                                                                 |
| `loadingRows`           | `number`                                                             | —          | Placeholder rows shown while loading. The page size by default, up to 10.                                                                                                                                                                        |
| `empty`                 | `ReactNode`                                                          | —          | Shown in place of the rows when there are none. An `EmptyState` fits.                                                                                                                                                                            |
| `error`                 | `ReactNode`                                                          | —          | Shown in place of the rows when they could not be loaded.                                                                                                                                                                                        |
| `onRowClick`            | `((row: Row) => void)`                                               | —          | Makes rows clickable. The row's name becomes a button, for the keyboard.                                                                                                                                                                         |
| `renderDetail`          | `((row: Row) => ReactNode)`                                          | —          | Content under a row, behind a button that opens it. Return `null` for a row without any.                                                                                                                                                         |
| `expanded`              | `readonly string[]`                                                  | —          | Ids of the rows whose detail is open, when controlled.                                                                                                                                                                                           |
| `defaultExpanded`       | `readonly string[]`                                                  | —          | Ids of the rows whose detail starts open, when uncontrolled.                                                                                                                                                                                     |
| `onExpandedChange`      | `((expanded: string[]) => void)`                                     | —          | Called with the ids of the rows whose detail is open.                                                                                                                                                                                            |
| `rowActions`            | `((row: Row) => readonly MenuEntry[])`                               | —          | Actions of a row, in a menu at its end that stays in view. Return an empty list for a row without any.                                                                                                                                           |
| `groupBy`               | `readonly string[]`                                                  | —          | Ids of the columns whose equal values make groups, when controlled. The second groups inside the first.                                                                                                                                          |
| `defaultGroupBy`        | `readonly string[]`                                                  | —          | Ids of the columns to group by at first, when uncontrolled.                                                                                                                                                                                      |
| `onGroupByChange`       | `((ids: string[]) => void)`                                          | —          | Called with the ids of the columns that group the rows.                                                                                                                                                                                          |
| `defaultGroupsOpen`     | `boolean`                                                            | `true`     | Whether groups start open. With pages, a page counts the outermost groups.                                                                                                                                                                       |
| `getSubRows`            | `((row: Row) => readonly Row[])`                                     | —          | The rows inside a row, for a tree.                                                                                                                                                                                                               |
| `openRows`              | `readonly string[]`                                                  | —          | Ids of the rows whose inner rows are shown, when controlled.                                                                                                                                                                                     |
| `defaultOpenRows`       | `readonly string[] \| "all"`                                         | —          | Ids of the rows that start open, when uncontrolled, or `"all"`.                                                                                                                                                                                  |
| `onOpenRowsChange`      | `((ids: string[]) => void)`                                          | —          | Called with the ids of the rows whose inner rows are shown.                                                                                                                                                                                      |
| `onCellEdit`            | `((edit: DataTableCellEdit<Row>) => void \| Promise<unknown>)`       | —          | Saves the new value of a cell in a column with `editable`. Change your data, and the cell shows it. While a returned promise runs the cell is busy, and when it is rejected the message of its error is shown.                                   |
| `cellNavigation`        | `boolean`                                                            | `false`    | Moves from cell to cell with the arrow keys, as in a spreadsheet. On by itself when cells can be edited.                                                                                                                                         |
| `virtualized`           | `boolean`                                                            | `false`    | Draws only the rows in view, for thousands of them. Set `maxHeight` with it.                                                                                                                                                                     |
| `getRowProps`           | `((row: Row, index: number) => HTMLAttributes<HTMLTableRowElement>)` | —          | Extra props for a row, such as a `className` or a `data-*` attribute.                                                                                                                                                                            |
| `narrowColumns`         | `"hide" \| "below" \| "cards"`                                       | `"hide"`   | What happens when the table is narrow. `hide` leaves out the columns with `hideBelow`, `below` shows their values under the row, each with its heading, and `cards` makes a card of every row, with all of its columns, on the width of a phone. |
| `onRowsReorder`         | `((ids: string[]) => void)`                                          | —          | Adds a handle to each row, to drag it or to move it with the arrow keys. Called with the ids of all `rows` in their new order. The handles rest while the table is sorted or filtered, because a row has no place of its own then.               |
| `onColumnsReorder`      | `((ids: string[]) => void)`                                          | —          | Adds a handle to each heading, to drag the column or to move it with the arrow keys. Called with the ids of all `columns` in their new order.                                                                                                    |
| `hiddenColumns`         | `readonly string[]`                                                  | —          | Ids of columns to leave out, when controlled.                                                                                                                                                                                                    |
| `defaultHiddenColumns`  | `readonly string[]`                                                  | —          | Ids of columns to leave out at first, when they are not controlled.                                                                                                                                                                              |
| `onHiddenColumnsChange` | `((ids: string[]) => void)`                                          | —          | Called with the ids of the columns that are left out.                                                                                                                                                                                            |
| `columnGroups`          | `readonly DataTableColumnGroup[]`                                    | —          | Headings over several columns.                                                                                                                                                                                                                   |
| `pinnedColumns`         | `DataTablePinnedColumns`                                             | —          | Columns that stay in view while the others scroll sideways, when controlled.                                                                                                                                                                     |
| `defaultPinnedColumns`  | `DataTablePinnedColumns`                                             | —          | Columns that stay in view at first, when uncontrolled.                                                                                                                                                                                           |
| `onPinnedColumnsChange` | `((pinned: DataTablePinnedColumns) => void)`                         | —          | Called with the columns that stay in view.                                                                                                                                                                                                       |
| `headerMenu`            | `boolean`                                                            | `false`    | Adds a menu to every heading, to sort, pin, group by and hide its column.                                                                                                                                                                        |
| `columnMenu`            | `boolean`                                                            | `false`    | Adds a menu above the table, to show and hide columns.                                                                                                                                                                                           |
| `resizableColumns`      | `boolean`                                                            | `false`    | Lets the user set the width of each column, by dragging the edge of its heading or with the arrow keys. A double click makes it as wide as its content.                                                                                          |
| `columnWidths`          | `Readonly<Record<string, number>>`                                   | —          | Widths of the columns in pixels, by `id`, when controlled.                                                                                                                                                                                       |
| `defaultColumnWidths`   | `Readonly<Record<string, number>>`                                   | —          | Widths of the columns at first, when they are not controlled.                                                                                                                                                                                    |
| `onColumnWidthsChange`  | `((widths: Record<string, number>) => void)`                         | —          | Called with the width of every column on show, once one was changed.                                                                                                                                                                             |
| `size`                  | `"sm" \| "md"`                                                       | `"md"`     | Height of the rows.                                                                                                                                                                                                                              |
| `defaultSize`           | `"sm" \| "md"`                                                       | —          | Height of the rows at first, when uncontrolled.                                                                                                                                                                                                  |
| `onSizeChange`          | `((size: "sm" \| "md") => void)`                                     | —          | Called with the new height of the rows.                                                                                                                                                                                                          |
| `sizeMenu`              | `boolean`                                                            | `false`    | Lets the user pick the height of the rows.                                                                                                                                                                                                       |
| `exportFileName`        | `string`                                                             | —          | Adds a button that downloads the rows as a CSV file with this name. It has every row that fits the filters, in the order of the sort, and the columns on show.                                                                                   |
| `view`                  | `DataTableView`                                                      | —          | Everything the user can set, when controlled: sort, filters, search, hidden and pinned columns, widths, groups, row height and page size. A prop of its own, such as `filters`, goes before it.                                                  |
| `onViewChange`          | `((view: DataTableView) => void)`                                    | —          | Called with the whole view when any of it changes. Save it, and pass it back as `view`.                                                                                                                                                          |
| `striped`               | `boolean`                                                            | `false`    | Shades every other row.                                                                                                                                                                                                                          |
| `hover`                 | `boolean`                                                            | `false`    | Shades the row under the pointer. On by itself when rows can be clicked.                                                                                                                                                                         |
| `bordered`              | `boolean`                                                            | `false`    | Draws lines between columns.                                                                                                                                                                                                                     |
| `maxHeight`             | `number \| string`                                                   | —          | Tallest the table gets before it scrolls under its headings. A number is pixels.                                                                                                                                                                 |
| `stickyFirstColumn`     | `boolean`                                                            | `false`    | Keeps the first column in view when the table scrolls sideways.                                                                                                                                                                                  |
| `locale`                | `string`                                                             | —          | Locale for sorting text and writing numbers. The browser's by default.                                                                                                                                                                           |
| `messages`              | `Messages`                                                           | —          | Replaces the built-in strings, by key.                                                                                                                                                                                                           |

### Columns

| Prop              | Type                                                                                                        | Default   | Notes                                                                                                                                                           |
| ----------------- | ----------------------------------------------------------------------------------------------------------- | --------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `id`              | `string`                                                                                                    | —         | Stable identity. The row's property of the same name is the value, unless `value` says otherwise.                                                               |
| `header`          | `ReactNode`                                                                                                 | —         | The heading.                                                                                                                                                    |
| `value`           | `((row: Row) => DataTableValue)`                                                                            | —         | Reads the value from a row, for sorting and for the cell.                                                                                                       |
| `cell`            | `((row: Row, index: number) => ReactNode)`                                                                  | —         | Draws the cell. The value as text by default.                                                                                                                   |
| `textValue`       | `string`                                                                                                    | —         | What the column is called, for the handle that moves it, when `header` is not text. Its `id` by default.                                                        |
| `sortable`        | `boolean`                                                                                                   | `false`   | Lets the user sort by this column.                                                                                                                              |
| `compare`         | `((a: Row, b: Row) => number)`                                                                              | —         | Compares two rows, ascending. By value when left out: numbers, dates and text each in their own way.                                                            |
| `firstDirection`  | `"asc" \| "desc"`                                                                                           | `"asc"`   | Direction of the first press on the heading.                                                                                                                    |
| `filter`          | `"text" \| "select" \| "number" \| "date" \| "boolean"`                                                     | —         | Puts a filter in the heading: `text` for what a cell contains, `select` for a few values to tick, `number` and `date` for a range, and `boolean` for yes or no. |
| `filterOperators` | `boolean`                                                                                                   | `false`   | Lets the user pick how to compare, such as "starts with" or "is empty". For `text`, `number` and `date`.                                                        |
| `filterOptions`   | `readonly DataTableFilterOption[]`                                                                          | —         | The choices of `select`. The values in the rows by default. Give them when a server filters.                                                                    |
| `filterWith`      | `((row: Row, value: DataTableFilterValue) => boolean)`                                                      | —         | Decides whether a row fits, in place of the built-in comparison.                                                                                                |
| `renderFilter`    | `((props: { value: DataTableFilterValue; onChange: (value: DataTableFilterValue) => void; }) => ReactNode)` | —         | Draws a filter of your own in the panel. Use it with `filterWith`.                                                                                              |
| `searchable`      | `boolean`                                                                                                   | `true`    | Whether `searchable` looks in this column.                                                                                                                      |
| `groupable`       | `boolean`                                                                                                   | `false`   | Offers "Group by" in the menu of the heading.                                                                                                                   |
| `groupValue`      | `((row: Row) => DataTableValue)`                                                                            | —         | The value that rows are grouped by, such as the month of a date. The value of the column by default.                                                            |
| `renderGroup`     | `((value: DataTableValue, rows: readonly Row[]) => ReactNode)`                                              | —         | Draws the name of a group. The value as text by default.                                                                                                        |
| `aggregate`       | `DataTableAggregate<Row>`                                                                                   | —         | What the row of a group shows in this column.                                                                                                                   |
| `pinnable`        | `boolean`                                                                                                   | `true`    | Whether the menu of the heading offers to pin it.                                                                                                               |
| `editable`        | `boolean \| ((row: Row) => boolean)`                                                                        | `false`   | Whether its cells can be edited. Needs `onCellEdit` on the table.                                                                                               |
| `editor`          | `"text" \| "number" \| "select" \| "date" \| "boolean"`                                                     | —         | The field that edits a cell. `text` by default, or the kind of `filter`.                                                                                        |
| `editorOptions`   | `readonly DataTableFilterOption[]`                                                                          | —         | The choices of a `select` editor. The `filterOptions` by default.                                                                                               |
| `renderEditor`    | `((props: DataTableEditorProps<Row>) => ReactNode)`                                                         | —         | Draws an editor of your own.                                                                                                                                    |
| `validate`        | `((value: DataTableValue, row: Row) => string \| null)`                                                     | —         | Says what is wrong with a new value. Nothing is saved while it returns a text.                                                                                  |
| `exportValue`     | `((row: Row) => DataTableValue)`                                                                            | —         | What a downloaded file says for a row. The value of the column by default.                                                                                      |
| `exportable`      | `boolean`                                                                                                   | `true`    | Whether a downloaded file has this column.                                                                                                                      |
| `hideable`        | `boolean`                                                                                                   | `true`    | Whether the user can hide it, with `columnMenu` or `headerMenu`. The column that names the row stays.                                                           |
| `resizable`       | `boolean`                                                                                                   | `true`    | Whether its width can be changed, with `resizableColumns`.                                                                                                      |
| `align`           | `"start" \| "center" \| "end"`                                                                              | `"start"` | Where the cells line up. Use `end` for numbers.                                                                                                                 |
| `width`           | `number \| string`                                                                                          | —         | Width of the column, such as `120` or `"30%"`. A number is pixels.                                                                                              |
| `minWidth`        | `number \| string`                                                                                          | —         | Narrowest the column gets before the table scrolls. A number is pixels.                                                                                         |
| `noWrap`          | `boolean`                                                                                                   | `false`   | Cuts long text with an ellipsis. Set a `width` or `minWidth` with it.                                                                                           |
| `rowHeader`       | `boolean`                                                                                                   | —         | Marks the column that names the row, so that a screen reader reads it with every cell. The first by default.                                                    |
| `footer`          | `ReactNode \| ((rows: readonly Row[]) => ReactNode)`                                                        | —         | A total under the column. A function gets every row that fits the filters, not only the page.                                                                   |
| `hideBelow`       | `"sm" \| "md" \| "lg"`                                                                                      | —         | Takes the column out of the table when the table itself is narrower than this breakpoint. With `narrowColumns="below"` its values go under the row.             |

### `DataTableView`

| Prop            | Type                               | Default | Notes                                                            |
| --------------- | ---------------------------------- | ------- | ---------------------------------------------------------------- |
| `sorts`         | `readonly DataTableSort[]`         | —       | The sorts, the first one first.                                  |
| `filters`       | `DataTableFilters`                 | —       | The filters, by column.                                          |
| `search`        | `string`                           | —       | The words searched for.                                          |
| `hiddenColumns` | `readonly string[]`                | —       | Ids of the columns that are left out.                            |
| `pinnedColumns` | `DataTablePinnedColumns`           | —       | Ids of the columns kept in view.                                 |
| `columnWidths`  | `Readonly<Record<string, number>>` | —       | Widths in pixels, by column.                                     |
| `groupBy`       | `readonly string[]`                | —       | Ids of the columns the rows are grouped by, the outer one first. |
| `size`          | `"sm" \| "md"`                     | —       | Height of the rows.                                              |
| `pageSize`      | `number`                           | —       | Rows per page.                                                   |

`className`, `style`, `ref` and native attributes reach the root. `classNames` takes a class for each inner part.

## Design notes

Provenance is in `docs/references.md`.

- The table parts, the boxes, the pages and the rest are the library's own components, and take their variables.
- After a filter or a delete the page can be past the end. The table then shows the last one.
- A cell in a CSV file that starts with `=`, `+`, `-` or `@` gets an apostrophe before it, unless it is a number, so that a spreadsheet does not run it.

## CSS contract

```
.uir-data-table__editor
.uir-data-table__editor-error
.uir-data-table__choices
.uir-data-table__filter-body
.uir-data-table__filter-button   data-active
.uir-data-table__filter
.uir-data-table__resize
.uir-data-table__open
.uir-data-table__card-label
.uir-data-table__tree
.uir-data-table__tree-button
.uir-data-table__tree-space
.uir-data-table__tree-content
.uir-data-table__row             data-below, data-clickable, data-open, data-stripe
.uir-data-table__handle
.uir-data-table__expand
.uir-data-table__below-row       data-below, data-clickable, data-stripe
.uir-data-table__below
.uir-data-table__values
.uir-data-table__value           data-show-below
.uir-data-table__detail-row
.uir-data-table__detail
.uir-data-table__sort-place
.uir-data-table                  data-editable, data-editing, data-hide-below, data-loading, data-narrow, data-pin, data-pin-edge, data-resizable, data-second, data-size, data-sticky, data-uir-column, data-uir-line, data-uir-value
.uir-data-table__columns
.uir-data-table__count
.uir-data-table__frame
.uir-data-table__loader
.uir-data-table__container       data-virtual
.uir-data-table__table           data-fixed
.uir-data-table__head
.uir-data-table__group-heads
.uir-data-table__column-group    data-empty
.uir-data-table__space
.uir-data-table__more-row
.uir-data-table__more
.uir-data-table__more-line
.uir-data-table__footer-text
.uir-data-table__empty-row
.uir-data-table__empty
.uir-data-table__group           data-open
.uir-data-table__group-button
.uir-data-table__group-count
.uir-data-table__footer
.uir-data-table__page-size
.uir-data-table__range
.uir-data-table__pagination
.uir-data-table__header
.uir-data-table__heading
.uir-data-table__title
.uir-data-table__description
.uir-data-table__selection
.uir-data-table__actions
.uir-data-table__search
.uir-data-table__filters
.uir-data-table__control
.uir-data-table__chevron
.uir-data-table__cell
.uir-data-table__row-actions
.uir-data-table__mirror
.uir-data-table__upside
```

Variables (read, never declared): `--uir-data-table-detail-fill`, `--uir-data-table-editor-min-width`, `--uir-data-table-filter-width`, `--uir-data-table-gap`, `--uir-data-table-group-fill`, `--uir-data-table-search-width`, `--uir-data-table-selection-fill`, `--uir-data-table-selection-text`.

## Keyboard

- `Tab` goes through the headings that sort, the boxes, the details and the pages.
- `Enter` or `Space` presses them. With `onRowClick`, the name in each row is a button. With `multiSort`, `Shift` and `Enter` on a heading adds it to the sort.
- With `onRowsReorder` or `onColumnsReorder`, the arrow keys, `Home` and `End` on a handle move its row or column, and the new place is read out.
- The arrow keys on the line at the end of a heading change the width of its column, and a double press gives it back.
- With `cellNavigation` or `onCellEdit`, the table is one stop for `Tab`, and the arrow keys move from cell to cell. `Home` and `End` go to the ends of the row, with `Ctrl` to the ends of the table, and `Page Up` and `Page Down` move by ten. `Ctrl` or `Command` with `C` copies the cell.
- On a cell that can be edited, `Enter`, `F2` or typing opens its field. `Enter` saves and goes down, `Tab` saves and goes on, and `Escape` leaves it as it was. In a cell with a button or a link, `Enter` goes to it and `Escape` comes back.

## On phones and tablets

- `narrowColumns="cards"` or `hideBelow` is the best choice for a table with many columns.
- Pinned columns scroll with the others where they would take more than 60% of the width.
- The empty, error and "no match" messages stay in view when the table scrolls sideways.
- Sort buttons and the actions of a row are larger on a touch screen.

## Accessibility

- It is a real `table`. Its name is `label`, or the title.
- The first column names its row, so a screen reader says whose cell it is on. Mark another with `rowHeader`.
- A sorted heading has `aria-sort`. The boxes are named after their row: "Select row Asha Rao".
- It becomes a `grid` only when cells can be reached with the arrow keys. With `virtualized` it says how many rows there are, and which ones are drawn.
- With `narrowColumns="below"` or `cards` each value is in a `dl` under its heading, so it is read with its name.
- Loading, an empty table, what was found and what could not be saved are read out once, and not row by row.

## Gaps

- The browser's own search on the page finds only the rows that are drawn, with `virtualized`. Offer `searchable`.
- Groups and rows in rows are made in the browser. With a server they cover the rows that were fetched.
- Cells are edited one at a time. There is no pasting over several cells.
