/**
 * DataTable: columns and rows in, a working table out. Built on `Table`, `Checkbox`, `Pagination`,
 * `Select`, `EmptyState`, `Skeleton`, `Loader`, `IconButton`, `Link`, `Button`, `Menu`, `Chip`, `Text` and,
 * for the filters, the fields.
 */

import {
  forwardRef,
  Fragment,
  useMemo,
  type CSSProperties,
  type ForwardedRef,
  type MouseEvent,
  type ReactNode,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { announce } from "../../announce";
import {
  cssLength,
  cx,
  glyph,
  idPart,
  isRenderable,
  useTranslator,
  useControllableState,
  useDefaultProps,
  useSafeId,
  useLocale,
  DragHandle,
  useAutoLoad,
  useReorder,
} from "../../internal";
import { Button } from "../button";
import { Checkbox } from "../checkbox";
import { Chip } from "../chip";
import { EmptyState } from "../empty-state";
import { IconButton } from "../icon-button";
import { Link } from "../link";
import { Loader } from "../loader";
import { Menu, type MenuEntry } from "../menu";
import { Pagination } from "../pagination";
import { Select } from "../select";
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
import { ColumnFilter, wordsFor } from "./column-filter";
import { ResizeHandle } from "./column-resize";
import { choiceOf, filterRows, isSet } from "./filter";
import { sortRows, valueOf } from "./sort";
import type {
  DataTableColumn,
  DataTableComponent,
  DataTableFilterOption,
  DataTableFilters,
  DataTableFilterValue,
  DataTableProps,
  DataTableSort,
  DataTableValue,
} from "./data-table.types";

function defaultRowId(row: unknown, index: number): string {
  const id =
    typeof row === "object" && row !== null ? (row as Record<string, unknown>)["id"] : undefined;
  return typeof id === "string" || typeof id === "number" ? String(id) : String(index);
}

function asText(value: DataTableValue, locale: string | undefined): string {
  if (typeof value === "number") return value.toLocaleString(locale);
  if (value instanceof Date) return value.toLocaleDateString(locale);
  if (typeof value === "boolean") return String(value);
  return value ?? "";
}

/** A control inside a row does its own job; the row must not react to it as well. */
function isControl(event: MouseEvent<HTMLElement>): boolean {
  const control =
    event.target instanceof Element
      ? event.target.closest("a, button, input, select, textarea, label, [role='button']")
      : null;
  return control !== null && event.currentTarget.contains(control);
}

function DataTableInner<Row>(inProps: DataTableProps<Row>, ref: ForwardedRef<HTMLDivElement>) {
  const {
    columns: allColumns,
    rows,
    getRowId = defaultRowId,
    label,
    title,
    description,
    actions,
    titleAs = "h2",
    sort: sortProp,
    defaultSort = null,
    onSortChange,
    sortMode = "client",
    selectionMode = "none",
    selected: selectedProp,
    defaultSelected = [],
    onSelectedChange,
    isRowSelectable,
    selectionActions,
    pageSize: pageSizeProp,
    defaultPageSize,
    onPageSizeChange,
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
    getRowProps,
    hiddenColumns: hiddenProp,
    defaultHiddenColumns = [],
    onHiddenColumnsChange,
    columnMenu = false,
    resizableColumns = false,
    columnWidths,
    defaultColumnWidths = {},
    onColumnWidthsChange,
    filters: filtersProp,
    defaultFilters = {},
    onFiltersChange,
    filterMode = "client",
    showFilters = true,
    onLoadMore,
    loadingMore = false,
    loadMore = "button",
    narrowColumns = "hide",
    onRowsReorder,
    onColumnsReorder,
    size = "md",
    striped = false,
    hover = false,
    bordered = false,
    maxHeight,
    stickyFirstColumn = false,
    locale: localeProp,
    messages,
    className,
    classNames,
    ...rest
  } = useDefaultProps("DataTable", inProps);
  const locale = useLocale(localeProp);
  const t = useTranslator(messages, locale);
  const id = useSafeId("uir-data-table");

  const [sort, setSort] = useControllableState<DataTableSort | null>({
    value: sortProp,
    defaultValue: defaultSort,
    onChange: onSortChange,
  });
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
  const [pageSize, setPageSize] = useControllableState<number>({
    value: pageSizeProp,
    defaultValue: defaultPageSize ?? pageSizeOptions?.[0] ?? 0,
    onChange: onPageSizeChange,
  });
  const [wantedPage, setPage] = useControllableState<number>({
    value: pageProp,
    defaultValue: defaultPage,
    onChange: onPageChange,
  });

  const [hiddenColumns, setHiddenColumns] = useControllableState<readonly string[]>({
    value: hiddenProp,
    defaultValue: defaultHiddenColumns,
    onChange: (next) => onHiddenColumnsChange?.([...next]),
  });
  const [widths, setWidths] = useControllableState<Readonly<Record<string, number>>>({
    value: columnWidths,
    defaultValue: defaultColumnWidths,
    onChange: (next) => onColumnWidthsChange?.({ ...next }),
  });
  const [filters, setFilters] = useControllableState<DataTableFilters>({
    value: filtersProp,
    defaultValue: defaultFilters,
    onChange: onFiltersChange,
  });

  const columns = allColumns.filter((column) => !hiddenColumns.includes(column.id));
  const nameColumn = columns.find((column) => column.rowHeader === true) ?? columns[0];

  /*
   * The id is worked out before sorting, so that a row known by its position keeps its identity, and
   * with it its selection, when the order changes.
   */
  const identified = useMemo(
    () => rows.map((row, index) => ({ row, id: getRowId(row, index) })),
    [getRowId, rows]
  );
  const written = useCallback((value: DataTableValue) => asText(value, locale), [locale]);
  const filtered = useMemo(
    () =>
      filterMode === "server" ? identified : filterRows(identified, allColumns, filters, written),
    [allColumns, filterMode, filters, identified, written]
  );
  const sorted = useMemo(() => {
    if (sortMode === "server") return filtered;
    const onEntry = allColumns.map((column) => ({
      ...column,
      value: (entry: { row: Row }) => valueOf(entry.row, column),
      compare:
        column.compare === undefined
          ? undefined
          : (a: { row: Row }, b: { row: Row }) => column.compare?.(a.row, b.row) ?? 0,
    })) as unknown as DataTableColumn<{ row: Row; id: string }>[];
    return sortRows(filtered, onEntry, sort, locale);
  }, [allColumns, filtered, locale, sort, sortMode]);

  const paged = pageSize > 0;
  const total = rowCount ?? filtered.length;
  const pageCount = paged ? Math.max(1, Math.ceil(total / pageSize)) : 1;
  /* Fewer rows than before, after a filter or a delete, can leave the page past the end. */
  const page = Math.min(Math.max(0, wantedPage), pageCount - 1);
  const onServer = rowCount !== undefined;
  const shown = paged && !onServer ? sorted.slice(page * pageSize, (page + 1) * pageSize) : sorted;

  const press = (column: DataTableColumn<Row>): void => {
    const first = column.firstDirection ?? "asc";
    const second = first === "asc" ? "desc" : "asc";
    if (sort?.id !== column.id) setSort({ id: column.id, direction: first });
    else if (sort.direction === first) setSort({ id: column.id, direction: second });
    else setSort(null);
    setPage(0);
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
  const isFiltered = active.length > 0;
  /* The values that are there, each once. All rows, so that a choice does not go when another is made. */
  const choices = useMemo(() => {
    const found = new Map<string, readonly DataTableFilterOption[]>();
    for (const column of allColumns) {
      if (column.filter !== "select") continue;
      if (column.filterOptions !== undefined) {
        found.set(column.id, column.filterOptions);
        continue;
      }
      const values = new Map<string, string>();
      for (const row of rows) {
        const value = valueOf(row, column);
        const choice = choiceOf(value);
        if (!values.has(choice)) values.set(choice, written(value) || t("dataTable.blank"));
      }
      const order = new Intl.Collator(locale, { numeric: true, sensitivity: "base" });
      found.set(
        column.id,
        [...values]
          .map(([value, label]) => ({ value, label }))
          .sort((a, b) => order.compare(a.label, b.label))
      );
    }
    return found;
  }, [allColumns, locale, rows, t, written]);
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
      ? t("dataTable.loaded", { count: count.toLocaleString(locale) })
      : t("dataTable.loadedOf", {
          count: count.toLocaleString(locale),
          total: rowCount.toLocaleString(locale),
        });
  const wasLoading = useRef(false);
  useEffect(() => {
    if (wasLoading.current && !loadingMore) announce(loadedOf(rows.length));
    wasLoading.current = loadingMore;
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only when loading ends
  }, [loadingMore]);

  /* ---- Selection -------------------------------------------------------- */

  const selects = selectionMode !== "none";
  const chosen = new Set(selected);
  const canSelect = (row: Row): boolean => isRowSelectable?.(row) ?? true;
  const here = shown.filter((entry) => canSelect(entry.row)).map((entry) => entry.id);
  const chosenHere = here.filter((entry) => chosen.has(entry)).length;
  const toggleRow = (rowId: string, on: boolean): void => {
    if (selectionMode === "single") setSelected(on ? [rowId] : []);
    else setSelected(on ? [...selected, rowId] : selected.filter((other) => other !== rowId));
  };
  const toggleAll = (on: boolean): void => {
    const page = new Set(here);
    const elsewhere = selected.filter((entry) => !page.has(entry));
    setSelected(on ? [...elsewhere, ...here] : elsewhere);
  };

  /* ---- Moving rows and columns ------------------------------------------- */

  const bodyRef = useRef<HTMLTableSectionElement>(null);
  const headRef = useRef<HTMLTableSectionElement>(null);
  const movesRows = onRowsReorder !== undefined;
  const movesColumns = onColumnsReorder !== undefined;
  const nameOfRow = (row: Row, index: number): string => {
    const nameValue = nameColumn === undefined ? undefined : valueOf(row, nameColumn);
    return isRenderable(nameValue)
      ? asText(nameValue, locale)
      : String((paged ? page * pageSize : 0) + index + 1);
  };
  const nameOfColumn = (column: DataTableColumn<Row> | undefined): string =>
    column?.textValue ?? (typeof column?.header === "string" ? column.header : (column?.id ?? ""));

  const rowOrder = useReorder({
    enabled: movesRows && sort === null && !isFiltered,
    container: bodyRef,
    items: ".uir-data-table__row",
    handle: "[data-uir-handle]",
    axis: "block",
    offset: paged ? page * pageSize : 0,
    total,
    onMove: (order) => {
      /* The page in its new order, in the place it has among all rows. */
      const ids = identified.map((entry) => entry.id);
      const start = ids.indexOf(shown[0]?.id ?? "");
      onRowsReorder?.([...ids.slice(0, start), ...order, ...ids.slice(start + order.length)]);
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

  /* ---- What fills the body ---------------------------------------------- */

  const hasDetails = renderDetail !== undefined;
  const columnCount =
    columns.length + (movesRows ? 1 : 0) + (selects ? 1 : 0) + (hasDetails ? 1 : 0);
  const below =
    narrowColumns === "below" ? columns.filter((column) => column.hideBelow !== undefined) : [];
  /* The row under a row is there as soon as the first of its values is. */
  const belowFrom = (["lg", "md", "sm"] as const).find((size) =>
    below.some((column) => column.hideBelow === size)
  );
  const hasError = isRenderable(error);
  const waiting = loading && rows.length === 0 && !hasError;
  const placeholderCount = loadingRows ?? (paged ? Math.min(pageSize, 10) : 5);
  const hasRows = !hasError && shown.length > 0;

  const hasTitle = isRenderable(title);
  const titleId = `${id}-title`;
  const bulk =
    typeof selectionActions === "function" ? selectionActions(selected) : selectionActions;
  const showBulk = isRenderable(bulk) && selected.length > 0;
  const hasHeading = hasTitle || isRenderable(description) || isRenderable(actions) || columnMenu;

  const [menuOpen, setMenuOpen] = useState(false);
  const menuAnchor = useRef<HTMLButtonElement>(null);
  /* A table needs one column, and rows without their name cannot be told apart. */
  const canHide = (column: DataTableColumn<Row>): boolean =>
    column.hideable !== false && column !== nameColumn;
  const menuItems: MenuEntry[] = [
    ...allColumns.map((column) => {
      const isShown = !hiddenColumns.includes(column.id);
      return {
        id: column.id,
        label: nameOfColumn(column),
        role: "menuitemcheckbox" as const,
        checked: isShown,
        disabled: isShown && !canHide(column),
        closeOnSelect: false,
        onSelect: () =>
          setHiddenColumns(
            isShown
              ? [...hiddenColumns, column.id]
              : hiddenColumns.filter((other) => other !== column.id)
          ),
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

  /* ---- Widths ------------------------------------------------------------- */

  const isFixed = Object.keys(widths).length > 0;
  const lastColumn = columns.at(-1);
  const tableWidth = isFixed
    ? columns.reduce((sum, column) => sum + (widths[column.id] ?? 0), 0)
    : undefined;

  const cellStyle = (column: DataTableColumn<Row>): CSSProperties | undefined => {
    /* The last column takes what is left, so that the table always fills its frame. */
    if (isFixed && column === lastColumn) return undefined;
    const own = widths[column.id];
    if (own !== undefined) return { inlineSize: `${own}px` };
    if (column.width === undefined && column.minWidth === undefined) return undefined;
    return { inlineSize: cssLength(column.width), minInlineSize: cssLength(column.minWidth) };
  };
  const cellProps = (column: DataTableColumn<Row>, index: number) => ({
    align: column.align,
    className: cx("uir-data-table__cell", classNames?.cell),
    "data-hide-below": column.hideBelow,
    "data-sticky": stickyFirstColumn && index === 0 ? "" : undefined,
  });

  const renderRow = (entry: { row: Row; id: string }, index: number): ReactNode => {
    const { row, id: rowId } = entry;
    const isSelected = chosen.has(rowId);
    const detail = renderDetail?.(row);
    const hasDetail = isRenderable(detail);
    const isOpen = hasDetail && expanded.includes(rowId);
    const detailId = `${id}-detail-${idPart(rowId)}`;
    /* What the buttons of this row are called: the row's own name when it is text, else its number. */
    const name = nameOfRow(row, index);
    const contentOf = (column: DataTableColumn<Row>): ReactNode =>
      column.cell === undefined ? asText(valueOf(row, column), locale) : column.cell(row, index);
    const openRow = (event: MouseEvent<HTMLTableRowElement>): void => {
      if (onRowClick !== undefined && !event.defaultPrevented && !isControl(event)) onRowClick(row);
    };
    const extra = getRowProps?.(row, index);
    return (
      <Fragment key={rowId}>
        <TableRow
          {...extra}
          selected={isSelected}
          className={cx("uir-data-table__row", classNames?.row, extra?.className)}
          data-clickable={onRowClick === undefined ? undefined : ""}
          data-open={isOpen ? "" : undefined}
          onClick={(event) => {
            extra?.onClick?.(event);
            openRow(event);
          }}
          data-uir-value={rowId}
          data-below={belowFrom}
          data-stripe={striped && belowFrom !== undefined && index % 2 === 1 ? "" : undefined}
        >
          {movesRows ? (
            <TableCell padding="checkbox" className="uir-data-table__control">
              <DragHandle
                name={name}
                t={t}
                disabled={sort !== null || isFiltered}
                className="uir-data-table__handle"
              />
            </TableCell>
          ) : null}
          {hasDetails ? (
            <TableCell padding="checkbox" className="uir-data-table__control">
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
                  {glyph("chevron-end")}
                </IconButton>
              ) : null}
            </TableCell>
          ) : null}
          {selects ? (
            <TableCell padding="checkbox" className="uir-data-table__control">
              <Checkbox
                size="sm"
                aria-label={t("dataTable.selectRow", { row: name })}
                checked={isSelected}
                disabled={!canSelect(row)}
                onCheckedChange={(on) => toggleRow(rowId, on)}
              />
            </TableCell>
          ) : null}
          {columns.map((column, columnIndex) => {
            const isName = column === nameColumn;
            const content = contentOf(column);
            return (
              <TableCell
                {...cellProps(column, columnIndex)}
                key={column.id}
                as={isName ? "th" : "td"}
                scope={isName ? "row" : undefined}
                noWrap={column.noWrap}
              >
                {isName && onRowClick !== undefined ? (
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
                )}
              </TableCell>
            );
          })}
        </TableRow>
        {belowFrom === undefined ? null : (
          <TableRow
            className="uir-data-table__below-row"
            selected={isSelected}
            data-below={belowFrom}
            data-clickable={onRowClick === undefined ? undefined : ""}
            data-stripe={striped && index % 2 === 1 ? "" : undefined}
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

  const noMatch = (
    <EmptyState
      size="sm"
      title={t("dataTable.noMatch")}
      titleAs="p"
      actions={
        <Button size="sm" variant="outline" tone="neutral" onClick={() => setFilters({})}>
          {t("dataTable.clearFilters")}
        </Button>
      }
    />
  );
  const hasFooter = columns.some((column) => column.footer !== undefined);
  const from = page * pageSize + 1;
  const to = Math.min(total, (page + 1) * pageSize);

  return (
    <div
      {...rest}
      ref={ref}
      className={cx("uir-data-table", classNames?.root, className)}
      data-loading={loading ? "" : undefined}
      data-size={size}
    >
      {hasHeading || showBulk ? (
        <div className={cx("uir-data-table__header", classNames?.header)}>
          {/* Hidden and not removed: the table takes its name from the title. */}
          <div
            className={cx("uir-data-table__heading", classNames?.heading)}
            hidden={showBulk || !(hasTitle || isRenderable(description))}
          >
            {hasTitle ? (
              <Text
                as={titleAs}
                variant="h4"
                id={titleId}
                className={cx("uir-data-table__title", classNames?.title)}
              >
                {title}
              </Text>
            ) : null}
            {isRenderable(description) ? (
              <Text
                as="div"
                tone="muted"
                className={cx("uir-data-table__description", classNames?.description)}
              >
                {description}
              </Text>
            ) : null}
          </div>
          {showBulk ? (
            <div className={cx("uir-data-table__selection", classNames?.selection)}>
              <Text as="span" className="uir-data-table__count">
                {t("dataTable.selected", { count: selected.length })}
              </Text>
              <Button size="sm" variant="ghost" tone="neutral" onClick={() => setSelected([])}>
                {t("dataTable.clearSelection")}
              </Button>
              {bulk}
            </div>
          ) : isRenderable(actions) || columnMenu ? (
            <div className={cx("uir-data-table__actions", classNames?.actions)}>
              {actions}
              {columnMenu ? (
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
                    items={menuItems}
                    anchor={menuAnchor}
                    open={menuOpen}
                    onOpenChange={setMenuOpen}
                  />
                </>
              ) : null}
            </div>
          ) : null}
        </div>
      ) : null}

      {showFilters && isFiltered ? (
        <div
          role="group"
          aria-label={t("dataTable.filters")}
          className={cx("uir-data-table__filters", classNames?.filters)}
        >
          {active.map(({ column, value }) => (
            <Chip
              key={column.id}
              size="sm"
              intent="remove"
              tone="primary"
              removeLabel={t("dataTable.removeFilter", { column: nameOfColumn(column) })}
              onRemove={() => setFilter(column.id, undefined)}
            >
              {t("dataTable.filterActive", {
                column: nameOfColumn(column),
                value: wordsFor(value, choicesOf(column), t, locale),
              })}
            </Chip>
          ))}
          <Button
            size="sm"
            variant="ghost"
            tone="neutral"
            onClick={() => {
              setFilters({});
              setPage(0);
            }}
          >
            {t("dataTable.clearFilters")}
          </Button>
        </div>
      ) : null}

      <div className="uir-data-table__frame">
        {loading && !waiting ? (
          <Loader size="sm" label={t("dataTable.loading")} className="uir-data-table__loader" />
        ) : null}
        <TableContainer
          maxHeight={maxHeight}
          label={maxHeight === undefined ? undefined : (label ?? t("dataTable.region"))}
          className={cx("uir-data-table__container", classNames?.container)}
        >
          <Table
            size={size}
            /* With a row under each row, the stripes go by the pair. See `data-stripe`. */
            striped={striped && belowFrom === undefined}
            hover={hover || onRowClick !== undefined}
            bordered={bordered}
            stickyHeader={maxHeight !== undefined}
            aria-label={label}
            aria-labelledby={label === undefined && hasTitle ? titleId : undefined}
            aria-busy={loading || undefined}
            className={cx("uir-data-table__table", classNames?.table)}
            data-fixed={isFixed ? "" : undefined}
            style={isFixed ? { minInlineSize: `${tableWidth ?? 0}px` } : undefined}
          >
            <TableHead
              ref={headRef}
              className={cx("uir-data-table__head", classNames?.head)}
              onPointerDown={columnOrder.onPointerDown}
              onKeyDown={columnOrder.onKeyDown}
            >
              <TableRow>
                {movesRows ? (
                  <TableCell padding="checkbox" className="uir-data-table__control">
                    <span className="uir-visually-hidden">{t("reorder.heading")}</span>
                  </TableCell>
                ) : null}
                {hasDetails ? (
                  <TableCell padding="checkbox" className="uir-data-table__control">
                    <span className="uir-visually-hidden">{t("dataTable.details")}</span>
                  </TableCell>
                ) : null}
                {selects ? (
                  <TableCell padding="checkbox" className="uir-data-table__control">
                    {selectionMode === "multiple" ? (
                      <Checkbox
                        size="sm"
                        aria-label={t("dataTable.selectAll")}
                        checked={here.length > 0 && chosenHere === here.length}
                        indeterminate={chosenHere > 0 && chosenHere < here.length}
                        disabled={here.length === 0}
                        onCheckedChange={toggleAll}
                      />
                    ) : (
                      <span className="uir-visually-hidden">{t("dataTable.selection")}</span>
                    )}
                  </TableCell>
                ) : null}
                {columns.map((column, index) => {
                  const direction = sort?.id === column.id ? sort.direction : undefined;
                  return (
                    <TableCell
                      {...cellProps(column, index)}
                      key={column.id}
                      style={cellStyle(column)}
                      sortDirection={direction ?? false}
                      data-uir-value={column.id}
                      data-resizable={resizableColumns ? "" : undefined}
                    >
                      {movesColumns ? (
                        <DragHandle
                          name={nameOfColumn(column)}
                          t={t}
                          className="uir-data-table__handle"
                        />
                      ) : null}
                      {column.sortable === true ? (
                        <TableSortLabel
                          active={direction !== undefined}
                          direction={direction ?? column.firstDirection ?? "asc"}
                          onClick={() => press(column)}
                        >
                          {column.header}
                        </TableSortLabel>
                      ) : (
                        column.header
                      )}
                      {column.filter === undefined && column.renderFilter === undefined ? null : (
                        <ColumnFilter
                          column={column}
                          name={nameOfColumn(column)}
                          value={filters[column.id]}
                          onChange={(value) => setFilter(column.id, value)}
                          options={choicesOf(column)}
                          t={t}
                          locale={locale}
                        />
                      )}
                      {resizableColumns && column.resizable !== false ? (
                        <ResizeHandle
                          id={column.id}
                          name={nameOfColumn(column)}
                          width={widths[column.id]}
                          minWidth={column.minWidth}
                          onResize={setWidths}
                          t={t}
                        />
                      ) : null}
                    </TableCell>
                  );
                })}
              </TableRow>
            </TableHead>
            <TableBody
              ref={bodyRef}
              aria-hidden={waiting || undefined}
              onPointerDown={rowOrder.onPointerDown}
              onKeyDown={rowOrder.onKeyDown}
            >
              {waiting
                ? Array.from({ length: placeholderCount }, (_, index) => (
                    <TableRow key={index}>
                      {Array.from({ length: columnCount }, (_, cell) => (
                        <TableCell key={cell}>
                          <Skeleton />
                        </TableCell>
                      ))}
                    </TableRow>
                  ))
                : hasRows
                  ? shown.map(renderRow)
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
                    {hasError
                      ? error
                      : isFiltered && rows.length > 0
                        ? noMatch
                        : (empty ?? (
                            <EmptyState size="sm" title={t("dataTable.empty")} titleAs="p" />
                          ))}
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
            {hasFooter && hasRows ? (
              <TableFoot>
                <TableRow>
                  {movesRows ? (
                    <TableCell padding="checkbox" className="uir-data-table__control" />
                  ) : null}
                  {hasDetails ? (
                    <TableCell padding="checkbox" className="uir-data-table__control" />
                  ) : null}
                  {selects ? (
                    <TableCell padding="checkbox" className="uir-data-table__control" />
                  ) : null}
                  {columns.map((column, index) => (
                    <TableCell {...cellProps(column, index)} key={column.id}>
                      {typeof column.footer === "function"
                        ? column.footer(filtered.map((entry) => entry.row))
                        : column.footer}
                    </TableCell>
                  ))}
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
        <div className={cx("uir-data-table__footer", classNames?.footer)}>
          {pageSizeOptions !== undefined && pageSizeOptions.length > 0 ? (
            <div className={cx("uir-data-table__page-size", classNames?.["page-size"])}>
              <Text as="span" id={`${id}-page-size`} className="uir-data-table__footer-text">
                {t("dataTable.rowsPerPage")}
              </Text>
              <Select
                size="sm"
                aria-label={t("dataTable.rowsPerPage")}
                /* The current size is always a choice, or the list would show none as chosen. */
                options={(pageSizeOptions.includes(pageSize)
                  ? pageSizeOptions
                  : [...pageSizeOptions, pageSize].sort((a, b) => a - b)
                ).map((option) => ({
                  value: String(option),
                  label: String(option),
                }))}
                value={String(pageSize)}
                onValueChange={(next) => {
                  const nextSize = Number(next);
                  setPageSize(nextSize);
                  /* Stays on the row that was at the top. */
                  setPage(nextSize > 0 ? Math.floor((page * pageSize) / nextSize) : 0);
                }}
              />
            </div>
          ) : null}
          <Text
            as="span"
            className={cx(
              "uir-data-table__footer-text",
              "uir-data-table__range",
              classNames?.range
            )}
          >
            {t("dataTable.range", {
              from: from.toLocaleString(locale),
              to: to.toLocaleString(locale),
              total: total.toLocaleString(locale),
            })}
          </Text>
          <Pagination
            messages={messages}
            aria-label={t("dataTable.pages")}
            size="sm"
            {...paginationProps}
            page={page}
            pageCount={pageCount}
            onPageChange={setPage}
            className={cx("uir-data-table__pagination", classNames?.pagination)}
          />
        </div>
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
