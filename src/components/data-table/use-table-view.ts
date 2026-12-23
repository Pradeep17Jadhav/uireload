/** What the user can set on a table: each part on its own, or all of it as one `view`. */

import { useEffect, useRef } from "react";
import { useControllableState } from "../../internal";
import type { DataTableProps, DataTableSort, DataTableView } from "./data-table.types";

type Full = { [Key in keyof DataTableView]-?: NonNullable<DataTableView[Key]> };

const EMPTY: Omit<Full, "pageSize"> = {
  sorts: [],
  filters: {},
  search: "",
  hiddenColumns: [],
  pinnedColumns: {},
  columnWidths: {},
  groupBy: [],
  size: "md",
};

export function useTableView<Row>(props: DataTableProps<Row>) {
  const { view, onViewChange } = props;
  const defaultPageSize = props.defaultPageSize ?? props.pageSizeOptions?.[0] ?? 0;
  const empty: Full = { ...EMPTY, pageSize: defaultPageSize };

  /* A `view` says everything: what it leaves out is not set, and not "up to the table". */
  const held = <Key extends keyof Full>(key: Key, own: Full[Key] | undefined) =>
    own ?? (view === undefined ? undefined : ((view[key] as Full[Key] | undefined) ?? empty[key]));

  /* Two parts can change in one step, so the second has to know about the first. */
  const latest = useRef<DataTableView>(empty);
  const change = (patch: DataTableView): void => {
    latest.current = { ...latest.current, ...patch };
    onViewChange?.(latest.current);
  };

  const given = (sort: DataTableSort | null | undefined): readonly DataTableSort[] | undefined =>
    sort === undefined ? undefined : sort === null ? EMPTY.sorts : [sort];
  /* A new list for the same `sort` would sort the rows again on every render. */
  const sortKey = props.sort === undefined ? undefined : JSON.stringify(props.sort);
  const sortList = useRef<{
    key: string | undefined;
    list: readonly DataTableSort[] | undefined;
  }>({ key: undefined, list: undefined });
  if (sortList.current.key !== sortKey) {
    sortList.current = { key: sortKey, list: given(props.sort) };
  }

  const [sorts, setSorts] = useControllableState<readonly DataTableSort[]>({
    value: held("sorts", props.sorts ?? sortList.current.list),
    defaultValue: props.defaultSorts ?? given(props.defaultSort) ?? EMPTY.sorts,
    onChange: (next) => {
      props.onSortsChange?.([...next]);
      props.onSortChange?.(next[0] ?? null);
      change({ sorts: next });
    },
  });
  const [filters, setFilters] = useControllableState({
    value: held("filters", props.filters),
    defaultValue: props.defaultFilters ?? EMPTY.filters,
    onChange: (next) => {
      props.onFiltersChange?.(next);
      change({ filters: next });
    },
  });
  const [search, setSearch] = useControllableState<string>({
    value: held("search", props.search),
    defaultValue: props.defaultSearch ?? "",
    onChange: (next) => {
      props.onSearchChange?.(next);
      change({ search: next });
    },
  });
  const [hiddenColumns, setHiddenColumns] = useControllableState<readonly string[]>({
    value: held("hiddenColumns", props.hiddenColumns),
    defaultValue: props.defaultHiddenColumns ?? EMPTY.hiddenColumns,
    onChange: (next) => {
      props.onHiddenColumnsChange?.([...next]);
      change({ hiddenColumns: next });
    },
  });
  const [pinnedColumns, setPinnedColumns] = useControllableState({
    value: held("pinnedColumns", props.pinnedColumns),
    defaultValue: props.defaultPinnedColumns ?? EMPTY.pinnedColumns,
    onChange: (next) => {
      props.onPinnedColumnsChange?.(next);
      change({ pinnedColumns: next });
    },
  });
  const [widths, setWidths] = useControllableState<Readonly<Record<string, number>>>({
    value: held("columnWidths", props.columnWidths),
    defaultValue: props.defaultColumnWidths ?? EMPTY.columnWidths,
    onChange: (next) => {
      props.onColumnWidthsChange?.({ ...next });
      change({ columnWidths: next });
    },
  });
  const [groupBy, setGroupBy] = useControllableState<readonly string[]>({
    value: held("groupBy", props.groupBy),
    defaultValue: props.defaultGroupBy ?? EMPTY.groupBy,
    onChange: (next) => {
      props.onGroupByChange?.([...next]);
      change({ groupBy: next });
    },
  });
  const [size, setSize] = useControllableState<"sm" | "md">({
    value: held("size", props.size),
    defaultValue: props.defaultSize ?? EMPTY.size,
    onChange: (next) => {
      props.onSizeChange?.(next);
      change({ size: next });
    },
  });
  const [pageSize, setPageSize] = useControllableState<number>({
    value: held("pageSize", props.pageSize),
    defaultValue: defaultPageSize,
    onChange: (next) => {
      props.onPageSizeChange?.(next);
      change({ pageSize: next });
    },
  });

  useEffect(() => {
    latest.current = {
      sorts,
      filters,
      search,
      hiddenColumns,
      pinnedColumns,
      columnWidths: widths,
      groupBy,
      size,
      pageSize,
    };
  });

  return {
    sorts,
    setSorts,
    filters,
    setFilters,
    search,
    setSearch,
    hiddenColumns,
    setHiddenColumns,
    pinnedColumns,
    setPinnedColumns,
    widths,
    setWidths,
    groupBy,
    setGroupBy,
    size,
    setSize,
    pageSize,
    setPageSize,
  };
}
