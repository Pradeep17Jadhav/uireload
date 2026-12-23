import { useMemo, useState } from "react";
import type { Meta, StoryObj } from "@storybook/react";

import { Button } from "uireload/components/button";
import { Chip } from "uireload/components/chip";
import {
  DataTable,
  type DataTableColumn,
  type DataTableProps,
  type DataTableSort,
} from "uireload/components/data-table";
import { EmptyState } from "uireload/components/empty-state";
import { SearchField } from "uireload/components/search-field";

interface Order {
  id: string;
  customer: string;
  city: string;
  placed: string;
  status: "Paid" | "Due" | "Late";
  total: number;
}

const NAMES = [
  "Asha Rao",
  "Vikram Shah",
  "Mei Tanaka",
  "Lena Fischer",
  "Tom Okafor",
  "Sofía Marín",
];
const CITIES = ["Pune", "Delhi", "Osaka", "Berlin", "Lagos", "Madrid"];
const STATUSES = ["Paid", "Due", "Late"] as const;

const ORDERS: Order[] = Array.from({ length: 48 }, (_, index) => ({
  id: String(1001 + index),
  customer: NAMES[(index * 5) % 6] as string,
  city: CITIES[(index * 5) % 6] as string,
  placed: new Date(Date.UTC(2026, 2, 28 - (index % 27))).toISOString().slice(0, 10),
  status: STATUSES[(index * 7) % 3] as Order["status"],
  total: 420 + ((index * 737) % 9000),
}));

const money = (value: number): string => `₹${value.toLocaleString("en-IN")}`;
const TONE = { Paid: "success", Due: "warning", Late: "danger" } as const;

const COLUMNS: DataTableColumn<Order>[] = [
  { id: "id", header: "Order", sortable: true, width: "6rem" },
  { id: "customer", header: "Customer", sortable: true },
  { id: "city", header: "City", sortable: true, hideBelow: "sm" },
  { id: "placed", header: "Placed", sortable: true, hideBelow: "sm" },
  {
    id: "status",
    header: "Status",
    sortable: true,
    cell: (order) => (
      <Chip size="sm" tone={TONE[order.status]}>
        {order.status}
      </Chip>
    ),
  },
  {
    id: "total",
    header: "Total",
    align: "end",
    sortable: true,
    firstDirection: "desc",
    cell: (order) => money(order.total),
  },
];

function OrdersTable(props: Partial<DataTableProps<Order>>) {
  return (
    <DataTable<Order>
      title="Orders"
      description="Everything placed in March"
      columns={COLUMNS}
      rows={ORDERS}
      locale="en-IN"
      {...props}
    />
  );
}

const meta = {
  title: "Secondary components/DataTable",
  component: OrdersTable,
  args: { defaultPageSize: 8, defaultSort: { id: "total", direction: "desc" } },
  argTypes: {
    columns: { control: false },
    rows: { control: false },
    size: { control: "inline-radio", options: ["sm", "md"] },
    selectionMode: { control: "inline-radio", options: ["none", "single", "multiple"] },
  },
} satisfies Meta<typeof OrdersTable>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Columns and rows in; sorting and pages come with it. */
export const Default: Story = {};

/** Rows to select, and what to do with them in the place of the heading. */
export const Selection: Story = {
  args: {
    selectionMode: "multiple",
    defaultSelected: ["1006", "1012"],
    pageSizeOptions: [8, 16, 48],
    selectionActions: (ids) => (
      <Button size="sm" tone="danger">
        Delete {ids.length}
      </Button>
    ),
  },
};

/** A filter of your own above the table. */
export const WithSearch: Story = {
  render: function Render(args) {
    const [query, setQuery] = useState("");
    const rows = useMemo(
      () => ORDERS.filter((order) => order.customer.toLowerCase().includes(query.toLowerCase())),
      [query]
    );
    return (
      <OrdersTable
        {...args}
        rows={rows}
        actions={
          <SearchField placeholder="Search customers" value={query} onValueChange={setQuery} />
        }
        empty={
          <EmptyState
            size="sm"
            title="No orders found"
            description="Try another name."
            actions={<Button onClick={() => setQuery("")}>Clear search</Button>}
          />
        }
      />
    );
  },
};

/** A second line of detail under a row, a total, and rows that can be clicked. */
export const Details: Story = {
  args: {
    defaultPageSize: 5,
    defaultExpanded: ["1013"],
    renderDetail: (order) => `Delivered to ${order.customer} in ${order.city}.`,
    onRowClick: () => undefined,
    columns: COLUMNS.map((column) =>
      column.id === "total"
        ? {
            ...column,
            footer: (rows: readonly Order[]) =>
              money(rows.reduce((sum, order) => sum + order.total, 0)),
          }
        : column.id === "id"
          ? { ...column, footer: "Total" }
          : column
    ),
  },
};

