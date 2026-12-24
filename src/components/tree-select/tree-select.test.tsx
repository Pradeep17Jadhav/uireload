import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { Dialog } from "uireload/components/dialog";
import { FormField } from "uireload/components/form-field";
import { TreeSelect } from "uireload/components/tree-select";

const items = [
  {
    id: "eng",
    label: "Engineering",
    items: [
      { id: "web", label: "Web" },
      { id: "mobile", label: "Mobile" },
    ],
  },
  { id: "design", label: "Design" },
];
const field = () => screen.getByRole("button", { name: /^Team/ });
const item = (name: string) => screen.getByRole("treeitem", { name });

describe("TreeSelect", () => {
  it("chooses one, closes, and gives the focus back", async () => {
    const onValueChange = vi.fn();
    render(<TreeSelect label="Team" items={items} onValueChange={onValueChange} />);
    expect(field()).toHaveAccessibleName("Team Select an option");
    await userEvent.click(field());
    expect(screen.getByRole("textbox", { name: "Search" })).toHaveFocus();
    await userEvent.click(screen.getByText("Design"));
    expect(onValueChange.mock.calls).toEqual([[["design"]]]);
    expect(screen.queryByRole("tree")).toBeNull();
    expect(field()).toHaveAccessibleName("Team Design");
    expect(field()).toHaveFocus();
  });

  it("works with the keyboard alone, and Tab goes on from the field", async () => {
    render(
      <>
        <TreeSelect label="Team" items={items} clearable={false} />
        <button type="button">After</button>
      </>
    );
    await userEvent.tab();
    await userEvent.keyboard("{ArrowDown}{ArrowDown}");
    expect(item("Engineering")).toHaveFocus();
    await userEvent.keyboard("{ArrowRight}{ArrowRight}{Enter}");
    expect(field()).toHaveAccessibleName("Team Web");
    await userEvent.keyboard("{ArrowDown}");
    await userEvent.tab();
    expect(item("Web")).toHaveFocus();
    await userEvent.tab();
    expect(screen.queryByRole("tree")).toBeNull();
    expect(screen.getByRole("button", { name: "After" })).toHaveFocus();
  });

  it("takes an item for everything in it, and reports the form it is asked for", async () => {
    const onValueChange = vi.fn();
    const view = (valueItems: "top" | "leaves" | "all") => (
      <TreeSelect
        key={valueItems}
        label="Team"
        multiple
        items={items}
        valueItems={valueItems}
        onValueChange={onValueChange}
      />
    );
    const { rerender } = render(view("top"));
    for (const [form, expected] of [
      ["top", ["eng"]],
      ["leaves", ["web", "mobile"]],
      ["all", ["eng", "web", "mobile"]],
    ] as const) {
      rerender(view(form));
      await userEvent.click(field());
      await userEvent.click(screen.getByText("Engineering"));
      expect(onValueChange).toHaveBeenLastCalledWith(expected);
      expect(screen.getByRole("tree")).toBeInTheDocument();
    }
  });

  it("finds items, and keeps what is chosen but not found", async () => {
    const onValueChange = vi.fn();
    render(
      <TreeSelect
        label="Team"
        multiple
        items={items}
        defaultValue={["design", "mobile"]}
        onValueChange={onValueChange}
      />
    );
    await userEvent.click(field());
    await userEvent.keyboard("wéb");
    expect(screen.getAllByRole("treeitem")).toHaveLength(2);
    await userEvent.keyboard("{Enter}");
    expect(onValueChange).toHaveBeenLastCalledWith(["eng", "design"]);
    await userEvent.keyboard("{Enter}");
    expect(onValueChange).toHaveBeenLastCalledWith(["mobile", "design"]);
    await userEvent.keyboard("x");
    expect(screen.getByRole("status")).toHaveTextContent("No options");
    await userEvent.keyboard("{Escape}");
    expect(screen.getAllByRole("treeitem").length).toBeGreaterThan(2);
    await userEvent.keyboard("{Escape}");
    expect(screen.queryByRole("tree")).toBeNull();
  });

  it("does not choose an item with others inside when only the last ones count", async () => {
    const onValueChange = vi.fn();
    render(
      <TreeSelect
        label="Team"
        items={items}
        parentsSelectable={false}
        onValueChange={onValueChange}
      />
    );
    await userEvent.click(field());
    await userEvent.click(screen.getByText("Engineering"));
    expect(onValueChange).not.toHaveBeenCalled();
    await userEvent.click(screen.getByText("Web"));
    expect(onValueChange).toHaveBeenCalledWith(["web"]);
  });

  it("takes chips off with Backspace, and all of them with the clear button", async () => {
    const onValueChange = vi.fn();
    render(
      <TreeSelect
        label="Team"
        multiple
        maxVisibleChips={1}
        items={items}
        defaultValue={["web", "design"]}
        onValueChange={onValueChange}
      />
    );
    expect(screen.getByText("+1 more")).toBeInTheDocument();
    field().focus();
    await userEvent.keyboard("{Backspace}");
    expect(onValueChange).toHaveBeenLastCalledWith(["web"]);
    await userEvent.click(screen.getByRole("button", { name: "Clear" }));
    expect(onValueChange).toHaveBeenLastCalledWith([]);
    expect(field()).toHaveFocus();
  });

  it("chooses everything with one box", async () => {
    render(<TreeSelect label="Team" multiple showSelectAll items={items} />);
    await userEvent.click(field());
    await userEvent.click(screen.getByRole("checkbox", { name: "Select all" }));
    expect(field()).toHaveAccessibleName("Team Engineering, Design");
  });

  it("goes with a form: required, sent and reset", () => {
    render(
      <form data-testid="form">
        <TreeSelect label="Team" name="team" required items={items} />
        <TreeSelect label="Other" name="other" items={items} defaultValue={["web"]} />
      </form>
    );
    const form = screen.getByTestId<HTMLFormElement>("form");
    expect(form.checkValidity()).toBe(false);
    expect(new FormData(form).getAll("other")).toEqual(["web"]);
    const other = screen.getByRole("button", { name: /^Other/ });
    fireEvent.keyDown(other, { key: "Delete" });
    expect(new FormData(form).getAll("other")).toEqual([]);
    fireEvent.reset(form);
    expect(new FormData(form).getAll("other")).toEqual(["web"]);
  });

  it("closes alone in a dialog, and takes the state of the field around it", async () => {
    render(
      <Dialog defaultOpen title="Edit">
        <FormField label="Team" helperText="One" disabled={false} invalid>
          <TreeSelect items={items} />
        </FormField>
      </Dialog>
    );
    expect(field()).toHaveAccessibleDescription("One");
    expect(field()).toBeInvalid();
    await userEvent.click(field());
    await userEvent.keyboard("{Escape}");
    expect(screen.queryByRole("tree")).toBeNull();
    expect(screen.getByRole("dialog", { name: "Edit" })).toBeInTheDocument();
  });

  it("cannot be opened when it is read only", async () => {
    render(<TreeSelect label="Team" readOnly items={items} defaultValue={["web"]} />);
    await userEvent.click(field());
    expect(screen.queryByRole("tree")).toBeNull();
    expect(screen.queryByRole("button", { name: "Clear" })).toBeNull();
  });
});

