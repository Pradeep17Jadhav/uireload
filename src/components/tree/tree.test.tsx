import { useState } from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { Tree, type TreeItem } from "uireload/components/tree";

const ITEMS: TreeItem[] = [
  {
    id: "work",
    label: "Work",
    items: [
      { id: "invoices", label: "Invoices" },
      { id: "reports", label: "Reports", items: [{ id: "march", label: "March" }] },
    ],
  },
  { id: "home", label: "Home", items: [{ id: "rent", label: "Rent" }] },
  { id: "locked", label: "Locked", disabled: true, items: [{ id: "secret", label: "Secret" }] },
  { id: "trash", label: "Trash" },
];
const item = (name: string) => screen.getByRole("treeitem", { name });
const visible = () => screen.getAllByRole("treeitem").map((node) => node.dataset["treeId"]);

describe("Tree", () => {
  it("names each item by its own text, and says its level and state", () => {
    render(<Tree label="Folders" items={ITEMS} defaultExpanded={["work"]} />);
    expect(screen.getByRole("tree", { name: "Folders" })).toBeInTheDocument();
    expect(item("Work")).toHaveAttribute("aria-expanded", "true");
    expect(item("Home")).toHaveAttribute("aria-expanded", "false");
    expect(item("Trash")).not.toHaveAttribute("aria-expanded");
    expect(item("Invoices")).toHaveAttribute("aria-level", "2");
    expect(visible()).toEqual(["work", "invoices", "reports", "home", "locked", "trash"]);
  });

  it("moves, opens and closes with the arrow keys", async () => {
    const user = userEvent.setup();
    const onExpandedChange = vi.fn();
    render(<Tree label="Folders" items={ITEMS} onExpandedChange={onExpandedChange} />);
    await user.tab();
    expect(item("Work")).toHaveFocus();
    await user.keyboard("{ArrowRight}");
    expect(onExpandedChange).toHaveBeenLastCalledWith(["work"]);
    expect(item("Work")).toHaveFocus();
    await user.keyboard("{ArrowRight}");
    expect(item("Invoices")).toHaveFocus();
    await user.keyboard("{ArrowLeft}");
    expect(item("Work")).toHaveFocus();
    await user.keyboard("{ArrowLeft}");
    expect(onExpandedChange).toHaveBeenLastCalledWith([]);
    await user.keyboard("{End}");
    expect(item("Trash")).toHaveFocus();
    await user.keyboard("{ArrowDown}");
    expect(item("Trash")).toHaveFocus();
    await user.keyboard("{ArrowUp}{ArrowRight}");
    expect(item("Locked")).toHaveFocus();
    expect(item("Locked")).toHaveAttribute("aria-expanded", "false");
    await user.keyboard("{Home}*");
    expect(onExpandedChange).toHaveBeenLastCalledWith(["work", "home"]);
  });

  it("mirrors the arrows in right-to-left", async () => {
    const user = userEvent.setup();
    render(
      <div dir="rtl">
        <Tree label="Folders" items={ITEMS} />
      </div>
    );
    await user.tab();
    await user.keyboard("{ArrowRight}");
    expect(item("Work")).toHaveAttribute("aria-expanded", "false");
    await user.keyboard("{ArrowLeft}");
    expect(item("Work")).toHaveAttribute("aria-expanded", "true");
  });

  it("finds an item by typing", async () => {
    const user = userEvent.setup();
    render(<Tree label="Folders" items={ITEMS} defaultExpanded={["home"]} />);
    await user.tab();
    await user.keyboard("re");
    expect(item("Rent")).toHaveFocus();
  });

  it("selects one item, once, and not a disabled one", async () => {
    const onSelectedChange = vi.fn();
    render(<Tree label="Folders" items={ITEMS} onSelectedChange={onSelectedChange} />);
    await userEvent.click(screen.getByText("Trash"));
    await userEvent.click(screen.getByText("Trash"));
    await userEvent.click(screen.getByText("Locked"));
    expect(onSelectedChange).toHaveBeenCalledExactlyOnceWith(["trash"]);
    expect(item("Trash")).toHaveAttribute("aria-selected", "true");
  });

  it("checks a folder with its contents, and shows a part as mixed", async () => {
    const onSelectedChange = vi.fn();
    render(
      <Tree
        label="Folders"
        items={ITEMS}
        selectionMode="multiple"
        defaultExpanded={["work", "reports"]}
        onSelectedChange={onSelectedChange}
      />
    );
    await userEvent.click(screen.getByText("March"));
    expect(onSelectedChange).toHaveBeenLastCalledWith(["reports", "march"]);
    expect(item("Work")).toHaveAttribute("aria-checked", "mixed");
    await userEvent.click(screen.getByText("Work"));
    expect(onSelectedChange).toHaveBeenLastCalledWith(["work", "invoices", "reports", "march"]);
    await userEvent.click(screen.getByText("Work"));
    expect(onSelectedChange).toHaveBeenLastCalledWith([]);
  });

  it("leaves folders alone without cascade", async () => {
    const onSelectedChange = vi.fn();
    render(
      <Tree
        label="Folders"
        items={ITEMS}
        selectionMode="multiple"
        cascade={false}
        onSelectedChange={onSelectedChange}
      />
    );
    await userEvent.click(screen.getByText("Work"));
    expect(onSelectedChange).toHaveBeenLastCalledWith(["work"]);
  });

  it("keeps disabled contents as they are when their folder is checked", async () => {
    const onSelectedChange = vi.fn();
    const items = [
      {
        id: "a",
        label: "A",
        items: [
          { id: "a1", label: "A1" },
          { id: "a2", label: "A2", disabled: true },
        ],
      },
    ];
    render(
      <Tree
        label="Folders"
        items={items}
        selectionMode="multiple"
        onSelectedChange={onSelectedChange}
      />
    );
    await userEvent.click(screen.getByText("A"));
    expect(onSelectedChange).toHaveBeenLastCalledWith(["a1"]);
    await userEvent.click(screen.getByText("A"));
    expect(onSelectedChange).toHaveBeenLastCalledWith([]);
  });

  it("keeps focus in the tree when a branch closes around it", async () => {
    const { container } = render(<Tree label="Folders" items={ITEMS} defaultExpanded={["work"]} />);
    await userEvent.click(screen.getByText("Invoices"));
    expect(item("Invoices")).toHaveFocus();
    await userEvent.click(container.querySelector(".uir-tree__toggle") as Element);
    expect(item("Work")).toHaveFocus();
  });

  it("runs an action with Enter and a double click", async () => {
    const onItemAction = vi.fn();
    render(<Tree label="Folders" items={ITEMS} onItemAction={onItemAction} />);
    await userEvent.dblClick(screen.getByText("Trash"));
    await userEvent.keyboard("{Enter}");
    expect(onItemAction.mock.calls).toEqual([["trash"], ["trash"]]);
  });

  it("loads items on demand", async () => {
    function Lazy() {
      const [items, setItems] = useState<TreeItem[]>([{ id: "a", label: "A", hasItems: true }]);
      const [loading, setLoading] = useState(false);
      return (
        <>
          <Tree
            label="Folders"
            items={items.map((entry) => ({ ...entry, loading }))}
            onExpandedChange={() => setLoading(true)}
          />
          <button
            onClick={() => {
              setLoading(false);
              setItems([{ id: "a", label: "A", items: [{ id: "a1", label: "A1" }] }]);
            }}
          >
            Arrive
          </button>
        </>
      );
    }
    render(<Lazy />);
    await userEvent.tab();
    await userEvent.keyboard("{ArrowRight}");
    expect(item("A")).toHaveAttribute("aria-busy", "true");
    expect(screen.getByText("Loading")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Arrive" }));
    expect(item("A1")).toBeInTheDocument();
  });

  it("shows something for no items, or nothing", () => {
    const { container, rerender } = render(<Tree label="Folders" items={[]} />);
    expect(container).toBeEmptyDOMElement();
    rerender(<Tree label="Folders" items={[]} empty="No folders yet" />);
    expect(screen.getByText("No folders yet")).toBeInTheDocument();
  });

  it("leaves a button in a row to itself", async () => {
    const user = userEvent.setup();
    const onSelectedChange = vi.fn();
    const onClick = vi.fn();
    render(
      <Tree
        onSelectedChange={onSelectedChange}
        items={[{ id: "a", label: "A", endContent: <button onClick={onClick}>Rename</button> }]}
      />
    );
    await user.click(screen.getByRole("button", { name: "Rename" }));
    expect(onClick).toHaveBeenCalledOnce();
    expect(onSelectedChange).not.toHaveBeenCalled();
  });
});

describe("Tree: typing ahead", () => {
  it("finds a letter with an accent by the plain letter", async () => {
    const user = userEvent.setup();
    render(
      <Tree
        label="Files"
        items={[
          { id: "a", label: "Archive" },
          { id: "b", label: "Übungen" },
        ]}
      />
    );
    await user.tab();
    await user.keyboard("u");
    expect(screen.getByRole("treeitem", { name: "Übungen" })).toHaveFocus();
  });
});
