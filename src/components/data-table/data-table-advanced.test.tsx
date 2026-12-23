import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";

import {
  DataTable,
  toCsv,
  type DataTableCellEdit,
  type DataTableColumn,
  type DataTableProps,
  type DataTableView,
} from "uireload/components/data-table";

interface Product {
  id: string;
  name: string;
  brand: string;
  status: string;
  price: number | null;
  active: boolean;
  parts?: Product[];
}

const product = (
  id: string,
  name: string,
  brand: string,
  status: string,
  price: number | null,
  parts?: Product[]
): Product => ({
  id,
  name,
  brand,
  status,
  price,
  active: true,
  ...(parts === undefined ? {} : { parts }),
});

const ROWS: Product[] = [
  product("1", "Lamp", "Aurora", "Live", 40),
  product("2", "Chair", "Boreal", "Draft", 120),
  product("3", "Desk", "Aurora", "Draft", 300),
  product("4", "Shelf", "Boreal", "Live", 80),
];
const COLUMNS: DataTableColumn<Product>[] = [
  { id: "name", header: "Name", sortable: true, editable: true },
  { id: "brand", header: "Brand", sortable: true, groupable: true },
  { id: "status", header: "Status", sortable: true, filter: "select", editable: true },
  {
    id: "price",
    header: "Price",
    sortable: true,
    align: "end",
    aggregate: "sum",
    editable: true,
    editor: "number",
    validate: (value) => (typeof value === "number" && value < 0 ? "Not below zero" : null),
  },
];

const setup = (props: Partial<DataTableProps<Product>> = {}) =>
  render(<DataTable label="Products" rows={ROWS} columns={COLUMNS} {...props} />);
const names = () =>
  [...document.querySelectorAll('.uir-data-table__row th[scope="row"]')].map(
    (cell) => cell.textContent
  );
const cell = (row: number, column: string) =>
  document.querySelector(
    `[data-uir-line="${row}"] [data-uir-column="${column}"]`
  ) as HTMLTableCellElement;

