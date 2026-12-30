import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import {
  DataTable,
  type DataTableColumn,
  type DataTableProps,
  type DataTableSort,
} from "uireload/components/data-table";
import { sortEntries } from "./sort";

interface Order {
  id: string;
  customer: string;
  total: number | null;
}

const ROWS: Order[] = [
  { id: "1", customer: "Mei", total: 20 },
  { id: "2", customer: "Asha", total: 100 },
  { id: "3", customer: "Tom", total: null },
  { id: "4", customer: "Émile", total: 3 },
];
const COLUMNS: DataTableColumn<Order>[] = [
  { id: "customer", header: "Customer", sortable: true },
  { id: "total", header: "Total", sortable: true, firstDirection: "desc", align: "end" },
];

const setup = (props: Partial<DataTableProps<Order>> = {}) =>
  render(<DataTable label="Orders" rows={ROWS} columns={COLUMNS} {...props} />);
const shown = () => screen.queryAllByRole("rowheader").map((cell) => cell.textContent);
const heading = (name: string) => screen.getByRole("button", { name });

/** The rows in order, without the entries around them. */
const sortRows = <Row,>(
  rows: readonly Row[],
  columns: readonly DataTableColumn<Row>[],
  sort: DataTableSort,
  locale: string
): Row[] =>
  sortEntries(
    rows.map((row) => ({ row })),
    columns,
    [sort],
    locale
  ).map((entry) => entry.row);

describe("sorting", () => {
  const sorted = (id: string, direction: "asc" | "desc") =>
    sortRows(ROWS, COLUMNS, { id, direction }, "en").map((row) => row.id);

  it("orders text by language and numbers by size, with missing values last", () => {
    expect(sorted("customer", "asc")).toEqual(["2", "4", "1", "3"]);
    expect(sorted("total", "asc")).toEqual(["4", "1", "2", "3"]);
    expect(sorted("total", "desc")).toEqual(["2", "1", "4", "3"]);
  });

  it("takes a comparison and leaves unknown columns alone", () => {
    const columns = [
      { ...COLUMNS[0], compare: (a: Order, b: Order) => Number(a.id) - Number(b.id) },
    ];
    expect(
      sortRows(
        ROWS,
        columns as DataTableColumn<Order>[],
        { id: "customer", direction: "desc" },
        "en"
      )
        .map((row) => row.id)
        .join("")
    ).toBe("4321");
    expect(sortRows(ROWS, COLUMNS, { id: "gone", direction: "asc" }, "en")).toEqual(ROWS);
  });
});

