/** Moving items by keyboard and by pointer, in every component that can. */

import { useState, type ReactElement } from "react";
import { act, fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  DataTable,
  List,
  ListItem,
  ListItemText,
  moveTreeItem,
  TabBar,
  Tree,
  type TreeItem,
  type TreeMove,
} from "uireload";

const said = (): string =>
  [...document.querySelectorAll("[data-uir-announcer]")].map((node) => node.textContent).join("|");
const waitToSay = async (): Promise<void> => {
  await act(async () => {
    await new Promise((resolve) => setTimeout(resolve, 120));
  });
};

/** Lays elements out one after the other, 20 pixels each, because jsdom lays nothing out. */
function layOut(selector: string, axis: "x" | "y"): void {
  vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(function (
    this: HTMLElement
  ) {
    const at = [...document.querySelectorAll(selector)].indexOf(this) * 20;
    return axis === "y" ? new DOMRect(0, at, 100, 20) : new DOMRect(at, 0, 20, 20);
  });
}
const drag = (
  from: Element,
  to: { x?: number; y?: number },
  end = "pointerUp",
  pointerType = "mouse"
): void => {
  const pointer = { pointerId: 1, isPrimary: true, button: 0, pointerType };
  const at = { clientX: to.x ?? 0, clientY: to.y ?? 0 };
  fireEvent.pointerDown(from, { ...pointer, clientX: 0, clientY: 0 });
  fireEvent.pointerMove(window, { ...pointer, clientX: at.clientX / 2, clientY: at.clientY / 2 });
  fireEvent.pointerMove(window, { ...pointer, ...at });
  if (end === "pointerUp") fireEvent.pointerUp(window, { ...pointer, ...at });
  else fireEvent.keyDown(window, { key: end });
};

beforeEach(() => {
  /* jsdom has no pointer events of its own, and drops what they carry. */
  vi.stubGlobal(
    "PointerEvent",
    class extends MouseEvent {
      pointerId: number;
      isPrimary: boolean;
      pointerType: string;
      constructor(type: string, init: PointerEventInit = {}) {
        super(type, init);
        this.pointerId = init.pointerId ?? 0;
        this.isPrimary = init.isPrimary ?? false;
        this.pointerType = init.pointerType ?? "";
      }
    }
  );
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  document.querySelectorAll("[data-uir-announcer]").forEach((node) => node.remove());
});

describe("a List with onReorder", () => {
  function Tasks({ start = ["a", "b", "c"] }: { start?: string[] }): ReactElement {
    const [order, setOrder] = useState(start);
    return (
      <List onReorder={setOrder} aria-label="Tasks">
        {order.map((id) => (
          <ListItem key={id} value={id} textValue={`Task ${id}`}>
            <ListItemText primary={`Task ${id}`} />
          </ListItem>
        ))}
      </List>
    );
  }
  const order = (): string =>
    screen
      .getAllByRole("listitem")
      .map((item) => item.textContent?.at(-1))
      .join("");

  it("moves an item with the arrow keys on its handle, keeps the focus and says so", async () => {
    render(<Tasks />);
    const handle = screen.getByRole("button", { name: "Move Task a" });
    expect(handle).toHaveAccessibleDescription("Drag, or press an arrow key");
    handle.focus();
    await userEvent.keyboard("{ArrowDown}");
    expect(order()).toBe("bac");
    expect(screen.getByRole("button", { name: "Move Task a" })).toHaveFocus();
    await userEvent.keyboard("{Alt>}{ArrowDown}{/Alt}{ArrowDown}");
    expect(order()).toBe("bca");
    await waitToSay();
    expect(said()).toContain("Task a is now at position 3 of 3");
  });

  it("moves an item that is dragged by its handle, and shows where it would land", () => {
    render(<Tasks />);
    layOut(".uir-list__item", "y");
    const handle = screen.getByRole("button", { name: "Move Task a" });
    drag(handle, { y: 55 }, "Shift");
    expect(screen.getAllByRole("listitem")[2]).toHaveAttribute("data-drop", "after");
    fireEvent.pointerUp(window, { pointerId: 1, clientX: 0, clientY: 55 });
    expect(order()).toBe("bca");
    expect(document.querySelector("[data-drop], [data-dragging]")).toBeNull();
  });

  it("does nothing on Escape, and nothing when the row is dragged by anything but the handle", () => {
    render(<Tasks />);
    layOut(".uir-list__item", "y");
    drag(screen.getByRole("button", { name: "Move Task a" }), { y: 55 }, "Escape");
    fireEvent.pointerUp(window, { pointerId: 1, clientX: 0, clientY: 55 });
    drag(screen.getByText("Task a"), { y: 55 });
    expect(order()).toBe("abc");
  });

  it("has no handles without onReorder, or on an item without a value", () => {
    render(
      <>
        <List>
          <ListItem value="a">A</ListItem>
        </List>
        <List onReorder={() => undefined}>
          <ListItem>B</ListItem>
        </List>
      </>
    );
    expect(screen.queryByRole("button")).toBeNull();
  });
});