describe("sorting by several columns", () => {
  it("adds a column with Shift, numbers them, and drops back to one without it", async () => {
    const onSortsChange = vi.fn();
    const onSortChange = vi.fn();
    setup({ multiSort: true, onSortsChange, onSortChange });
    const user = userEvent.setup();
    await user.click(screen.getByRole("button", { name: "Brand" }));
    await user.keyboard("{Shift>}");
    await user.click(screen.getByRole("button", { name: "Price" }));
    await user.click(screen.getByRole("button", { name: "Price" }));
    await user.keyboard("{/Shift}");
    expect(names()).toEqual(["Desk", "Lamp", "Chair", "Shelf"]);
    expect(onSortsChange).toHaveBeenLastCalledWith([
      { id: "brand", direction: "asc" },
      { id: "price", direction: "desc" },
    ]);
    expect(onSortChange).toHaveBeenLastCalledWith({ id: "brand", direction: "asc" });
    expect(screen.getByText("sorted as number 2")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Name" }));
    expect(onSortsChange).toHaveBeenLastCalledWith([{ id: "name", direction: "asc" }]);
  });
});

describe("search and comparisons", () => {
  it("finds every word in any column, and says when nothing fits", async () => {
    setup({ searchable: true });
    const field = screen.getByRole("searchbox", { name: "Search the table" });
    await userEvent.type(field, "draft aur");
    expect(names()).toEqual(["Desk"]);
    await userEvent.type(field, "zzz");
    expect(screen.getByRole("status")).toHaveTextContent("No rows match the filters");
    await userEvent.click(screen.getByRole("button", { name: "Clear filters" }));
    expect(names()).toHaveLength(4);
    expect(field).toHaveValue("");
  });

  it.each([
    [{ operator: "startsWith", value: "s" }, ["Shelf"]],
    [{ operator: "endsWith", value: "k" }, ["Desk"]],
    [{ operator: "equals", value: "lamp" }, ["Lamp"]],
    [{ operator: "notContains", value: "a" }, ["Desk", "Shelf"]],
    [{ operator: "notEmpty" }, ["Lamp", "Chair", "Desk", "Shelf"]],
    [{ operator: "contains", value: " " }, ["Lamp", "Chair", "Desk", "Shelf"]],
  ] as const)("compares with %o", (name, expected) => {
    setup({ filters: { name } });
    expect(names()).toEqual(expected);
  });

  it("finds empty cells of a number column", () => {
    setup({
      rows: [...ROWS, product("5", "Rug", "Aurora", "Live", null)],
      filters: { price: { operator: "empty" } },
    });
    expect(names()).toEqual(["Rug"]);
    expect(screen.getByText("Price: Is empty")).toBeInTheDocument();
  });

  it("offers the comparisons in the panel", async () => {
    setup({
      columns: [{ id: "name", header: "Name", filter: "text", filterOperators: true }],
    });
    await userEvent.click(screen.getByRole("button", { name: "Filter Name" }));
    await userEvent.click(screen.getByRole("button", { name: /^How to compare Name/ }));
    await userEvent.click(screen.getByRole("option", { name: "Ends with" }));
    await userEvent.type(screen.getByRole("textbox", { name: "Name" }), "f");
    expect(names()).toEqual(["Shelf"]);
  });
});

describe("groups", () => {
  it("draws a line for each value, with what its rows add up to", async () => {
    setup({ defaultGroupBy: ["brand"] });
    const group = screen.getByRole("button", { name: /Aurora/ });
    const line = group.closest("tr") as HTMLElement;
    expect(line).toHaveTextContent("340");
    expect(group).toHaveAttribute("aria-expanded", "true");
    expect(names()).toEqual(["Lamp", "Desk", "Chair", "Shelf"]);
    await userEvent.click(group);
    expect(names()).toEqual(["Chair", "Shelf"]);
  });

  it("groups in groups, starts closed, and pages the outermost ones", async () => {
    setup({
      groupBy: ["brand", "status"],
      defaultGroupsOpen: false,
      defaultPageSize: 1,
    });
    expect(names()).toEqual([]);
    expect(screen.getAllByRole("rowheader")).toHaveLength(1);
    await userEvent.click(screen.getByRole("button", { name: /Aurora/ }));
    await userEvent.click(screen.getByRole("button", { name: /Draft/ }));
    expect(names()).toEqual(["Desk"]);
    expect(
      screen.getByText(/^1.*of 2$/, { selector: ".uir-data-table__range" })
    ).toBeInTheDocument();
  });

  it("selects a whole group", async () => {
    const onSelectedChange = vi.fn();
    setup({ defaultGroupBy: ["brand"], selectionMode: "multiple", onSelectedChange });
    await userEvent.click(screen.getByRole("checkbox", { name: "Select all rows of Boreal" }));
    expect(onSelectedChange).toHaveBeenLastCalledWith(["2", "4"]);
    await userEvent.click(screen.getByRole("checkbox", { name: "Select row Chair" }));
    expect(
      screen.getByRole("checkbox", { name: "Select all rows of Boreal" })
    ).toBePartiallyChecked();
  });

  it.each([
    ["average", "170"],
    ["min", "40"],
    ["max", "300"],
    ["count", "2"],
  ] as const)("sums up as %s", (aggregate, expected) => {
    setup({
      defaultGroupBy: ["brand"],
      columns: COLUMNS.map((column) => (column.id === "price" ? { ...column, aggregate } : column)),
    });
    const line = screen.getByRole("button", { name: /Aurora/ }).closest("tr") as HTMLElement;
    expect([...line.children].at(-1)).toHaveTextContent(expected);
  });
});

describe("rows in rows", () => {
  const tree = [
    product("a", "Office", "Aurora", "Live", 10, [
      product("b", "Desk", "Aurora", "Live", 30),
      product("c", "Chair", "Aurora", "Draft", 20),
    ]),
    product("d", "Garden", "Boreal", "Live", 5),
  ];
  const props = { rows: tree, getSubRows: (row: Product) => row.parts };

  it("opens a row, keeps the order inside it, and reports it", async () => {
    const onOpenRowsChange = vi.fn();
    setup({ ...props, defaultSort: { id: "price", direction: "asc" }, onOpenRowsChange });
    expect(names()).toEqual(["Garden", "Office"]);
    await userEvent.click(screen.getByRole("button", { name: "Rows inside Office" }));
    expect(names()).toEqual(["Garden", "Office", "Chair", "Desk"]);
    expect(onOpenRowsChange).toHaveBeenCalledWith(["a"]);
  });

  it("starts open with all, and closes one", async () => {
    setup({ ...props, defaultOpenRows: "all" });
    expect(names()).toHaveLength(4);
    await userEvent.click(screen.getByRole("button", { name: "Rows inside Office" }));
    expect(names()).toEqual(["Office", "Garden"]);
  });

  it("shows a match inside a closed row, with the row around it", () => {
    setup({ ...props, search: "chair" });
    expect(names()).toEqual(["Office", "Chair"]);
  });
});

describe("columns", () => {
  it("pins columns to both ends", () => {
    setup({ defaultPinnedColumns: { start: ["price"], end: ["name"] }, selectionMode: "multiple" });
    const heads = screen.getAllByRole("columnheader");
    expect(heads.map((head) => head.textContent)).toEqual(["", "Price", "Brand", "Status", "Name"]);
    expect(heads.map((head) => head.dataset["pin"])).toEqual([
      "start",
      "start",
      undefined,
      undefined,
      "end",
    ]);
  });

  it("sorts, pins, groups and hides from the menu of a heading", async () => {
    const onViewChange = vi.fn();
    setup({ headerMenu: true, onViewChange });
    const choose = async (item: string) => {
      await userEvent.click(screen.getByRole("button", { name: "Menu of Brand" }));
      await userEvent.click(screen.getByRole("menuitem", { name: item }));
    };
    await choose("Sort descending");
    expect(names()[0]).toBe("Chair");
    await choose("Pin to the start");
    expect(screen.getAllByRole("columnheader")[0]).toHaveTextContent("Brand");
    await choose("Group by Brand");
    expect(screen.getByRole("button", { name: /Boreal/ })).toBeInTheDocument();
    expect(onViewChange).toHaveBeenLastCalledWith(
      expect.objectContaining({
        sorts: [{ id: "brand", direction: "desc" }],
        pinnedColumns: { start: ["brand"], end: [] },
        groupBy: ["brand"],
      })
    );
    await userEvent.click(screen.getByRole("button", { name: "Menu of Status" }));
    await userEvent.click(screen.getByRole("menuitem", { name: "Hide column" }));
    expect(screen.queryByRole("columnheader", { name: /Status/ })).not.toBeInTheDocument();
  });

  it("puts a heading over columns that stand together", () => {
    setup({ columnGroups: [{ id: "about", header: "About", columns: ["brand", "status"] }] });
    expect(screen.getByRole("columnheader", { name: "About" })).toHaveAttribute("colspan", "2");
  });

  it("takes a whole view and gives a whole view back", async () => {
    const onViewChange = vi.fn();
    const view: DataTableView = { hiddenColumns: ["status"], search: "a", size: "sm" };
    setup({ view, onViewChange, sizeMenu: true, searchable: true });
    expect(screen.queryByRole("columnheader", { name: "Status" })).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Row height" }));
    await userEvent.click(screen.getByRole("menuitemradio", { name: "Comfortable" }));
    expect(onViewChange).toHaveBeenLastCalledWith(
      expect.objectContaining({ hiddenColumns: ["status"], search: "a", size: "md" })
    );
  });
});

describe("selection", () => {
  it("takes every row between two presses with Shift", async () => {
    const onSelectedChange = vi.fn();
    setup({ selectionMode: "multiple", onSelectedChange });
    const user = userEvent.setup();
    await user.click(screen.getByRole("checkbox", { name: "Select row Lamp" }));
    await user.keyboard("{Shift>}");
    await user.click(screen.getByRole("checkbox", { name: "Select row Desk" }));
    await user.keyboard("{/Shift}");
    expect(onSelectedChange).toHaveBeenLastCalledWith(["1", "2", "3"]);
  });

  it("offers the rows of the other pages once the page is selected", async () => {
    const onSelectedChange = vi.fn();
    setup({
      selectionMode: "multiple",
      defaultPageSize: 2,
      onSelectedChange,
      selectionActions: <button type="button">Delete</button>,
    });
    await userEvent.click(screen.getByRole("checkbox", { name: "Select all rows" }));
    await userEvent.click(screen.getByRole("button", { name: "Select all 4" }));
    expect(onSelectedChange).toHaveBeenLastCalledWith(["1", "2", "3", "4"]);
  });

  it("has a menu for each row that has actions", async () => {
    const onSelect = vi.fn();
    const onRowClick = vi.fn();
    setup({
      onRowClick,
      rowActions: (row) => (row.id === "2" ? [] : [{ id: "copy", label: "Copy", onSelect }]),
    });
    expect(screen.queryByRole("button", { name: "Actions for Chair" })).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Actions for Lamp" }));
    await userEvent.click(screen.getByRole("menuitem", { name: "Copy" }));
    expect(onSelect).toHaveBeenCalledTimes(1);
    expect(onRowClick).not.toHaveBeenCalled();
  });
});

describe("editing", () => {
  function Editable({
    save,
    ...props
  }: Partial<DataTableProps<Product>> & {
    save?: (edit: DataTableCellEdit<Product>) => void | Promise<unknown>;
  }) {
    const [rows, setRows] = useState(ROWS);
    return (
      <DataTable
        label="Products"
        columns={COLUMNS}
        rows={rows}
        onCellEdit={(edit) => {
          const result = save?.(edit);
          setRows(
            rows.map((row) =>
              row.id === edit.rowId ? { ...row, [edit.columnId]: edit.value } : row
            )
          );
          return result;
        }}
        {...props}
      />
    );
  }

  it("starts with Enter, saves with Enter, and goes to the cell below", async () => {
    const save = vi.fn();
    render(<Editable save={save} />);
    act(() => cell(0, "name").focus());
    await userEvent.keyboard("{Enter}");
    const field = screen.getByRole("textbox", { name: "Name of Lamp" });
    expect(field).toHaveFocus();
    await userEvent.clear(field);
    await userEvent.type(field, "Lantern{Enter}");
    expect(save).toHaveBeenCalledTimes(1);
    expect(save).toHaveBeenCalledWith(
      expect.objectContaining({ rowId: "1", columnId: "name", value: "Lantern", previous: "Lamp" })
    );
    expect(names()[0]).toBe("Lantern");
    expect(cell(1, "name")).toHaveFocus();
  });

  it("starts with what is typed, and Escape leaves the value", async () => {
    const save = vi.fn();
    render(<Editable save={save} />);
    act(() => cell(0, "price").focus());
    await userEvent.keyboard("7");
    expect(screen.getByRole("spinbutton", { name: "Price of Lamp" })).toHaveValue("7");
    await userEvent.keyboard("{Escape}");
    expect(cell(0, "price")).toHaveTextContent("40");
    expect(cell(0, "price")).toHaveFocus();
    expect(save).not.toHaveBeenCalled();
  });

  it("goes to the next cell that can be edited with Tab, without saving what did not change", async () => {
    const save = vi.fn();
    render(<Editable save={save} />);
    act(() => cell(0, "name").focus());
    await userEvent.keyboard("{F2}{Tab}");
    expect(cell(0, "status")).toHaveFocus();
    expect(save).not.toHaveBeenCalled();
  });

  it("keeps the field open while the value is wrong", async () => {
    const save = vi.fn();
    render(<Editable save={save} />);
    act(() => cell(0, "price").focus());
    await userEvent.keyboard("{Enter}");
    const field = screen.getByRole("spinbutton", { name: "Price of Lamp" });
    await userEvent.clear(field);
    await userEvent.type(field, "-5{Enter}");
    expect(screen.getByText("Not below zero")).toBeInTheDocument();
    expect(field).toBeInvalid();
    expect(save).not.toHaveBeenCalled();
  });

  it("waits for the server, and shows what it says when it refuses", async () => {
    let refuse: (reason: Error) => void = () => undefined;
    const onCellEdit = vi.fn(
      () =>
        new Promise((_resolve, reject) => {
          refuse = reject;
        })
    );
    setup({ onCellEdit });
    act(() => cell(0, "name").focus());
    await userEvent.keyboard("x{Enter}");
    expect(document.querySelector(".uir-data-table__editor")).toHaveAttribute("aria-busy", "true");
    act(() => refuse(new Error("Name is taken")));
    expect(await screen.findByText("Name is taken")).toBeInTheDocument();
    expect(onCellEdit).toHaveBeenCalledTimes(1);
  });

  it("chooses from the values that are there", async () => {
    render(<Editable />);
    act(() => cell(0, "status").focus());
    await userEvent.keyboard("{Enter}");
    await userEvent.click(await screen.findByRole("option", { name: "Draft" }));
    await waitFor(() => expect(cell(0, "status")).toHaveTextContent("Draft"));
  });

  it("starts on the second press, and does not open the row", async () => {
    const onRowClick = vi.fn();
    render(<Editable onRowClick={onRowClick} />);
    await userEvent.dblClick(cell(0, "status"));
    expect(screen.getByRole("button", { name: /^Status of Lamp/ })).toBeInTheDocument();
    expect(onRowClick).not.toHaveBeenCalled();
    expect(cell(0, "brand")).toHaveAttribute("aria-readonly", "true");
  });
});

describe("moving from cell to cell", () => {
  it("has one stop in the tab order, and follows the arrow keys", async () => {
    setup({ cellNavigation: true, selectionMode: "multiple" });
    const grid = screen.getByRole("grid", { name: "Products" });
    expect(grid.querySelectorAll('th[tabindex="0"], td[tabindex="0"]')).toHaveLength(1);
    act(() => cell(0, "name").focus());
    await userEvent.keyboard("{ArrowRight}{ArrowDown}");
    expect(cell(1, "brand")).toHaveFocus();
    await userEvent.keyboard("{End}");
    expect(cell(1, "price")).toHaveFocus();
    await userEvent.keyboard("{Control>}{End}{/Control}");
    expect(cell(3, "price")).toHaveFocus();
    await userEvent.keyboard("{Control>}{Home}{/Control}");
    expect(document.activeElement?.closest("thead")).not.toBeNull();
    act(() => cell(2, "name").focus());
    await userEvent.keyboard(" ");
    expect(screen.getByRole("checkbox", { name: "Select row Desk" })).toBeChecked();
    expect(grid.querySelectorAll('th[tabindex="0"], td[tabindex="0"]')).toHaveLength(1);
  });

  it("goes the other way in a right-to-left page", () => {
    render(
      <div dir="rtl">
        <DataTable label="Products" rows={ROWS} columns={COLUMNS} cellNavigation />
      </div>
    );
    act(() => cell(0, "name").focus());
    fireEvent.keyDown(cell(0, "name"), { key: "ArrowLeft" });
    expect(cell(0, "brand")).toHaveFocus();
  });

  it("goes into a cell with Enter and out with Escape", async () => {
    setup({ cellNavigation: true, rowActions: () => [{ id: "a", label: "A" }] });
    act(() => cell(0, "price").focus());
    await userEvent.keyboard("{ArrowRight}{Enter}");
    expect(screen.getByRole("button", { name: "Actions for Lamp" })).toHaveFocus();
    await userEvent.keyboard("{Escape}");
    expect(document.activeElement?.tagName).toBe("TD");
  });
});

describe("thousands of rows", () => {
  const many = Array.from({ length: 5000 }, (_, index) =>
    product(String(index), `Item ${index}`, "Aurora", "Live", index)
  );

  it("draws only some, says how many there are, and reaches the last one", async () => {
    setup({ rows: many, virtualized: true, maxHeight: 400, cellNavigation: true });
    const grid = screen.getByRole("grid");
    expect(grid).toHaveAttribute("aria-rowcount", "5001");
    expect(names().length).toBeLessThan(60);
    act(() => cell(0, "name").focus());
    await userEvent.keyboard("{Control>}{End}{/Control}");
    await waitFor(() => expect(cell(4999, "price")).toHaveFocus());
    expect(cell(4999, "price").closest("tr")).toHaveAttribute("aria-rowindex", "5001");
  });

  it("draws the lines around the place it is scrolled to", () => {
    setup({ rows: many, virtualized: true, maxHeight: 400 });
    const box = screen.getByRole("region");
    box.scrollTop = 45 * 1000;
    fireEvent.scroll(box);
    expect(names()).toContain("Item 1000");
    expect(names()).not.toContain("Item 0");
  });
});

describe("a CSV file", () => {
  it("writes headings and plain values, and quotes what needs it", () => {
    const rows = [product("1", 'Lamp, "big"', "=1+1", "Live", 1200.5)];
    expect(toCsv(rows, COLUMNS)).toBe(
      'Name,Brand,Status,Price\r\n"Lamp, ""big""",\'=1+1,Live,1200.5'
    );
    expect(toCsv([], [{ id: "a", header: <b>A</b>, textValue: "Letter" }])).toBe("Letter");
  });

  it("downloads the rows that fit, in their order", async () => {
    const texts: Blob[] = [];
    URL.createObjectURL = vi.fn((blob: Blob) => {
      texts.push(blob);
      return "blob:csv";
    }) as typeof URL.createObjectURL;
    URL.revokeObjectURL = vi.fn();
    const click = vi
      .spyOn(HTMLAnchorElement.prototype, "click")
      .mockImplementation(() => undefined);
    setup({
      exportFileName: "products",
      search: "aurora",
      defaultSort: { id: "price", direction: "desc" },
    });
    await userEvent.click(screen.getByRole("button", { name: "Download as CSV" }));
    expect(click).toHaveBeenCalledTimes(1);
    expect(texts[0]?.size).toBeGreaterThan(60);
    click.mockRestore();
  });
});

describe("cards", () => {
  it("names each value for the eye, and keeps the table for everyone else", () => {
    setup({ narrowColumns: "cards" });
    const row = screen.getAllByRole("row")[1] as HTMLElement;
    expect(within(row).getByText("Brand")).toHaveAttribute("aria-hidden", "true");
    expect(within(row).getByRole("rowheader")).toHaveAccessibleName("Lamp");
  });
});
