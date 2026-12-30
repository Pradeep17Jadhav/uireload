import { type ComponentType, useMemo, useState } from "react";
import type { Meta, StoryObj } from "@storybook/react";

import { Button } from "uireload/components/button";
import { Chip } from "uireload/components/chip";
import {
  DataTable,
  type DataTableColumn,
  type DataTableProps,
  type DataTableSort,
  type DataTableView,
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
  component: DataTable as ComponentType<Partial<DataTableProps<Order>>>,
  render: (args) => <OrdersTable {...args} />,
  args: { defaultPageSize: 8, defaultSort: { id: "total", direction: "desc" } },
  argTypes: {
    columns: { control: false },
    rows: { control: false },
    size: { control: "inline-radio", options: ["sm", "md"] },
    selectionMode: { control: "inline-radio", options: ["none", "single", "multiple"] },
  },
} satisfies Meta<ComponentType<Partial<DataTableProps<Order>>>>;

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

/* ---- Tables that people work in all day ------------------------------------------------------------- */

interface Product {
  id: string;
  name: string;
  brand: string;
  category: string;
  status: "Approved" | "In review" | "Draft";
  price: number;
  stock: number;
  updated: string;
  owner: string;
}

const KINDS = ["Lamp", "Chair", "Desk", "Shelf", "Rug", "Mirror", "Clock", "Bench"];
const BRANDS = ["Aurora", "Boreal", "Cedar", "Dune"];
const STAGES = ["Approved", "In review", "Draft"] as const;
const STAGE_TONE = { Approved: "success", "In review": "info", Draft: "neutral" } as const;

const makeProducts = (length: number): Product[] =>
  Array.from({ length }, (_, index) => ({
    id: `P-${1000 + index}`,
    name: `${BRANDS[(index * 3) % 4]} ${KINDS[index % 8]} ${index + 1}`,
    brand: BRANDS[(index * 3) % 4] as string,
    category: index % 3 === 0 ? "Office" : index % 3 === 1 ? "Living room" : "Garden",
    status: STAGES[(index * 5) % 3] as Product["status"],
    price: 900 + ((index * 613) % 7200),
    stock: (index * 37) % 140,
    updated: new Date(Date.UTC(2026, 2, 28 - (index % 27))).toISOString().slice(0, 10),
    owner: NAMES[index % 6] as string,
  }));

const PRODUCT_COLUMNS: DataTableColumn<Product>[] = [
  { id: "name", header: "Product", sortable: true, filter: "text", editable: true, minWidth: 200 },
  {
    id: "brand",
    header: "Brand",
    sortable: true,
    groupable: true,
    filter: "select",
    minWidth: 110,
  },
  {
    id: "category",
    header: "Category",
    sortable: true,
    groupable: true,
    editable: true,
    filter: "select",
    minWidth: 130,
  },
  {
    id: "status",
    header: "Status",
    sortable: true,
    groupable: true,
    filter: "select",
    editable: true,
    minWidth: 120,
    cell: (product) => (
      <Chip size="sm" tone={STAGE_TONE[product.status]}>
        {product.status}
      </Chip>
    ),
  },
  {
    id: "price",
    header: "Price",
    align: "end",
    sortable: true,
    filter: "number",
    filterOperators: true,
    editable: true,
    aggregate: "average",
    minWidth: 110,
    validate: (value) =>
      typeof value === "number" && value > 0 ? null : "The price has to be more than 0",
  },
  {
    id: "stock",
    header: "Stock",
    align: "end",
    sortable: true,
    filter: "number",
    editable: true,
    aggregate: "sum",
    minWidth: 100,
  },
  {
    id: "updated",
    header: "Updated",
    sortable: true,
    filter: "date",
    editable: true,
    minWidth: 130,
  },
  { id: "owner", header: "Owner", sortable: true, groupable: true, minWidth: 140 },
];

function ProductTable({
  count = 40,
  ...props
}: Partial<DataTableProps<Product>> & { count?: number }) {
  const [rows, setRows] = useState(() => makeProducts(count));
  return (
    <DataTable<Product>
      title="Products"
      columns={PRODUCT_COLUMNS}
      rows={rows}
      locale="en-IN"
      onCellEdit={({ rowId, columnId, value }) =>
        setRows((all) => all.map((row) => (row.id === rowId ? { ...row, [columnId]: value } : row)))
      }
      {...props}
    />
  );
}