describe("DataTable", () => {
  it("draws rows and names them by their first column", () => {
    setup();
    expect(screen.getByRole("table", { name: "Orders" })).toBeInTheDocument();
    expect(shown()).toEqual(["Mei", "Asha", "Tom", "Émile"]);
  });

  it("sorts in three steps and says which way", async () => {
    const onSortChange = vi.fn();
    setup({ onSortChange });
    await userEvent.click(heading("Total"));
    expect(shown()).toEqual(["Asha", "Mei", "Émile", "Tom"]);
    expect(screen.getByRole("columnheader", { name: "Total" })).toHaveAttribute(
      "aria-sort",
      "descending"
    );
    await userEvent.click(heading("Total"));
    expect(shown()).toEqual(["Émile", "Mei", "Asha", "Tom"]);
    await userEvent.click(heading("Total"));
    expect(onSortChange).toHaveBeenLastCalledWith(null);
    expect(shown()).toEqual(["Mei", "Asha", "Tom", "Émile"]);
  });

  it("leaves the order to a server", async () => {
    const onSortChange = vi.fn();
    setup({ sortMode: "server", onSortChange });
    await userEvent.click(heading("Customer"));
    expect(onSortChange).toHaveBeenCalledWith({ id: "customer", direction: "asc" });
    expect(shown()[0]).toBe("Mei");
  });

  it("pages, and goes back a page when rows disappear", () => {
    const { rerender } = setup({ defaultPageSize: 2, defaultPage: 1 });
    expect(shown()).toEqual(["Tom", "Émile"]);
    expect(screen.getByText("3 to 4 of 4")).toBeInTheDocument();
    rerender(
      <DataTable
        label="Orders"
        rows={ROWS.slice(0, 1)}
        columns={COLUMNS}
        defaultPageSize={2}
        defaultPage={1}
      />
    );
    expect(shown()).toEqual(["Mei"]);
  });

  it("takes one page from a server", async () => {
    const onPageChange = vi.fn();
    setup({ rows: ROWS.slice(0, 2), rowCount: 10, defaultPageSize: 2, onPageChange });
    expect(screen.getByText("1 to 2 of 10")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: /next/i }));
    expect(onPageChange).toHaveBeenCalledWith(1);
    expect(shown()).toEqual(["Mei", "Asha"]);
  });

  it("selects rows, a page at a time, and keeps the rest", async () => {
    const onSelectedChange = vi.fn();
    setup({
      selectionMode: "multiple",
      defaultPageSize: 2,
      defaultSelected: ["4"],
      onSelectedChange,
      selectionActions: (ids) => <button>Delete {ids.length}</button>,
    });
    const all = screen.getByRole("checkbox", { name: "Select all rows" });
    await userEvent.click(all);
    expect(onSelectedChange).toHaveBeenLastCalledWith(["4", "1", "2"]);
    expect(screen.getByRole("button", { name: "Delete 3" })).toBeInTheDocument();
    await userEvent.click(screen.getByRole("checkbox", { name: "Select row Mei" }));
    expect(onSelectedChange).toHaveBeenLastCalledWith(["4", "2"]);
    expect((all as HTMLInputElement).indeterminate).toBe(true);
    await userEvent.click(screen.getByRole("button", { name: "Clear" }));
    expect(onSelectedChange).toHaveBeenLastCalledWith([]);
  });

  it("keeps one row in single mode, and none that may not be chosen", async () => {
    const onSelectedChange = vi.fn();
    setup({
      selectionMode: "single",
      onSelectedChange,
      isRowSelectable: (row) => row.id !== "3",
    });
    expect(screen.queryByRole("checkbox", { name: "Select all rows" })).toBeNull();
    await userEvent.click(screen.getByRole("checkbox", { name: "Select row Mei" }));
    await userEvent.click(screen.getByRole("checkbox", { name: "Select row Asha" }));
    expect(onSelectedChange).toHaveBeenLastCalledWith(["2"]);
    expect(screen.getByRole("checkbox", { name: "Select row Tom" })).toBeDisabled();
  });

  it("opens a row from the mouse and the keyboard, but not from a control in it", async () => {
    const onRowClick = vi.fn();
    setup({ onRowClick, selectionMode: "multiple" });
    await userEvent.click(screen.getByText("100"));
    expect(onRowClick).toHaveBeenLastCalledWith(ROWS[1]);
    screen.getByRole("button", { name: "Tom" }).focus();
    await userEvent.keyboard("{Enter}");
    expect(onRowClick).toHaveBeenLastCalledWith(ROWS[2]);
    expect(onRowClick).toHaveBeenCalledTimes(2);
    await userEvent.click(screen.getByRole("checkbox", { name: "Select row Mei" }));
    expect(onRowClick).toHaveBeenCalledTimes(2);
  });

  it("opens the detail of a row that has one", async () => {
    setup({ renderDetail: (row) => (row.id === "3" ? null : `About ${row.customer}`) });
    const button = screen.getByRole("button", { name: "Show details of row Mei" });
    expect(screen.queryByRole("button", { name: "Show details of row Tom" })).toBeNull();
    await userEvent.click(button);
    expect(button).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByText("About Mei")).toBeInTheDocument();
  });

  it("tells loading, empty and failed apart", () => {
    const { container, rerender } = setup({ rows: [], loading: true, loadingRows: 3 });
    const status = () => container.querySelector(":scope > .uir-data-table > [role=status]");
    expect(screen.getByRole("table")).toHaveAttribute("aria-busy", "true");
    expect(container.querySelectorAll("tbody tr")).toHaveLength(3);
    expect(status()).toHaveTextContent("Loading rows");
    rerender(<DataTable label="Orders" rows={[]} columns={COLUMNS} />);
    expect(within(screen.getByRole("table")).getByText("Nothing to show")).toBeInTheDocument();
    rerender(<DataTable label="Orders" rows={ROWS} columns={COLUMNS} error="Could not load" />);
    expect(screen.getByText("Could not load")).toBeInTheDocument();
    expect(shown()).toEqual([]);
  });

  it("adds up every row in the footer and hides columns", () => {
    setup({
      defaultPageSize: 1,
      hiddenColumns: ["customer"],
      columns: [
        COLUMNS[0] as DataTableColumn<Order>,
        {
          ...(COLUMNS[1] as DataTableColumn<Order>),
          footer: (rows) => rows.reduce((sum, row) => sum + (row.total ?? 0), 0),
        },
      ],
    });
    expect(screen.getByText("123")).toBeInTheDocument();
    expect(screen.queryByText("Customer")).toBeNull();
  });
});

describe("DataTable: ids, sorting and page sizes", () => {
  type Item = { id: string; name: string; size: string | number };
  const ITEMS: Item[] = [
    { id: "a b", name: "One", size: "n/a" },
    { id: "c d", name: "Two", size: 10 },
    { id: "e f", name: "Three", size: 9 },
  ];
  const COLS: DataTableColumn<Item>[] = [
    { id: "name", header: "Name" },
    { id: "size", header: "Size", sortable: true },
  ];

  it("points at the details of a row whose id has a space", () => {
    render(
      <DataTable
        label="Files"
        columns={COLS}
        rows={ITEMS}
        getRowId={(row) => row.id}
        renderDetail={(row) => `About ${row.name}`}
        defaultExpanded={["a b"]}
      />
    );
    const button = screen.getAllByRole("button", { expanded: true })[0] as HTMLElement;
    const target = document.getElementById(button.getAttribute("aria-controls") ?? "");
    expect(target).toHaveTextContent("About One");
  });

  it("orders a column that mixes text and numbers", () => {
    const sorted = sortRows(ITEMS, COLS, { id: "size", direction: "asc" }, "en");
    expect(sorted.map((row) => row.size)).toEqual([9, 10, "n/a"]);
  });

  it("offers the current page size even when the options leave it out", () => {
    render(
      <DataTable
        label="Files"
        columns={COLS}
        rows={ITEMS}
        getRowId={(row) => row.id}
        defaultPageSize={2}
        pageSizeOptions={[5, 10]}
      />
    );
    expect(screen.getByRole("button", { name: "Rows per page" })).toHaveTextContent("2");
  });
});