/** The first load, a later one, nothing to show, and a failure. */
export const States: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "2rem" }}>
      <OrdersTable {...args} title="First load" rows={[]} loading loadingRows={3} />
      <OrdersTable {...args} title="Loading more" defaultPageSize={3} loading />
      <OrdersTable {...args} title="Nothing yet" rows={[]} />
      <OrdersTable
        {...args}
        title="Failed"
        error={
          <EmptyState
            size="sm"
            tone="danger"
            title="Could not load"
            actions={<Button>Retry</Button>}
          />
        }
      />
    </div>
  ),
};

/** `sortMode="server"` with `rowCount`: the table asks, and you fetch one page. */
export const FromAServer: Story = {
  render: function Render(args) {
    const [page, setPage] = useState(0);
    const [sort, setSort] = useState<DataTableSort | null>({ id: "id", direction: "asc" });
    /* Stands in for a request. */
    const rows = useMemo(() => {
      const flip = sort?.direction === "desc" ? -1 : 1;
      const key = (sort?.id ?? "id") as keyof Order;
      return [...ORDERS]
        .sort((a, b) => (a[key] > b[key] ? flip : -flip))
        .slice(page * 6, (page + 1) * 6);
    }, [page, sort]);
    return (
      <OrdersTable
        {...args}
        rows={rows}
        rowCount={ORDERS.length}
        sortMode="server"
        sort={sort}
        onSortChange={setSort}
        pageSize={6}
        page={page}
        onPageChange={setPage}
      />
    );
  },
};

/** Dense, striped, with headings that stay in view. */
export const Dense: Story = {
  args: {
    defaultPageSize: undefined,
    size: "sm",
    striped: true,
    bordered: true,
    maxHeight: 320,
    stickyFirstColumn: true,
  },
};

/** Right to left in the high contrast scheme. */
export const HighContrastRtl: Story = {
  ...Selection,
  globals: { scheme: "high-contrast", direction: "rtl" },
};

/** In a narrow space, the columns that do not fit move under their row. */
export const NarrowColumns: Story = {
  args: { narrowColumns: "below", rows: ORDERS.slice(0, 4), title: "Orders on a phone" },
  decorators: [
    (Story) => (
      <div style={{ maxInlineSize: "24rem" }}>
        <Story />
      </div>
    ),
  ],
};

/** Rows and columns are moved by their handles, with a pointer or the arrow keys. */
export const Reorderable: Story = {
  args: { defaultSort: null },
  render: function Reorderable(args) {
    const [rows, setRows] = useState(ORDERS.slice(0, 5));
    const [columns, setColumns] = useState(COLUMNS);
    return (
      <DataTable
        {...args}
        title="Order of work"
        rows={rows}
        columns={columns}
        onRowsReorder={(ids) => setRows(ids.flatMap((id) => rows.filter((row) => row.id === id)))}
        onColumnsReorder={(ids) =>
          setColumns(ids.flatMap((id) => columns.filter((column) => column.id === id)))
        }
      />
    );
  },
};

const FILTERABLE: DataTableColumn<Order>[] = COLUMNS.map((column) =>
  column.id === "customer"
    ? { ...column, filter: "text", hideable: false }
    : column.id === "city" || column.id === "status"
      ? { ...column, filter: "select" }
      : column.id === "placed"
        ? { ...column, filter: "date" }
        : column.id === "total"
          ? { ...column, filter: "number" }
          : column
);

/** `filter` puts a filter in the head of a column: text, a choice, a number or a date from and to. */
export const Filters: Story = {
  args: { columns: FILTERABLE, pageSize: 8, defaultFilters: { status: ["Paid", "Late"] } },
};

/** `columnMenu` lets people hide columns, and `resizableColumns` lets them pull each one wider. */
export const ColumnMenuAndWidths: Story = {
  args: {
    columns: FILTERABLE,
    rows: ORDERS.slice(0, 6),
    columnMenu: true,
    resizableColumns: true,
    defaultHiddenColumns: ["placed"],
  },
};

/** `onLoadMore` adds rows instead of pages, with a button or, with `loadMore="scroll"`, near the end. */
export const LoadMore: Story = {
  args: { loadMore: "scroll", maxHeight: 340, defaultPageSize: undefined },
  render: function LoadMore(args) {
    const [count, setCount] = useState(12);
    const [loading, setLoading] = useState(false);
    const more = () => {
      setLoading(true);
      setTimeout(() => {
        setCount((now) => now + 12);
        setLoading(false);
      }, 900);
    };
    return (
      <OrdersTable
        {...args}
        rows={ORDERS.slice(0, count)}
        loadingMore={loading}
        onLoadMore={count < ORDERS.length ? more : undefined}
      />
    );
  },
};