/** Everything a master data app asks for in one table: search, saved views, groups, pinned columns, editing, a menu for each row and heading, and a file to download. */
export const Workbench: Story = {
  render: function Workbench() {
    const [view, setView] = useState<DataTableView>({
      pinnedColumns: { start: ["name"] },
      pageSize: 10,
      sorts: [{ id: "price", direction: "desc" }],
    });
    return (
      <ProductTable
        view={view}
        onViewChange={setView}
        searchable
        multiSort
        headerMenu
        columnMenu
        sizeMenu
        resizableColumns
        exportFileName="products"
        selectionMode="multiple"
        selectionActions={<Button size="sm">Approve</Button>}
        pageSizeOptions={[10, 20, 40]}
        rowActions={(product) => [
          { id: "open", label: "Open" },
          { id: "copy", label: "Duplicate" },
          { type: "separator" },
          { id: "delete", label: "Delete", disabled: product.status === "Approved" },
        ]}
      />
    );
  },
};

/** Rows with equal values under one line, which counts them and sums them up. Groups go inside groups. */
export const Grouped: Story = {
  render: () => (
    <ProductTable
      count={18}
      defaultGroupBy={["brand", "status"]}
      headerMenu
      selectionMode="multiple"
      onCellEdit={undefined}
    />
  ),
};

/** Click a cell twice, or press Enter on it, or start typing. Enter saves and goes down, Tab goes on, and Escape leaves it. A price of 0 is refused. */
export const Editing: Story = {
  render: () => <ProductTable count={8} title="Click a cell twice to change it" />,
};

interface Folder {
  id: string;
  name: string;
  records: number;
  steward: string;
  inside?: Folder[];
}

const DOMAINS: Folder[] = [
  {
    id: "customer",
    name: "Customer",
    records: 48210,
    steward: "Asha Rao",
    inside: [
      {
        id: "person",
        name: "Person",
        records: 31880,
        steward: "Mei Tanaka",
        inside: [
          { id: "address", name: "Address", records: 40112, steward: "Tom Okafor" },
          { id: "consent", name: "Consent", records: 29004, steward: "Mei Tanaka" },
        ],
      },
      { id: "company", name: "Company", records: 16330, steward: "Lena Fischer" },
    ],
  },
  {
    id: "product",
    name: "Product",
    records: 9120,
    steward: "Vikram Shah",
    inside: [{ id: "material", name: "Material", records: 780, steward: "Vikram Shah" }],
  },
  { id: "supplier", name: "Supplier", records: 1260, steward: "Sofía Marín" },
];

/** Rows inside rows. A search shows what it finds together with the rows around it. */
export const RowsInRows: Story = {
  render: () => (
    <DataTable<Folder>
      title="Data domains"
      rows={DOMAINS}
      getSubRows={(row) => row.inside}
      defaultOpenRows={["customer", "person"]}
      searchable
      columns={[
        { id: "name", header: "Domain", sortable: true },
        { id: "records", header: "Records", align: "end", sortable: true },
        { id: "steward", header: "Steward", sortable: true },
      ]}
    />
  ),
};

/** Ten thousand rows. Only those in view are drawn. The arrow keys, Page Up and Down, and Ctrl with Home and End move from cell to cell. */
export const ThousandsOfRows: Story = {
  render: () => (
    <ProductTable
      count={10000}
      title="10,000 products"
      virtualized
      maxHeight={420}
      searchable
      striped
      size="sm"
      defaultPinnedColumns={{ start: ["name"] }}
    />
  ),
};

/** One heading over several columns, and columns that stay while the others scroll. */
export const GroupedHeadings: Story = {
  render: () => (
    <ProductTable
      count={12}
      onCellEdit={undefined}
      bordered
      maxHeight={360}
      defaultPinnedColumns={{ start: ["name"], end: ["owner"] }}
      columnGroups={[
        { id: "about", header: "About", columns: ["brand", "category", "status"] },
        { id: "numbers", header: "Numbers", columns: ["price", "stock"] },
      ]}
    />
  ),
};

/** On a phone, `narrowColumns="cards"` makes a card of every row, with all of its columns. */
export const Cards: Story = {
  render: () => (
    <div style={{ maxInlineSize: 380 }}>
      <ProductTable
        count={3}
        narrowColumns="cards"
        selectionMode="multiple"
        onCellEdit={undefined}
        rowActions={() => [{ id: "open", label: "Open" }]}
      />
    </div>
  ),
};