describe("a TabBar with onReorder", () => {
  function Tabs({ dragHandle }: { dragHandle?: boolean }): ReactElement {
    const [items, setItems] = useState(["a", "b", "c"]);
    return (
      <TabBar
        label="Files"
        items={items.map((value) => ({ value, label: `File ${value}` }))}
        onReorder={setItems}
        dragHandle={dragHandle}
      />
    );
  }
  const order = (): string =>
    screen
      .getAllByRole("tab")
      .map((tab) => tab.textContent?.at(-1))
      .join("");

  it("moves a tab with Alt and an arrow, and leaves the plain arrows to the focus", async () => {
    render(<Tabs />);
    expect(screen.getByRole("tablist")).toHaveAccessibleDescription(/Alt/);
    screen.getByRole("tab", { name: "File a" }).focus();
    await userEvent.keyboard("{Alt>}{ArrowRight}{/Alt}");
    expect(order()).toBe("bac");
    expect(screen.getByRole("tab", { name: "File a" })).toHaveFocus();
    await userEvent.keyboard("{ArrowRight}");
    expect(order()).toBe("bac");
    expect(screen.getByRole("tab", { name: "File c" })).toHaveFocus();
  });

  it("goes the other way in a right-to-left page", async () => {
    render(
      <div dir="rtl">
        <Tabs />
      </div>
    );
    screen.getByRole("tab", { name: "File a" }).focus();
    await userEvent.keyboard("{Alt>}{ArrowLeft}{/Alt}");
    expect(order()).toBe("bac");
  });

  it("moves a tab that is dragged, without selecting the one under the pointer", () => {
    render(<Tabs />);
    layOut("[role='tab']", "x");
    drag(screen.getByRole("tab", { name: "File c" }), { x: 6 });
    fireEvent.click(screen.getByRole("tab", { name: "File b" }));
    expect(order()).toBe("cab");
    expect(screen.getByRole("tab", { name: "File a" })).toHaveAttribute("aria-selected", "true");
  });

  it("leaves a finger to scroll, except on a handle", () => {
    const { rerender } = render(<Tabs />);
    layOut("[role='tab']", "x");
    drag(screen.getByText("File c"), { x: 6 }, "pointerUp", "touch");
    expect(order()).toBe("abc");
    expect(document.querySelector("[data-uir-handle]")).toBeNull();

    rerender(<Tabs dragHandle />);
    // The handle is not part of the name, and adds no stop.
    const tab = screen.getByRole("tab", { name: "File c" });
    expect(tab.querySelector("[data-uir-handle]")).toHaveAttribute("aria-hidden", "true");
    drag(screen.getByText("File c"), { x: 6 }, "pointerUp", "touch");
    expect(order()).toBe("abc");
    drag(tab.querySelector("[data-uir-handle]")!, { x: 6 }, "pointerUp", "touch");
    expect(order()).toBe("cab");
  });

  it("has no handles without onReorder", () => {
    render(<TabBar label="Files" items={[{ value: "a", label: "A" }]} dragHandle />);
    expect(document.querySelector("[data-uir-handle]")).toBeNull();
  });
});

