import { act, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";

import { Toolbar, type ToolbarEntry } from "uireload/components/toolbar";

const ITEMS: ToolbarEntry[] = [
  { id: "bold", label: "Bold", icon: <svg />, pressed: true },
  { id: "italic", label: "Italic", icon: <svg />, pressed: false },
  { type: "separator" },
  { id: "link", label: "Link", icon: <svg />, disabled: true },
  { id: "insert", label: "Insert", items: [{ id: "table", label: "Table" }] },
  { type: "spacer" },
  { id: "save", label: "Save", overflow: "never" },
];
const button = (name: string) => screen.getByRole("button", { name });

/** jsdom lays nothing out: every action is 50 wide here, and the toolbar as wide as it is told. */
function fakeWidth(width: number) {
  vi.spyOn(HTMLElement.prototype, "clientWidth", "get").mockReturnValue(width);
  vi.spyOn(HTMLElement.prototype, "scrollWidth", "get").mockImplementation(function (
    this: HTMLElement
  ) {
    return this.querySelectorAll("[data-uir-toolbar-item]").length * 50;
  });
}
afterEach(() => vi.restoreAllMocks());

describe("Toolbar", () => {
  it("names its actions, also the ones that are only an icon", () => {
    render(<Toolbar label="Format" items={ITEMS} />);
    expect(screen.getByRole("toolbar", { name: "Format" })).toBeInTheDocument();
    expect(button("Bold")).toHaveAttribute("aria-pressed", "true");
    expect(button("Italic")).toHaveAttribute("aria-pressed", "false");
    expect(button("Save")).not.toHaveAttribute("aria-pressed");
    expect(screen.getAllByRole("separator")).toHaveLength(1);
    expect(screen.queryByRole("button", { name: "More actions" })).toBeNull();
  });

  it("is one tab stop, moves with its own arrows and remembers its place", async () => {
    const user = userEvent.setup();
    render(
      <>
        <Toolbar label="Format" items={ITEMS} />
        <button>After</button>
      </>
    );
    await user.tab();
    expect(button("Bold")).toHaveFocus();
    await user.keyboard("{ArrowRight}{ArrowRight}");
    expect(button("Link")).toHaveFocus();
    await user.keyboard("{ArrowDown}");
    expect(button("Link")).toHaveFocus();
    await user.keyboard("{End}{ArrowRight}");
    expect(button("Bold")).toHaveFocus();
    await user.keyboard("{ArrowLeft}");
    expect(button("Save")).toHaveFocus();
    await user.tab();
    expect(button("After")).toHaveFocus();
    await user.tab({ shift: true });
    expect(button("Save")).toHaveFocus();
  });

  it("mirrors the arrows in right-to-left", async () => {
    const user = userEvent.setup();
    render(<Toolbar label="Format" items={ITEMS} dir="rtl" />);
    await user.tab();
    await user.keyboard("{ArrowLeft}");
    expect(button("Italic")).toHaveFocus();
  });

  it("runs actions, but not a disabled one", async () => {
    const onAction = vi.fn();
    const onSelect = vi.fn();
    render(
      <Toolbar
        label="Format"
        items={[...ITEMS, { id: "print", label: "Print", onSelect }]}
        onAction={onAction}
      />
    );
    await userEvent.click(button("Bold"));
    await userEvent.click(button("Link"));
    await userEvent.click(button("Print"));
    expect(onAction.mock.calls).toEqual([["bold"], ["print"]]);
    expect(onSelect).toHaveBeenCalledOnce();
  });

  it("opens the menu of an action", async () => {
    const onAction = vi.fn();
    render(<Toolbar label="Format" items={ITEMS} onAction={onAction} />);
    act(() => button("Insert").focus());
    await userEvent.keyboard("{ArrowDown}");
    await userEvent.click(await screen.findByRole("menuitem", { name: "Table" }));
    expect(onAction).toHaveBeenCalledExactlyOnceWith("table");
    expect(button("Insert")).toHaveFocus();
  });

  it("moves what does not fit into a menu, and keeps switches and menus working there", async () => {
    fakeWidth(160);
    const onAction = vi.fn();
    render(<Toolbar label="Format" items={ITEMS} onAction={onAction} />);
    const shown = screen
      .getAllByRole("button")
      .map((node) => node.getAttribute("aria-label") ?? node.textContent);
    expect(shown).toEqual(["Bold", "Save", "More actions"]);
    await userEvent.click(button("More actions"));
    const italic = await screen.findByRole("menuitemcheckbox", { name: "Italic" });
    expect(italic).toHaveAttribute("aria-checked", "false");
    expect(screen.getByRole("menuitem", { name: "Link" })).toHaveAttribute("aria-disabled", "true");
    expect(screen.getByRole("menuitem", { name: "Insert" })).toHaveAttribute(
      "aria-haspopup",
      "menu"
    );
    await userEvent.click(italic);
    expect(onAction).toHaveBeenCalledExactlyOnceWith("italic");
  });

  it("keeps an action in the menu when it always belongs there", async () => {
    render(
      <Toolbar
        label="File"
        items={[
          { id: "open", label: "Open" },
          { type: "separator" },
          { id: "delete", label: "Delete", overflow: "always" },
        ]}
      />
    );
    expect(screen.queryByRole("button", { name: "Delete" })).toBeNull();
    expect(screen.queryByRole("separator")).toBeNull();
    await userEvent.click(button("More actions"));
    await waitFor(() =>
      expect(screen.getByRole("menuitem", { name: "Delete" })).toBeInTheDocument()
    );
    expect(screen.queryByRole("separator")).toBeNull();
  });

  it("leaves the keys of a custom control alone", async () => {
    const user = userEvent.setup();
    render(
      <Toolbar
        label="Find"
        items={[
          { type: "custom", id: "find", content: <input aria-label="Find" /> },
          { id: "next", label: "Next" },
        ]}
      />
    );
    await user.tab();
    await user.keyboard("{ArrowRight}");
    expect(screen.getByRole("textbox")).toHaveFocus();
    await user.tab();
    expect(button("Next")).toHaveFocus();
  });
});