describe("DataTable filters", () => {
  const FILTERED: DataTableColumn<Order>[] = [
    { id: "customer", header: "Customer", filter: "text" },
    { id: "total", header: "Total", filter: "number" },
  ];
  const open = (name: string) =>
    userEvent.click(screen.getByRole("button", { name: `Filter ${name}` }));

  it("filters by text, says so over the table, and takes it off again", async () => {
    const onFiltersChange = vi.fn();
    setup({ columns: FILTERED, onFiltersChange });
    await open("Customer");
    const field = await screen.findByRole("textbox", { name: "Contains" });
    expect(field).toHaveFocus();
    await userEvent.type(field, "emi");
    expect(shown()).toEqual(["Émile"]);
    expect(onFiltersChange).toHaveBeenLastCalledWith({ customer: "emi" });
    await userEvent.keyboard("{Escape}");
    await userEvent.click(screen.getByRole("button", { name: "Clear filters" }));
    expect(shown()).toHaveLength(4);
  });

  it("filters numbers from and to, and leaves out what has none", () => {
    setup({ columns: FILTERED, defaultFilters: { total: { from: 3, to: 20 } } });
    expect(shown()).toEqual(["Mei", "Émile"]);
  });

  it("offers the values there are, and filters by several", async () => {
    setup({
      columns: [
        { id: "customer", header: "Customer", filter: "select" },
        { id: "total", header: "Total" },
      ],
    });
    await open("Customer");
    await userEvent.click(await screen.findByRole("checkbox", { name: "Tom" }));
    await userEvent.click(screen.getByRole("checkbox", { name: "Mei" }));
    expect(shown()).toEqual(["Mei", "Tom"]);
  });

  it("leaves the work to a server, and takes a test of the app's own", () => {
    const { unmount } = setup({
      columns: FILTERED,
      filters: { customer: "zzz" },
      filterMode: "server",
    });
    expect(shown()).toHaveLength(4);
    unmount();
    setup({
      columns: [
        {
          id: "customer",
          header: "Customer",
          filter: "text",
          filterWith: (row, value) => row.id === value,
        },
      ],
      filters: { customer: "3" },
    });
    expect(shown()).toEqual(["Tom"]);
  });
});

describe("DataTable columns and more rows", () => {
  it("hides and shows columns from a menu, but never the first", async () => {
    const onHiddenColumnsChange = vi.fn();
    setup({ columnMenu: true, onHiddenColumnsChange });
    await userEvent.click(screen.getByRole("button", { name: "Columns" }));
    expect(await screen.findByRole("menuitemcheckbox", { name: "Customer" })).toHaveAttribute(
      "aria-disabled",
      "true"
    );
    await userEvent.click(screen.getByRole("menuitemcheckbox", { name: "Total" }));
    expect(onHiddenColumnsChange).toHaveBeenLastCalledWith(["total"]);
    expect(screen.queryByRole("columnheader", { name: /Total/ })).toBeNull();
  });

  it("changes the width of a column with the arrow keys", async () => {
    const onColumnWidthsChange = vi.fn();
    setup({
      resizableColumns: true,
      defaultColumnWidths: { customer: 200 },
      onColumnWidthsChange,
    });
    const handle = screen.getByRole("separator", { name: "Width of Customer" });
    expect(handle).toHaveAttribute("aria-valuenow", "200");
    handle.focus();
    await userEvent.keyboard("{ArrowRight}");
    const widths = onColumnWidthsChange.mock.lastCall?.[0] as Record<string, number>;
    expect(widths["customer"]).toBeGreaterThan(200);
  });

  it("asks for more rows, and says how many there are", async () => {
    const onLoadMore = vi.fn();
    const { rerender } = setup({ onLoadMore });
    expect(screen.getByText("Rows shown: 4")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Load more" }));
    expect(onLoadMore).toHaveBeenCalledTimes(1);
    rerender(<DataTable label="Orders" rows={ROWS} columns={COLUMNS} />);
    expect(screen.queryByRole("button", { name: "Load more" })).toBeNull();
  });
});

describe("DataTable: a date that is not one", () => {
  it("leaves the cell empty", () => {
    render(
      <DataTable
        label="Orders"
        rows={[{ id: "1", at: new Date("nonsense") }]}
        columns={[{ id: "at", header: "At", value: (row: { at: Date }) => row.at }]}
      />
    );
    expect(screen.queryByText("Invalid Date")).not.toBeInTheDocument();
  });
});