describe("a Tree with onItemMove", () => {
  const START: TreeItem[] = [
    { id: "work", label: "Work", items: [{ id: "bills", label: "Bills" }] },
    { id: "home", label: "Home" },
    { id: "misc", label: "Misc" },
  ];
  const shape = (items: readonly TreeItem[]): string =>
    items.map((item) => (item.items ? `${item.id}(${shape(item.items)})` : item.id)).join(" ");
  let now = "";
  function Folders({
    canMove,
    dragHandle,
  }: {
    canMove?: (move: TreeMove) => boolean;
    dragHandle?: boolean;
  }): ReactElement {
    const [items, setItems] = useState<TreeItem[]>(START);
    now = shape(items);
    return (
      <Tree
        label="Folders"
        items={items}
        defaultExpanded={["work"]}
        canMoveItem={canMove}
        dragHandle={dragHandle}
        onItemMove={(move) => setItems((current) => moveTreeItem(current, move))}
      />
    );
  }
  const press = async (name: string, keys: string): Promise<void> => {
    act(() => screen.getByRole("treeitem", { name }).focus());
    await userEvent.keyboard(`{Alt>}${keys}{/Alt}`);
  };

  it("moves among siblings, into the one before, and out again", async () => {
    render(<Folders />);
    await press("Misc", "{ArrowUp}");
    expect(now).toBe("work(bills) misc home");
    await press("Misc", "{ArrowRight}");
    expect(now).toBe("work(bills misc) home");
    expect(screen.getByRole("treeitem", { name: "Misc" })).toHaveFocus();
    await press("Bills", "{ArrowLeft}");
    expect(now).toBe("work(misc) bills home");
    await waitToSay();
    expect(said()).toContain("Bills is now at position 2 of 3");
  });

  it("opens a closed item that something goes into", async () => {
    render(<Folders />);
    await press("Misc", "{ArrowRight}");
    expect(now).toBe("work(bills) home(misc)");
    expect(screen.getByRole("treeitem", { name: "Home" })).toHaveAttribute("aria-expanded", "true");
  });

  it("drops between rows, into a row, and never into itself", () => {
    render(<Folders />);
    layOut(".uir-tree__row", "y");
    /* Rows: Work 0, Bills 20, Home 40, Misc 60. */
    drag(screen.getByText("Misc"), { y: 50 });
    expect(now).toBe("work(bills) home(misc)");
    drag(screen.getByText("Work"), { y: 30 });
    expect(now).toBe("work(bills) home(misc)");
    drag(screen.getByText("Bills"), { y: 41 });
    expect(now).toBe("work() bills home(misc)");
  });

  it("leaves a finger to scroll, except on a handle", () => {
    render(<Folders dragHandle />);
    layOut(".uir-tree__row", "y");
    drag(screen.getByText("Misc"), { y: 50 }, "pointerUp", "touch");
    expect(now).toBe("work(bills) home misc");
    const row = screen.getByText("Misc").closest(".uir-tree__row");
    drag(row!.querySelector("[data-uir-handle]")!, { y: 50 }, "pointerUp", "touch");
    expect(now).toBe("work(bills) home(misc)");
  });

  it("asks canMoveItem", async () => {
    render(<Folders canMove={(move) => move.parentId === null} />);
    await press("Misc", "{ArrowRight}");
    expect(now).toBe("work(bills) home misc");
  });

  it("gives the same items back for a move that makes no sense", () => {
    expect(shape(moveTreeItem(START, { id: "work", parentId: "bills", index: 0 }))).toBe(
      shape(START)
    );
    expect(shape(moveTreeItem(START, { id: "nobody", parentId: null, index: 0 }))).toBe(
      shape(START)
    );
  });
});

describe("a DataTable", () => {
  const ROWS = ["a", "b", "c", "d", "e"].map((id) => ({
    id,
    name: `Row ${id}`,
    city: `City ${id}`,
  }));
  const COLUMNS = [
    { id: "name", header: "Name", sortable: true },
    { id: "secret", header: "Secret" },
    { id: "city", header: "City", hideBelow: "sm" as const },
  ];

  it("moves a row within all rows, from any page", async () => {
    const onRowsReorder = vi.fn();
    render(
      <DataTable
        label="T"
        columns={COLUMNS}
        rows={ROWS}
        defaultPageSize={2}
        defaultPage={1}
        onRowsReorder={onRowsReorder}
      />
    );
    screen.getByRole("button", { name: "Move Row c" }).focus();
    await userEvent.keyboard("{ArrowDown}");
    expect(onRowsReorder).toHaveBeenCalledWith(["a", "b", "d", "c", "e"]);
    await waitToSay();
    expect(said()).toContain("Row c is now at position 4 of 5");
  });

  it("rests the row handles while the table is sorted", async () => {
    render(<DataTable label="T" columns={COLUMNS} rows={ROWS} onRowsReorder={() => undefined} />);
    expect(screen.getByRole("button", { name: "Move Row a" })).toBeEnabled();
    await userEvent.click(screen.getByRole("button", { name: "Name" }));
    expect(screen.getByRole("button", { name: "Move Row a" })).toBeDisabled();
  });

  it("moves a column, and a hidden one keeps its place", async () => {
    const onColumnsReorder = vi.fn();
    render(
      <DataTable
        label="T"
        columns={COLUMNS}
        rows={ROWS}
        hiddenColumns={["secret"]}
        onColumnsReorder={onColumnsReorder}
      />
    );
    screen.getByRole("button", { name: "Move City" }).focus();
    await userEvent.keyboard("{ArrowLeft}");
    expect(onColumnsReorder).toHaveBeenCalledWith(["city", "secret", "name"]);
  });

  it("puts the values of narrow columns under the row, only when asked to", () => {
    const { rerender } = render(<DataTable label="T" columns={COLUMNS} rows={ROWS} />);
    expect(document.querySelector("dl")).toBeNull();
    rerender(<DataTable label="T" columns={COLUMNS} rows={ROWS} narrowColumns="below" striped />);
    const under = [...document.querySelectorAll<HTMLElement>(".uir-data-table__below-row")];
    expect(under).toHaveLength(5);
    expect(within(under[1]!).getByText("City b")).toBeInTheDocument();
    expect(under[1]).toHaveAttribute("data-below", "sm");
    expect(under[1]!.previousElementSibling).toHaveAttribute("data-stripe");
    expect(under[1]!.querySelector("td")).toHaveAttribute("colspan", "3");
  });
});
