/**
 * DataTable: columns and rows in, a working table out. Built on `Table`, `Checkbox`, `Pagination`, `Select`,
 * `EmptyState`, `Skeleton`, `Loader`, `IconButton`, `Link`, `Button`, `Menu`, `Chip`, `Text`, `SearchField`
 * and the fields.
 *
 * This file puts the parts together. What a line is comes from `rows.ts`, which columns there are from
 * `columns.ts`, what the user can set from `use-table-view.ts`, and the rest is named after what it does.
 */

import {
  forwardRef,
  Fragment,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type ForwardedRef,
  type MouseEvent,
  type PointerEvent,
  type ReactNode,
} from "react";
import { activeElementOf, isElement } from "../../internal/dom";
import { useAnnounce } from "../../internal/use-announce";
import {
  capitalize,
  composeRefs,
  cssLength,
  cx,
  DragHandle,
  glyph,
  idPart,
  isRenderable,
  useAutoLoad,
  useControllableState,
  useDefaultProps,
  useLocale,
  useReorder,
  useSafeId,
  useTranslator,
  numberFormat,
} from "../../internal";
import { Button } from "../button";
import { Checkbox } from "../checkbox";
import { EmptyState } from "../empty-state";
import { IconButton } from "../icon-button";
import { Link } from "../link";
import { Loader } from "../loader";
import { Menu, type MenuEntry } from "../menu";
import { Skeleton } from "../skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableFoot,
  TableHead,
  TableRow,
  TableSortLabel,
} from "../table";
import { Text } from "../text";
import { CellEditor, takesTyping, type EditorExit } from "./cell-editor";
import { ColumnFilter, wordsFor } from "./column-filter";
import { ResizeHandle } from "./column-resize";
import { nameOfColumn, placeColumns, spansOf, type Pin, type PlacedColumn } from "./columns";
import { downloadCsv, toCsv } from "./csv";
import { choiceOf, isSet, rowTest } from "./filter";
import { headingItems, MenuButton } from "./menus";
import {
  aggregateOf,
  filterEntries,
  flat,
  groupEntries,
  identify,
  linesOf,
  sortTree,
  type Line,
  type RowEntry,
} from "./rows";
import { collatorFor, valueOf } from "./sort";
import { GroupRow } from "./table-group";
import { TablePages } from "./table-pages";
import { ActiveFilters, TableToolbar } from "./table-toolbar";
import { useCellNavigation } from "./use-cell-navigation";
import { useNarrow } from "./use-narrow";
import { pinStyle, usePinnedCells } from "./use-pinned-cells";
import { useTableView } from "./use-table-view";
import { useVirtualRows } from "./use-virtual-rows";
import type {
  DataTableColumn,
  DataTableComponent,
  DataTableFilterOption,
  DataTableFilterValue,
  DataTableProps,
  DataTableSort,
  DataTableValue,
} from "./data-table.types";

/** Heights of a row with one line of text, in pixels, until a real one can be measured. */
const ROW_HEIGHT = { sm: 37, md: 45 };

function asText(value: DataTableValue, locale: string | undefined): string {
  if (typeof value === "number") return numberFormat(locale).format(value);
  if (value instanceof Date) {
    return Number.isNaN(value.getTime()) ? "" : value.toLocaleDateString(locale);
  }
  if (typeof value === "boolean") return String(value);
  return value ?? "";
}

/**
 * A control inside a row does its own job; the row must not react to it as well. Nor to a menu or a dialog
 * that was opened from the row: it is elsewhere in the page, and its events still come by here.
 */
function isControl({ target, currentTarget }: MouseEvent<HTMLElement>): boolean {
  if (!isElement(target) || !currentTarget.contains(target)) return true;
  const control = target.closest("a, button, input, select, textarea, label, [role='button']");
  return control !== null && currentTarget.contains(control);
}