describe("TreeSelect: opening, closing and searching", () => {
  const items = [
    { id: "a", label: "Alpha", items: [{ id: "b", label: "Beta" }] },
    { id: "c", label: "Gamma" },
  ];

  it("closes without a change when the chosen item is pressed again", async () => {
    const onValueChange = vi.fn();
    render(
      <TreeSelect label="Team" items={items} defaultValue={["c"]} onValueChange={onValueChange} />
    );
    const field = screen.getByRole("button", { name: /^Team/ });
    await userEvent.click(field);
    await userEvent.click(screen.getByRole("treeitem", { name: "Gamma" }));
    expect(screen.queryByRole("tree")).toBeNull();
    await userEvent.click(field);
    screen.getByRole("treeitem", { name: "Gamma" }).focus();
    await userEvent.keyboard("{Enter}");
    expect(screen.queryByRole("tree")).toBeNull();
    expect(onValueChange).not.toHaveBeenCalled();
  });

  it("stays open with closeOnSelect={false}", async () => {
    render(<TreeSelect label="Team" items={items} closeOnSelect={false} />);
    await userEvent.click(screen.getByRole("button", { name: /^Team/ }));
    await userEvent.click(screen.getByRole("treeitem", { name: "Gamma" }));
    expect(screen.getByRole("tree")).toBeInTheDocument();
  });

  it("forgets the search when the page closes it", async () => {
    const { rerender } = render(<TreeSelect label="Team" items={items} open />);
    await userEvent.type(screen.getByRole("textbox"), "gam");
    rerender(<TreeSelect label="Team" items={items} open={false} />);
    rerender(<TreeSelect label="Team" items={items} open />);
    expect(screen.getByRole("textbox")).toHaveValue("");
  });

  it("searches in the text of getItemText", async () => {
    render(
      <TreeSelect label="Team" items={items} open getItemText={(item) => `number ${item.id}`} />
    );
    await userEvent.type(screen.getByRole("textbox"), "number c");
    expect(screen.getAllByRole("treeitem")).toHaveLength(1);
  });
});