function DataTableInner<Row>(inProps: DataTableProps<Row>, ref: ForwardedRef<HTMLDivElement>) {
  const props = useDefaultProps("DataTable", inProps);
  const {
    columns: allColumns,
    rows,
    getRowId,
    label,
    title,
    description,
    actions,
    titleAs = "h2",
    multiSort = false,
    sortMode = "client",
    selectionMode = "none",
    selected: selectedProp,
    defaultSelected = [],
    onSelectedChange,
    isRowSelectable,
    selectionActions,
    pageSizeOptions,
    page: pageProp,
    defaultPage = 0,
    onPageChange,
    rowCount,
    paginationProps,
    loading = false,
    loadingRows,
    empty,
    error,
    onRowClick,
    renderDetail,
    expanded: expandedProp,
    defaultExpanded = [],
    onExpandedChange,
    rowActions,
    defaultGroupsOpen = true,
    getSubRows,
    openRows: openRowsProp,
    defaultOpenRows = [],
    onOpenRowsChange,
    onCellEdit,
    cellNavigation = false,
    virtualized = false,
    getRowProps,
    columnGroups,
    headerMenu = false,
    columnMenu = false,
    resizableColumns = false,
    filterMode = "client",
    showFilters = true,
    searchable = false,
    onLoadMore,
    loadingMore = false,
    loadMore = "button",
    narrowColumns = "hide",
    onRowsReorder,
    onColumnsReorder,
    sizeMenu = false,
    exportFileName,
    striped = false,
    hover = false,
    bordered = false,
    maxHeight,
    stickyFirstColumn = false,
    locale: localeProp,
    messages,
    className,
    classNames,
    /* Read by `useTableView`. They are named here so that they do not end up on the element. */
    sort: _sort,
    defaultSort: _defaultSort,
    onSortChange: _onSortChange,
    sorts: _sorts,
    defaultSorts: _defaultSorts,
    onSortsChange: _onSortsChange,
    filters: _filters,
    defaultFilters: _defaultFilters,
    onFiltersChange: _onFiltersChange,
    search: _search,
    defaultSearch: _defaultSearch,
    onSearchChange: _onSearchChange,
    hiddenColumns: _hiddenColumns,
    defaultHiddenColumns: _defaultHiddenColumns,
    onHiddenColumnsChange: _onHiddenColumnsChange,
    pinnedColumns: _pinnedColumns,
    defaultPinnedColumns: _defaultPinnedColumns,
    onPinnedColumnsChange: _onPinnedColumnsChange,
    columnWidths: _columnWidths,
    defaultColumnWidths: _defaultColumnWidths,
    onColumnWidthsChange: _onColumnWidthsChange,
    groupBy: _groupBy,
    defaultGroupBy: _defaultGroupBy,
    onGroupByChange: _onGroupByChange,
    size: _size,
    defaultSize: _defaultSize,
    onSizeChange: _onSizeChange,
    pageSize: _pageSize,
    defaultPageSize: _defaultPageSize,
    onPageSizeChange: _onPageSizeChange,
    view: _view,
    onViewChange: _onViewChange,
    ...rest
  } = props;
  const locale = useLocale(localeProp);
  const t = useTranslator(messages, locale);
  const announce = useAnnounce();
  const id = useSafeId("uir-data-table");

  const view = useTableView(props);
  const { sorts, filters, search, widths, groupBy, pageSize, size } = view;
  const { setSorts, setFilters, setWidths, hiddenColumns, setHiddenColumns } = view;

  const [selected, setSelected] = useControllableState<readonly string[]>({
    value: selectedProp,
    defaultValue: defaultSelected,
    onChange: (next) => onSelectedChange?.([...next]),
  });
  const [expanded, setExpanded] = useControllableState<readonly string[]>({
    value: expandedProp,
    defaultValue: defaultExpanded,
    onChange: (next) => onExpandedChange?.([...next]),
  });
  const [wantedPage, setPage] = useControllableState<number>({
    value: pageProp,
    defaultValue: defaultPage,
    onChange: onPageChange,
  });
  const [openRows, setOpenRows] = useControllableState<readonly string[] | "all">({
    value: openRowsProp,
    defaultValue: defaultOpenRows,
    onChange: (next) => {
      if (next !== "all") onOpenRowsChange?.([...next]);
    },
  });
  /* The groups that are not as `defaultGroupsOpen` says. New groups are, without anybody listing them. */
  const [turnedGroups, setTurnedGroups] = useState<ReadonlySet<string>>(new Set());
  const [editing, setEditing] = useState<{
    rowId: string;
    columnId: string;
    seed: string | undefined;
  } | null>(null);

  const rootRef = useRef<HTMLDivElement | null>(null);
  const attachRoot = useMemo(() => composeRefs(rootRef, ref), [ref]);
  const tableRef = useRef<HTMLTableElement | null>(null);
  const isGrouped = groupBy.length > 0;
  const isCards = narrowColumns === "cards";

  /* ---- Columns ------------------------------------------------------------ */

  const placedAll = placeColumns(allColumns, hiddenColumns, view.pinnedColumns);
  /*
   * A cell over several columns has to know how many of them are there, which CSS cannot tell it. Such a
   * table measures itself. Every other one leaves it to the container queries, which need no render.
   */
  const narrow = useNarrow(rootRef, !isCards && (isGrouped || columnGroups !== undefined));
  const placed = placedAll.filter(
    ({ column }) => column.hideBelow === undefined || !narrow.has(column.hideBelow)
  );
  const columns = placed.map(({ column }) => column);
  const nameColumn = columns.find((column) => column.rowHeader === true) ?? columns[0];

  /* ---- Rows --------------------------------------------------------------- */

  /*
   * The id is worked out before sorting, so that a row known by its position keeps its identity, and
   * with it its selection, when the order changes.
   */
  const identified = useMemo(
    () => identify(rows, getRowId, getSubRows),
    [getRowId, getSubRows, rows]
  );
  const written = useCallback((value: DataTableValue) => asText(value, locale), [locale]);
  const filtered = useMemo(
    () =>
      filterMode === "server"
        ? identified
        : filterEntries(identified, rowTest(allColumns, filters, search, written)),
    [allColumns, filterMode, filters, identified, search, written]
  );
  const sorted = useMemo(
    () => (sortMode === "server" ? filtered : sortTree(filtered, allColumns, sorts, locale)),
    [allColumns, filtered, locale, sortMode, sorts]
  );
  const groups = useMemo(() => {
    const by = groupBy.flatMap((columnId) => allColumns.filter(({ id: own }) => own === columnId));
    return by.length === 0 ? null : groupEntries(sorted, by, sorts, locale);
  }, [allColumns, groupBy, locale, sorted, sorts]);

  const paged = pageSize > 0;
  /* With groups, a page counts the outermost ones, so that none is cut in two. */
  const total = rowCount ?? (groups ?? filtered).length;
  const pageCount = paged ? Math.max(1, Math.ceil(total / pageSize)) : 1;
  /* Fewer rows than before, after a filter or a delete, can leave the page past the end. */
  const page = Math.min(Math.max(0, wantedPage), pageCount - 1);
  const onServer = rowCount !== undefined;
  const start = paged && !onServer ? page * pageSize : 0;
  const end = paged && !onServer ? start + pageSize : undefined;
  const lines = useMemo(() => {
    const open = openRows === "all" ? null : new Set(openRows);
    return linesOf(
      groups === null ? sorted.slice(start, end) : sorted,
      groups?.slice(start, end) ?? null,
      (group) => turnedGroups.has(group) !== defaultGroupsOpen,
      (row) => open === null || open.has(row)
    );
  }, [defaultGroupsOpen, end, groups, openRows, sorted, start, turnedGroups]);
  const lineKeys = useMemo(() => lines.map((line) => line.key), [lines]);
  /* Every row of the page, also those in a closed group or row. */
  const shown = useMemo(
    () =>
      flat(
        groups === null
          ? sorted.slice(start, end)
          : groups.slice(start, end).flatMap((group) => group.entries)
      ),
    [end, groups, sorted, start]
  );

  /* ---- Sorting ------------------------------------------------------------ */

  const sortOf = (column: DataTableColumn<Row>): DataTableSort | undefined =>
    sorts.find((sort) => sort.id === column.id);
  /** Sorts by a column, alone or together with the others. `null` takes it out. */
  const sortBy = (
    column: DataTableColumn<Row>,
    direction: "asc" | "desc" | null,
    isAdded: boolean
  ): void => {
    const next = direction === null ? [] : [{ id: column.id, direction }];
    if (!isAdded || !multiSort) setSorts(next);
    else if (direction !== null && sortOf(column) !== undefined) {
      setSorts(sorts.map((sort) => (sort.id === column.id ? { id: sort.id, direction } : sort)));
    } else setSorts([...sorts.filter((sort) => sort.id !== column.id), ...next]);
    setPage(0);
  };
  const press = (column: DataTableColumn<Row>, isAdded: boolean): void => {
    const first = column.firstDirection ?? "asc";
    const now = sortOf(column)?.direction;
    const next =
      now === undefined ? first : now === first ? (first === "asc" ? "desc" : "asc") : null;
    sortBy(column, next, isAdded);
  };

  /* ---- Filters ------------------------------------------------------------ */

  const setFilter = (columnId: string, value: DataTableFilterValue | undefined): void => {
    const { [columnId]: _, ...others } = filters;
    setFilters(isSet(value) ? { ...others, [columnId]: value } : others);
    setPage(0);
  };
  const active = allColumns.flatMap((column) => {
    const value = filters[column.id];
    return isSet(value) ? [{ column, value }] : [];
  });
  const isFiltered = active.length > 0 || search.trim() !== "";
  const clearFilters = (): void => {
    setFilters({});
    view.setSearch("");
    setPage(0);
  };
  /* The values that are there, each once. All rows, so that a choice does not go when another is made. */
  const choices = useMemo(() => {
    const found = new Map<string, readonly DataTableFilterOption[]>();
    for (const column of allColumns) {
      if (column.filterOptions !== undefined) {
        found.set(column.id, column.filterOptions);
        continue;
      }
      if (column.filter !== "select" && column.editor !== "select") continue;
      const values = new Map<string, string>();
      for (const { row } of flat(identified)) {
        const value = valueOf(row, column);
        const choice = choiceOf(value);
        if (!values.has(choice)) values.set(choice, written(value) || t("dataTable.blank"));
      }
      const order = collatorFor(locale);
      found.set(
        column.id,
        [...values]
          .map(([value, name]) => ({ value, label: name }))
          .sort((a, b) => order.compare(a.label, b.label))
      );
    }
    return found;
  }, [allColumns, identified, locale, t, written]);
  const choicesOf = (column: DataTableColumn<Row>): readonly DataTableFilterOption[] =>
    choices.get(column.id) ?? [];

  /* ---- More rows ---------------------------------------------------------- */

  const moreRef = useRef<HTMLTableRowElement>(null);
  const hasMore =
    onLoadMore !== undefined && !paged && (rowCount === undefined || rows.length < rowCount);
  const canLoad = hasMore && !loading && !isRenderable(error) && rows.length > 0;
  useAutoLoad(moreRef, {
    enabled: canLoad && loadMore === "scroll",
    busy: loadingMore,
    count: rows.length,
    onLoad: onLoadMore,
  });
  const loadedOf = (count: number): string =>
    rowCount === undefined
      ? t("dataTable.loaded", { count: numberFormat(locale).format(count) })
      : t("dataTable.loadedOf", {
          count: numberFormat(locale).format(count),
          total: numberFormat(locale).format(rowCount),
        });
  const wasLoading = useRef(false);
  useEffect(() => {
    if (wasLoading.current && !loadingMore) announce(loadedOf(rows.length));
    wasLoading.current = loadingMore;
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only when loading ends
  }, [loadingMore]);

  /* ---- Selection ---------------------------------------------------------- */

  const selects = selectionMode !== "none";
  const chosen = useMemo(() => new Set(selected), [selected]);
  const canSelect = (row: Row): boolean => isRowSelectable?.(row) ?? true;
  const idsOf = (entries: readonly RowEntry<Row>[]): string[] =>
    entries.filter((entry) => canSelect(entry.row)).map((entry) => entry.id);
  const here = selects ? idsOf(shown) : [];
  const everywhere = selectionMode === "multiple" && !onServer ? idsOf(flat(sorted)) : here;
  const chosenIn = (ids: readonly string[]): number => ids.filter((one) => chosen.has(one)).length;
  const chosenHere = chosenIn(here);
  const toggleMany = (ids: readonly string[], on: boolean): void => {
    const some = new Set(ids);
    const others = selected.filter((one) => !some.has(one));
    setSelected(on ? [...others, ...ids] : others);
  };
  /* The row that a press with Shift reaches back to. */
  const lastToggled = useRef<string | null>(null);
  const withShift = useRef(false);
  const toggleRow = (rowId: string, on: boolean): void => {
    if (selectionMode === "single") {
      setSelected(on ? [rowId] : []);
      return;
    }
    const drawn = lines.flatMap((line) => (line.kind === "row" ? [line.entry] : []));
    const from = drawn.findIndex((entry) => entry.id === lastToggled.current);
    const to = drawn.findIndex((entry) => entry.id === rowId);
    if (withShift.current && from !== -1 && to !== -1) {
      toggleMany(idsOf(drawn.slice(Math.min(from, to), Math.max(from, to) + 1)), on);
    } else if (on) setSelected([...selected, rowId]);
    else setSelected(selected.filter((other) => other !== rowId));
    lastToggled.current = rowId;
    withShift.current = false;
  };

  /* ---- Moving rows and columns -------------------------------------------- */

  const bodyRef = useRef<HTMLTableSectionElement>(null);
  const headRef = useRef<HTMLTableSectionElement>(null);
  const movesRows = onRowsReorder !== undefined;
  const movesColumns = onColumnsReorder !== undefined;
  /* A row has no place of its own in a sorted table, and one that is not drawn cannot be passed. */
  const rowsRest =
    sorts.length > 0 || isFiltered || isGrouped || getSubRows !== undefined || virtualized;
  const nameOfRow = (row: Row, index: number): string => {
    const nameValue = nameColumn === undefined ? undefined : valueOf(row, nameColumn);
    return isRenderable(nameValue)
      ? written(nameValue)
      : String((paged ? page * pageSize : 0) + index + 1);
  };

  const rowOrder = useReorder({
    enabled: movesRows && !rowsRest,
    container: bodyRef,
    items: ".uir-data-table__row",
    handle: "[data-uir-handle]",
    axis: "block",
    offset: paged ? page * pageSize : 0,
    total,
    onMove: (order) => {
      /* The page in its new order, in the place it has among all rows. */
      const ids = identified.map((entry) => entry.id);
      const first = ids.indexOf(shown[0]?.id ?? "");
      onRowsReorder?.([...ids.slice(0, first), ...order, ...ids.slice(first + order.length)]);
    },
    nameOf: (rowId) => {
      const index = shown.findIndex((entry) => entry.id === rowId);
      const entry = shown[index];
      return entry === undefined ? rowId : nameOfRow(entry.row, index);
    },
    t,
  });
  const columnOrder = useReorder({
    enabled: movesColumns,
    container: headRef,
    items: ".uir-data-table__cell",
    handle: "[data-uir-handle]",
    axis: "inline",
    onMove: (order) => {
      /* A column that is not shown keeps its place, and the others move around it. */
      const moving = new Set(order);
      const next = [...order];
      onColumnsReorder?.(
        allColumns.map((column) => (moving.has(column.id) ? (next.shift() ?? "") : column.id))
      );
    },
    nameOf: (columnId) => nameOfColumn(columns.find((column) => column.id === columnId)),
    t,
  });

  /* ---- What fills the body ------------------------------------------------ */

  const hasDetails = renderDetail !== undefined;
  const hasActions = rowActions !== undefined;
  const controlCount = (movesRows ? 1 : 0) + (hasDetails ? 1 : 0) + (selects ? 1 : 0);
  const columnCount = controlCount + columns.length + (hasActions ? 1 : 0);
  const below =
    narrowColumns === "below"
      ? placedAll.map(({ column }) => column).filter((column) => column.hideBelow !== undefined)
      : [];
  /* The row under a row is there as soon as the first of its values is. */
  const belowFrom = (["lg", "md", "sm"] as const).find((breakpoint) =>
    below.some((column) => column.hideBelow === breakpoint)
  );
  const hasError = isRenderable(error);
  const waiting = loading && rows.length === 0 && !hasError;
  const placeholderCount = loadingRows ?? (paged ? Math.min(pageSize, 10) : 5);
  const hasRows = !hasError && lines.length > 0;
  const hasTitle = isRenderable(title);
  const titleId = `${id}-title`;
  /* `nth-child` counts the wrong rows when some are not drawn, or have others under or over them. */
  const stripesByLine =
    belowFrom !== undefined || virtualized || isGrouped || getSubRows !== undefined;
  const headRows = columnGroups === undefined ? 1 : 2;

  /* ---- Cells and lines ---------------------------------------------------- */

  const isPinning = placed.some(({ pin }) => pin !== undefined) || hasActions;
  const pinsStart = placed.some(({ pin }) => pin === "start");
  usePinnedCells(
    tableRef,
    [controlCount, headRows, size, waiting, ...columns.map((column) => column.id)].join(),
    isPinning || headRows > 1 || cellNavigation || virtualized || onCellEdit !== undefined
  );
  const virtual = useVirtualRows({
    enabled: virtualized && hasRows,
    keys: lineKeys,
    estimate: ROW_HEIGHT[size],
    table: tableRef,
  });

  const entryOf = (cell: HTMLTableCellElement): RowEntry<Row> | undefined => {
    const line = lines[Number(cell.closest("tr")?.dataset["uirLine"] ?? -1)];
    return line?.kind === "row" ? line.entry : undefined;
  };
  const isEditable = (column: DataTableColumn<Row> | undefined, row: Row): boolean =>
    onCellEdit !== undefined &&
    (typeof column?.editable === "function" ? column.editable(row) : column?.editable === true);
  const editableAt = (cell: HTMLTableCellElement) => {
    const entry = entryOf(cell);
    const column = columns.find((other) => other.id === cell.dataset["uirColumn"]);
    return entry !== undefined && column !== undefined && isEditable(column, entry.row)
      ? { entry, column }
      : null;
  };
  const edit = (cell: HTMLTableCellElement, seed?: string): boolean => {
    const at = editableAt(cell);
    if (at === null || (seed !== undefined && !takesTyping(at.column))) return false;
    setEditing({ rowId: at.entry.id, columnId: at.column.id, seed });
    return true;
  };
  const navigates = cellNavigation || onCellEdit !== undefined;
  const navigation = useCellNavigation({
    enabled: navigates,
    table: tableRef,
    lineCount: lines.length,
    keep: virtual.keep,
    reveal: virtual.reveal,
    onEdit: (cell, seed) => {
      if (edit(cell, seed)) return true;
      if (seed !== undefined) return false;
      const open = cell.querySelector<HTMLElement>(".uir-data-table__open");
      open?.click();
      return open !== null;
    },
    onToggle: (cell) => {
      const entry = entryOf(cell);
      if (!selects || entry === undefined || !canSelect(entry.row)) return false;
      toggleRow(entry.id, !chosen.has(entry.id));
      return true;
    },
  });
  const leaveEditor = (cell: HTMLTableCellElement | null, exit: EditorExit): void => {
    setEditing(null);
    if (cell === null || exit === null) return;
    /* The field is still there and has the focus, so the cell takes it over before the field goes. */
    if (exit === "down") navigation.down(cell, 1);
    else if (exit === "stay") cell.focus({ preventScroll: true });
    else navigation.next(cell, exit === "next" ? 1 : -1, (other) => editableAt(other) !== null);
  };
  /* A press on a cell that has the focus already edits it, which makes a double click work too. */
  const pressed = useRef<Element | null>(null);
  const onBodyPointerDown = (event: PointerEvent<HTMLTableSectionElement>): void => {
    pressed.current = activeElementOf(event.currentTarget);
    rowOrder.onPointerDown(event);
  };
  const onBodyClick = (event: MouseEvent<HTMLTableSectionElement>): void => {
    const cell = (event.target as Element).closest<HTMLTableCellElement>("th, td");
    if (cell !== null && cell === pressed.current && !isControl(event)) edit(cell);
  };

  /** What every cell of the grid pattern has. The one in the tab order is marked by hand. */
  const inGrid = navigates ? { tabIndex: -1 } : undefined;
  const pinProps = (pin: Pin | undefined, place: number) =>
    pin === undefined
      ? undefined
      : {
          "data-pin": pin,
          style: pinStyle(pin, pin === "start" ? place : columnCount - 1 - place),
        };
  const controlProps = (place: number) => ({
    padding: "checkbox" as const,
    className: "uir-data-table__control",
    ...inGrid,
    ...pinProps(pinsStart ? "start" : undefined, place),
  });
  const actionProps = {
    padding: "checkbox" as const,
    className: "uir-data-table__control uir-data-table__row-actions",
    ...inGrid,
    ...pinProps("end", columnCount - 1),
  };

  const isFixed = Object.keys(widths).length > 0;
  const lastColumn = columns.at(-1);
  const tableWidth = isFixed
    ? columns.reduce((sum, column) => sum + (widths[column.id] ?? 0), 0)
    : undefined;
  const widthOf = (column: DataTableColumn<Row>): CSSProperties | undefined => {
    /* The last column takes what is left, so that the table always fills its frame. */
    if (isFixed && column === lastColumn) return undefined;
    const own = widths[column.id];
    if (own !== undefined) return { inlineSize: `${own}px` };
    if (column.width === undefined && column.minWidth === undefined) return undefined;
    return { inlineSize: cssLength(column.width), minInlineSize: cssLength(column.minWidth) };
  };
  const cellProps = ({ column, pin }: PlacedColumn<Row>, index: number) => {
    const isEdge =
      pin === "start" ? placed[index + 1]?.pin !== "start" : placed[index - 1]?.pin !== "end";
    return {
      align: column.align,
      className: cx("uir-data-table__cell", classNames?.cell),
      "data-hide-below": isCards ? undefined : column.hideBelow,
      "data-sticky": stickyFirstColumn && !pinsStart && index === 0 ? "" : undefined,
      "data-pin-edge": pin !== undefined && isEdge ? "" : undefined,
      ...inGrid,
      ...pinProps(pin, controlCount + index),
    };
  };

  const toggleOpen = (rowId: string, isOpen: boolean): void => {
    const now =
      openRows === "all"
        ? flat(identified).flatMap((entry) => (entry.children.length > 0 ? [entry.id] : []))
        : openRows;
    setOpenRows(isOpen ? now.filter((other) => other !== rowId) : [...now, rowId]);
  };

  const renderGroup = (line: Line<Row> & { kind: "group" }, lineIndex: number): ReactNode => {
    const { group, depth, isOpen } = line;
    const inside = flat(group.entries);
    const ids = selects ? idsOf(inside) : [];
    const chosenCount = chosenIn(ids);
    const name = written(group.value) || t("dataTable.blank");
    const groupRows = inside.map((entry) => entry.row);
    /* The name goes over every column up to the first one that sums up, but not out of the pinned ones. */
    const next = placed.findIndex(
      ({ column, pin }, index) =>
        index > 0 && (column.aggregate !== undefined || pin !== placed[0]?.pin)
    );
    const span = next === -1 ? placed.length : next;
    const first = placed[0];
    let place = 0;
    return (
      <GroupRow
        key={line.key}
        line={lineIndex}
        rowIndex={virtualized ? headRows + lineIndex + 1 : undefined}
        content={group.column.renderGroup?.(group.value, groupRows) ?? name}
        count={numberFormat(locale).format(inside.length)}
        depth={depth}
        isOpen={isOpen}
        onToggle={() => {
          const turned = new Set(turnedGroups);
          if (!turned.delete(group.id)) turned.add(group.id);
          setTurnedGroups(turned);
        }}
        className={classNames?.group}
        before={
          <>
            {movesRows ? <TableCell {...controlProps(place++)} /> : null}
            {hasDetails ? <TableCell {...controlProps(place++)} /> : null}
            {selects ? (
              <TableCell {...controlProps(place++)}>
                {selectionMode === "multiple" ? (
                  <Checkbox
                    size="sm"
                    aria-label={t("dataTable.selectGroup", { group: name })}
                    checked={ids.length > 0 && chosenCount === ids.length}
                    indeterminate={chosenCount > 0 && chosenCount < ids.length}
                    disabled={ids.length === 0}
                    onCheckedChange={(on) => toggleMany(ids, on)}
                  />
                ) : null}
              </TableCell>
            ) : null}
          </>
        }
        span={span}
        labelProps={first === undefined ? {} : { ...cellProps(first, 0), align: "start" }}
        cells={[
          ...placed.slice(span).map((entry, index) => ({
            key: entry.column.id,
            props: cellProps(entry, span + index),
            content: aggregateOf(groupRows, entry.column, written, locale),
          })),
          ...(hasActions ? [{ key: "uir-actions", props: actionProps, content: null }] : []),
        ]}
      />
    );
  };

  const renderRow = (line: Line<Row> & { kind: "row" }, lineIndex: number): ReactNode => {
    const { entry, index, depth } = line;
    const { row, id: rowId } = entry;
    const isSelected = chosen.has(rowId);
    const detail = renderDetail?.(row);
    const hasDetail = isRenderable(detail);
    const isOpen = hasDetail && expanded.includes(rowId);
    const detailId = `${id}-detail-${idPart(rowId)}`;
    /* What the buttons of this row are called: the row's own name when it is text, else its number. */
    const name = nameOfRow(row, index);
    const contentOf = (column: DataTableColumn<Row>): ReactNode =>
      column.cell === undefined ? written(valueOf(row, column)) : column.cell(row, index);
    const openRow = (event: MouseEvent<HTMLTableRowElement>): void => {
      if (onRowClick === undefined || event.defaultPrevented || isControl(event)) return;
      /* A press in a cell that can be edited is about that cell. */
      const cell = (event.target as Element).closest<HTMLTableCellElement>("th, td");
      if (cell === null || editableAt(cell) === null) onRowClick(row);
    };
    const extra = getRowProps?.(row, index);
    const actionItems = rowActions?.(row) ?? [];
    const stripe = striped && stripesByLine && index % 2 === 1 ? "" : undefined;
    let place = 0;

    const renderCell = (at: PlacedColumn<Row>, columnIndex: number): ReactNode => {
      const { column } = at;
      const isName = column === nameColumn;
      const canEdit = isEditable(column, row);
      const isEditing =
        canEdit && editing?.rowId === rowId && editing.columnId === column.id ? editing : null;
      const own = cellProps(at, columnIndex);
      const content = contentOf(column);
      const isTree = isName && getSubRows !== undefined;
      const shownContent =
        isName && onRowClick !== undefined ? (
          <Link
            as="button"
            type="button"
            tone="neutral"
            underline="hover"
            className="uir-data-table__open"
            onClick={() => onRowClick(row)}
          >
            {content}
          </Link>
        ) : (
          content
        );
      return (
        <TableCell
          {...own}
          key={column.id}
          as={isName ? "th" : "td"}
          scope={isName ? "row" : undefined}
          noWrap={column.noWrap === true && isEditing === null}
          data-uir-column={navigates ? column.id : undefined}
          data-editable={canEdit ? "" : undefined}
          data-editing={isEditing === null ? undefined : ""}
          aria-readonly={onCellEdit === undefined ? undefined : !canEdit}
        >
          {isCards ? (
            <span className="uir-data-table__card-label" aria-hidden="true">
              {column.header}
            </span>
          ) : null}
          {isEditing !== null ? (
            <CellEditor
              column={column}
              row={row}
              value={valueOf(row, column)}
              seed={isEditing.seed}
              options={column.editorOptions ?? choicesOf(column)}
              label={t("dataTable.editCell", { column: nameOfColumn(column), row: name })}
              locale={locale}
              onSave={(value) =>
                onCellEdit?.({
                  row,
                  rowId,
                  columnId: column.id,
                  value,
                  previous: valueOf(row, column),
                })
              }
              onExit={(exit) =>
                leaveEditor(
                  tableRef.current?.querySelector<HTMLTableCellElement>("[data-editing]") ?? null,
                  exit
                )
              }
              t={t}
            />
          ) : isTree ? (
            <span className="uir-data-table__tree" style={{ "--_depth": depth } as CSSProperties}>
              {entry.children.length > 0 ? (
                <IconButton
                  size="sm"
                  variant="ghost"
                  tone="neutral"
                  aria-label={t("dataTable.openRow", { row: name })}
                  aria-expanded={line.isOpen}
                  disabled={entry.isForMatch}
                  className="uir-data-table__tree-button"
                  onClick={() => toggleOpen(rowId, line.isOpen)}
                >
                  {glyph("chevron-end", "uir-data-table__chevron")}
                </IconButton>
              ) : (
                <span className="uir-data-table__tree-space" />
              )}
              <span className="uir-data-table__tree-content">{shownContent}</span>
            </span>
          ) : (
            shownContent
          )}
        </TableCell>
      );
    };

    return (
      <Fragment key={line.key}>
        <TableRow
          {...extra}
          selected={isSelected}
          className={cx("uir-data-table__row", classNames?.row, extra?.className)}
          aria-rowindex={virtualized ? headRows + lineIndex + 1 : undefined}
          data-clickable={onRowClick === undefined ? undefined : ""}
          data-open={isOpen ? "" : undefined}
          onClick={(event) => {
            extra?.onClick?.(event);
            openRow(event);
          }}
          data-uir-value={rowId}
          data-uir-line={lineIndex}
          data-below={belowFrom}
          data-stripe={stripe}
        >
          {movesRows ? (
            <TableCell {...controlProps(place++)}>
              <DragHandle
                name={name}
                t={t}
                disabled={rowsRest}
                className="uir-data-table__handle"
              />
            </TableCell>
          ) : null}
          {hasDetails ? (
            <TableCell {...controlProps(place++)}>
              {hasDetail ? (
                <IconButton
                  size="sm"
                  variant="ghost"
                  tone="neutral"
                  aria-label={t("dataTable.expandRow", { row: name })}
                  aria-expanded={isOpen}
                  aria-controls={isOpen ? detailId : undefined}
                  className="uir-data-table__expand"
                  onClick={() =>
                    setExpanded(
                      isOpen ? expanded.filter((other) => other !== rowId) : [...expanded, rowId]
                    )
                  }
                >
                  {glyph("chevron-end", "uir-data-table__chevron")}
                </IconButton>
              ) : null}
            </TableCell>
          ) : null}
          {selects ? (
            <TableCell
              {...controlProps(place++)}
              onClickCapture={(event) => {
                withShift.current = event.shiftKey;
              }}
            >
              <Checkbox
                size="sm"
                aria-label={t("dataTable.selectRow", { row: name })}
                checked={isSelected}
                disabled={!canSelect(row)}
                onCheckedChange={(on) => toggleRow(rowId, on)}
              />
            </TableCell>
          ) : null}
          {placed.map(renderCell)}
          {hasActions ? (
            <TableCell {...actionProps}>
              {actionItems.length > 0 ? (
                <MenuButton
                  label={t("dataTable.rowActions", { row: name })}
                  icon={glyph("more")}
                  items={() => actionItems}
                />
              ) : null}
            </TableCell>
          ) : null}
        </TableRow>
        {belowFrom === undefined ? null : (
          <TableRow
            className="uir-data-table__below-row"
            selected={isSelected}
            data-below={belowFrom}
            data-clickable={onRowClick === undefined ? undefined : ""}
            data-stripe={stripe}
            onClick={openRow}
          >
            <TableCell
              colSpan={columnCount}
              className={cx("uir-data-table__below", classNames?.below)}
            >
              <dl className="uir-data-table__values">
                {below.map((column) => (
                  <div
                    key={column.id}
                    className="uir-data-table__value"
                    data-show-below={column.hideBelow}
                  >
                    <dt>{column.header}</dt>
                    <dd>{contentOf(column)}</dd>
                  </div>
                ))}
              </dl>
            </TableCell>
          </TableRow>
        )}
        {isOpen ? (
          <TableRow className="uir-data-table__detail-row" id={detailId}>
            <TableCell
              colSpan={columnCount}
              className={cx("uir-data-table__detail", classNames?.detail)}
            >
              {detail}
            </TableCell>
          </TableRow>
        ) : null}
      </Fragment>
    );
  };

  /* ---- Above the table ---------------------------------------------------- */

  const bulk =
    typeof selectionActions === "function" ? selectionActions(selected) : selectionActions;
  const showBulk = isRenderable(bulk) && selected.length > 0;
  const canChooseMore =
    here.length > 0 && chosenHere === here.length && chosenIn(everywhere) < everywhere.length;

  const [menuOpen, setMenuOpen] = useState(false);
  const menuAnchor = useRef<HTMLButtonElement>(null);
  /* A table needs one column, and rows without their name cannot be told apart. */
  const canHide = (column: DataTableColumn<Row>): boolean =>
    column.hideable !== false && column !== nameColumn;
  const toggleColumn = (columnId: string): void =>
    setHiddenColumns(
      hiddenColumns.includes(columnId)
        ? hiddenColumns.filter((other) => other !== columnId)
        : [...hiddenColumns, columnId]
    );
  const columnItems: MenuEntry[] = [
    ...allColumns.map((column) => {
      const isShown = !hiddenColumns.includes(column.id);
      return {
        id: column.id,
        label: nameOfColumn(column),
        role: "menuitemcheckbox" as const,
        checked: isShown,
        disabled: isShown && !canHide(column),
        closeOnSelect: false,
        onSelect: () => toggleColumn(column.id),
      };
    }),
    { type: "separator" as const },
    {
      id: "uir-all",
      label: t("dataTable.showAllColumns"),
      disabled: hiddenColumns.length === 0,
      closeOnSelect: false,
      onSelect: () => setHiddenColumns([]),
    },
  ];
  const sizeItems = (): MenuEntry[] =>
    (["md", "sm"] as const).map((option) => ({
      id: option,
      label: t(`dataTable.rowSize${capitalize(option)}`),
      role: "menuitemradio" as const,
      checked: size === option,
      closeOnSelect: true,
      onSelect: () => view.setSize(option),
    }));

  const noMatch = (
    <EmptyState
      size="sm"
      title={t("dataTable.noMatch")}
      titleAs="p"
      actions={
        <Button size="sm" variant="outline" tone="neutral" onClick={clearFilters}>
          {t("dataTable.clearFilters")}
        </Button>
      }
    />
  );
  const hasFooter = columns.some((column) => column.footer !== undefined);

  const renderHeading = (at: PlacedColumn<Row>, index: number): ReactNode => {
    const { column, pin } = at;
    const sort = sortOf(column);
    const name = nameOfColumn(column);
    const own = cellProps(at, index);
    const items = headerMenu
      ? headingItems({
          column,
          pin,
          pinned: view.pinnedColumns,
          sort,
          isGrouped: groupBy.includes(column.id),
          canHide: canHide(column),
          onSort: (direction) => sortBy(column, direction, false),
          onPin: view.setPinnedColumns,
          onGroup: () => {
            view.setGroupBy(
              groupBy.includes(column.id)
                ? groupBy.filter((other) => other !== column.id)
                : [...groupBy, column.id]
            );
            setPage(0);
          },
          onHide: () => toggleColumn(column.id),
          t,
        })
      : [];
    const place = sorts.length > 1 && sort !== undefined ? sorts.indexOf(sort) + 1 : null;
    return (
      <TableCell
        {...own}
        key={column.id}
        style={{ ...own.style, ...widthOf(column) }}
        sortDirection={sort?.direction ?? false}
        data-uir-value={column.id}
        data-resizable={resizableColumns ? "" : undefined}
      >
        {movesColumns ? <DragHandle name={name} t={t} className="uir-data-table__handle" /> : null}
        {column.sortable === true ? (
          <TableSortLabel
            active={sort !== undefined}
            direction={sort?.direction ?? column.firstDirection ?? "asc"}
            onClick={(event) => press(column, event.shiftKey)}
          >
            {column.header}
          </TableSortLabel>
        ) : (
          column.header
        )}
        {place === null ? null : (
          <span className="uir-data-table__sort-place">
            <span aria-hidden="true">{place}</span>
            <span className="uir-visually-hidden">{t("dataTable.sortPlace", { place })}</span>
          </span>
        )}
        {column.filter === undefined && column.renderFilter === undefined ? null : (
          <ColumnFilter
            column={column}
            name={name}
            value={filters[column.id]}
            onChange={(value) => setFilter(column.id, value)}
            options={choicesOf(column)}
            t={t}
            locale={locale}
          />
        )}
        {items.length > 0 ? (
          <MenuButton
            label={t("dataTable.columnMenu", { column: name })}
            icon={glyph("more")}
            items={() => items}
            className="uir-data-table__filter-button"
          />
        ) : null}
        {resizableColumns && column.resizable !== false ? (
          <ResizeHandle
            id={column.id}
            name={name}
            width={widths[column.id]}
            minWidth={column.minWidth}
            onResize={setWidths}
            t={t}
          />
        ) : null}
      </TableCell>
    );
  };

  /** One cell for each control at the start of a row that is not a row of data. */
  const renderControls = (contents: readonly (ReactNode | false)[]): ReactNode =>
    contents
      .filter((content) => content !== false)
      .map((content, place) => (
        <TableCell key={place} {...controlProps(place)}>
          {content}
        </TableCell>
      ));
  const hidden = (text: string): ReactNode => <span className="uir-visually-hidden">{text}</span>;

  return (
    <div
      {...rest}
      ref={attachRoot}
      className={cx("uir-data-table", classNames?.root, className)}
      data-loading={loading ? "" : undefined}
      data-size={size}
      data-narrow={isCards ? "cards" : undefined}
    >
      <TableToolbar
        title={title}
        titleAs={titleAs}
        titleId={titleId}
        description={description}
        actions={actions}
        search={searchable ? search : null}
        onSearch={(next) => {
          view.setSearch(next);
          setPage(0);
        }}
        sizeMenu={sizeMenu ? sizeItems : null}
        onExport={
          exportFileName === undefined
            ? null
            : () =>
                downloadCsv(
                  exportFileName,
                  toCsv(
                    flat(sorted).map((entry) => entry.row),
                    placedAll.map(({ column }) => column)
                  )
                )
        }
        columnMenu={
          columnMenu ? (
            <>
              <Button
                ref={menuAnchor}
                size="sm"
                variant="outline"
                tone="neutral"
                startIcon={glyph("columns")}
                aria-haspopup="menu"
                aria-expanded={menuOpen}
                className="uir-data-table__columns"
                onClick={() => setMenuOpen(!menuOpen)}
              >
                {t("dataTable.columns")}
              </Button>
              <Menu
                label={t("dataTable.columns")}
                items={columnItems}
                anchor={menuAnchor}
                open={menuOpen}
                onOpenChange={setMenuOpen}
              />
            </>
          ) : null
        }
        selection={
          showBulk ? (
            <>
              <Text as="span" className="uir-data-table__count">
                {t("dataTable.selected", { count: selected.length })}
              </Text>
              {canChooseMore ? (
                <Button
                  size="sm"
                  variant="ghost"
                  tone="primary"
                  onClick={() => toggleMany(everywhere, true)}
                >
                  {t("dataTable.selectEvery", {
                    count: numberFormat(locale).format(everywhere.length),
                  })}
                </Button>
              ) : null}
              <Button size="sm" variant="ghost" tone="neutral" onClick={() => setSelected([])}>
                {t("dataTable.clearSelection")}
              </Button>
              {bulk}
            </>
          ) : null
        }
        classNames={classNames}
        t={t}
      />

      {showFilters && active.length > 0 ? (
        <ActiveFilters
          filters={active.map(({ column, value }) => ({
            id: column.id,
            column: nameOfColumn(column),
            words: wordsFor(value, choicesOf(column), t, locale),
          }))}
          onRemove={(columnId) => setFilter(columnId, undefined)}
          onClear={() => {
            setFilters({});
            setPage(0);
          }}
          className={classNames?.filters}
          t={t}
        />
      ) : null}

      <div className="uir-data-table__frame">
        {loading && !waiting ? (
          <Loader size="sm" label={t("dataTable.loading")} className="uir-data-table__loader" />
        ) : null}
        <TableContainer
          maxHeight={maxHeight}
          label={maxHeight === undefined ? undefined : (label ?? t("dataTable.region"))}
          className={cx("uir-data-table__container", classNames?.container)}
          data-virtual={virtualized ? "" : undefined}
        >
          <Table
            ref={tableRef}
            size={size}
            striped={striped && !stripesByLine}
            hover={hover || onRowClick !== undefined}
            bordered={bordered}
            stickyHeader={maxHeight !== undefined}
            role={navigates ? "grid" : isCards ? "table" : undefined}
            aria-label={label}
            aria-labelledby={label === undefined && hasTitle ? titleId : undefined}
            aria-busy={loading || undefined}
            aria-rowcount={virtualized ? headRows + lines.length : undefined}
            aria-multiselectable={navigates && selectionMode === "multiple" ? true : undefined}
            className={cx("uir-data-table__table", classNames?.table)}
            data-fixed={isFixed ? "" : undefined}
            style={isFixed ? { minInlineSize: `${tableWidth ?? 0}px` } : undefined}
            onKeyDown={navigation.onKeyDown}
            onFocus={navigation.onFocus}
            onBlur={navigation.onBlur}
          >
            <TableHead
              ref={headRef}
              className={cx("uir-data-table__head", classNames?.head)}
              onPointerDown={columnOrder.onPointerDown}
              onKeyDown={columnOrder.onKeyDown}
            >
              {columnGroups === undefined ? null : (
                <TableRow className="uir-data-table__group-heads">
                  {renderControls(Array.from({ length: controlCount }, () => null))}
                  {spansOf(placed, columnGroups).map(({ key, group, span, pin, from }) => (
                    <TableCell
                      key={key}
                      colSpan={span}
                      scope={group === undefined ? undefined : "colgroup"}
                      as={group === undefined ? "td" : "th"}
                      align="center"
                      className={cx("uir-data-table__column-group", classNames?.["column-group"])}
                      data-empty={group === undefined ? "" : undefined}
                      {...inGrid}
                      {...pinProps(pin, controlCount + (pin === "end" ? from + span - 1 : from))}
                    >
                      {group?.header}
                    </TableCell>
                  ))}
                  {hasActions ? <TableCell {...actionProps} /> : null}
                </TableRow>
              )}
              <TableRow data-second={headRows > 1 ? "" : undefined}>
                {renderControls([
                  movesRows && hidden(t("reorder.heading")),
                  hasDetails && hidden(t("dataTable.details")),
                  selects &&
                    (selectionMode === "multiple" ? (
                      <Checkbox
                        size="sm"
                        aria-label={t("dataTable.selectAll")}
                        checked={here.length > 0 && chosenHere === here.length}
                        indeterminate={chosenHere > 0 && chosenHere < here.length}
                        disabled={here.length === 0}
                        onCheckedChange={(on) => toggleMany(here, on)}
                      />
                    ) : (
                      hidden(t("dataTable.selection"))
                    )),
                ])}
                {placed.map(renderHeading)}
                {hasActions ? (
                  <TableCell {...actionProps}>{hidden(t("dataTable.actions"))}</TableCell>
                ) : null}
              </TableRow>
            </TableHead>
            <TableBody
              ref={bodyRef}
              aria-hidden={waiting || undefined}
              onPointerDown={onBodyPointerDown}
              onClick={onCellEdit === undefined ? undefined : onBodyClick}
              onKeyDown={rowOrder.onKeyDown}
            >
              {waiting
                ? Array.from({ length: placeholderCount }, (_, index) => (
                    <TableRow key={index}>
                      {Array.from({ length: columnCount }, (_unused, cell) => (
                        <TableCell key={cell}>
                          <Skeleton />
                        </TableCell>
                      ))}
                    </TableRow>
                  ))
                : hasRows
                  ? virtual.items.map((item) => {
                      if (item.kind === "space") {
                        return (
                          <tr key={item.key} aria-hidden="true" className="uir-data-table__space">
                            <td colSpan={columnCount} style={{ blockSize: `${item.height}px` }} />
                          </tr>
                        );
                      }
                      const line = lines[item.index];
                      if (line === undefined) return null;
                      return line.kind === "group"
                        ? renderGroup(line, item.index)
                        : renderRow(line, item.index);
                    })
                  : null}
              {canLoad && hasRows ? (
                <TableRow ref={moreRef} className="uir-data-table__more-row">
                  <TableCell
                    colSpan={columnCount}
                    className={cx("uir-data-table__more", classNames?.more)}
                  >
                    <div className="uir-data-table__more-line">
                      <Text as="span" className="uir-data-table__footer-text">
                        {loadedOf(rows.length)}
                      </Text>
                      <Button
                        size="sm"
                        variant="outline"
                        tone="neutral"
                        loading={loadingMore}
                        onClick={onLoadMore}
                      >
                        {t("common.loadMore")}
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ) : null}
              {waiting || hasRows ? null : (
                <TableRow className="uir-data-table__empty-row">
                  <TableCell
                    colSpan={columnCount}
                    className={cx("uir-data-table__empty", classNames?.empty)}
                  >
                    <div className="uir-data-table__message">
                      {hasError
                        ? error
                        : isFiltered && rows.length > 0
                          ? noMatch
                          : (empty ?? (
                              <EmptyState size="sm" title={t("dataTable.empty")} titleAs="p" />
                            ))}
                    </div>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
            {hasFooter && hasRows ? (
              <TableFoot>
                <TableRow>
                  {renderControls(Array.from({ length: controlCount }, () => null))}
                  {placed.map((at, index) => {
                    const { footer } = at.column;
                    return (
                      <TableCell {...cellProps(at, index)} key={at.column.id}>
                        {isCards && footer !== undefined ? (
                          <span className="uir-data-table__card-label" aria-hidden="true">
                            {at.column.header}
                          </span>
                        ) : null}
                        {typeof footer === "function"
                          ? footer(filtered.map((entry) => entry.row))
                          : footer}
                      </TableCell>
                    );
                  })}
                  {hasActions ? <TableCell {...actionProps} /> : null}
                </TableRow>
              </TableFoot>
            ) : null}
          </Table>
        </TableContainer>
      </div>

      {/* In the page from the start, so that a change in it is read out. */}
      <span className="uir-visually-hidden" role="status">
        {waiting
          ? t("dataTable.loading")
          : !hasRows && !hasError && !loading && (isFiltered || empty === undefined)
            ? t(isFiltered && rows.length > 0 ? "dataTable.noMatch" : "dataTable.empty")
            : ""}
      </span>

      {paged && total > 0 && !hasError ? (
        <TablePages
          id={id}
          page={page}
          pageCount={pageCount}
          pageSize={pageSize}
          pageSizeOptions={pageSizeOptions}
          total={total}
          onPage={setPage}
          onPageSize={view.setPageSize}
          paginationProps={paginationProps}
          classNames={classNames}
          messages={messages}
          locale={locale}
          t={t}
        />
      ) : null}
    </div>
  );
}

/**
 * A table from columns and rows, with sorting, selection, pages, row details, and loading and empty
 * states.
 *
 * **Use when** people look through records and act on them: orders, users, transactions.
 *
 * **Use instead:** `Table` and its parts for a layout this does not cover, `List` for one column.
 *
 * **Note:** it sorts and pages the `rows` it has. When a server does that, set `sortMode="server"` and
 * `rowCount`, and pass one page of rows. Keep `columns` outside the component or in `useMemo`.
 *
 * @example
 * ```tsx
 * import { DataTable } from "uireload/components/data-table";
 *
 * const orders = [
 *   { id: "1001", customer: "Asha Rao", total: 2400 },
 *   { id: "1002", customer: "Vikram Shah", total: 860 },
 * ];
 *
 * <DataTable
 *   title="Orders"
 *   rows={orders}
 *   columns={[
 *     { id: "customer", header: "Customer", sortable: true },
 *     { id: "total", header: "Total", align: "end", sortable: true },
 *   ]}
 *   defaultSort={{ id: "total", direction: "desc" }}
 *   selectionMode="multiple"
 *   defaultPageSize={10}
 * />;
 * ```
 */
export const DataTable = forwardRef(DataTableInner) as unknown as DataTableComponent;
DataTable.displayName = "DataTable";
