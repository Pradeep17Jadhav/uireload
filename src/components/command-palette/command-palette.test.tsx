import { useState } from "react";
import { act, fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { CommandPalette, type CommandItem } from "uireload/components/command-palette";
import { flatten, rank } from "./search";

const items: CommandItem[] = [
  { id: "home", label: "Home", group: "Pages", href: "/home" },
  { id: "orders", label: "Orders", group: "Pages", description: "What was bought" },
  { id: "invoice", label: "New invoice", group: "Actions", keywords: ["bill"], shortcut: "mod+i" },
  {
    id: "theme",
    label: "Change theme",
    group: "Actions",
    items: [
      { id: "light", label: "Light" },
      { id: "dark", label: "Dark" },
    ],
  },
  { id: "export", label: "Export", group: "Actions", disabled: true },
];
const field = () => screen.getByRole("combobox");
const options = () => screen.queryAllByRole("option").map((option) => option.textContent);
const active = () => {
  const id = field().getAttribute("aria-activedescendant");
  return id === null ? null : document.getElementById(id)?.textContent;
};

describe("rank", () => {
  const item = items[2] as CommandItem;
  it("puts the start of the label first, then words in it, then other words", () => {
    expect(rank(item, "new")).toBeGreaterThan(rank(item, "invoice"));
    expect(rank(item, "invoice")).toBeGreaterThan(rank(item, "bill"));
    expect(rank(item, "bill")).toBeGreaterThan(0);
  });
  it("needs every word, and takes a shortened one of three letters or more", () => {
    expect(rank(item, "new order")).toBe(0);
    expect(rank(item, "nwin")).toBeGreaterThan(0);
    expect(rank(item, "wv")).toBe(0);
    expect(rank({ id: "e", label: "Évora" }, "evo")).toBeGreaterThan(0);
  });
  it("finds what is inside other items", () => {
    const dark = flatten(items, true).find((found) => found.item.id === "dark");
    expect(dark?.path.map((above) => above.id)).toEqual(["theme"]);
    expect(flatten(items, false)).toHaveLength(items.length);
  });
});

describe("CommandPalette", () => {
  it("opens and closes with its key, and gives the cursor to the field", async () => {
    render(<CommandPalette items={items} />);
    expect(screen.queryByRole("dialog")).toBeNull();
    fireEvent.keyDown(document.body, { key: "k", ctrlKey: true });
    expect(await screen.findByRole("dialog", { name: "Commands" })).toBeInTheDocument();
    await vi.waitFor(() => expect(field()).toHaveFocus());
    await userEvent.keyboard("{Escape}");
    await vi.waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  });

  it("groups the items, and searches as people type", async () => {
    render(<CommandPalette display="inline" items={items} />);
    const pages = screen.getByRole("group", { name: "Pages" });
    expect(within(pages).getAllByRole("option")).toHaveLength(2);
    await userEvent.type(field(), "bill");
    expect(screen.getAllByRole("option")).toHaveLength(1);
    expect(active()).toContain("New invoice");
    await userEvent.clear(field());
    await userEvent.type(field(), "zzz");
    expect(screen.getByText("Nothing found for “zzz”")).toBeInTheDocument();
    expect(field()).not.toHaveAttribute("aria-activedescendant");
  });

  it("moves with the arrows, past the ends and over what is disabled", async () => {
    render(<CommandPalette display="inline" items={items} />);
    await userEvent.click(field());
    expect(active()).toContain("Home");
    await userEvent.keyboard("{ArrowUp}");
    expect(active()).toContain("Change theme");
    await userEvent.keyboard("{ArrowDown}{ArrowDown}");
    expect(active()).toContain("Orders");
  });

  it("chooses with Enter and with a press, and then closes", async () => {
    const onSelect = vi.fn();
    const own = vi.fn();
    const onOpenChange = vi.fn();
    render(
      <CommandPalette
        defaultOpen
        items={[{ id: "a", label: "Do it", onSelect: own }, ...items]}
        onSelect={onSelect}
        onOpenChange={onOpenChange}
      />
    );
    await userEvent.type(field(), "{Enter}");
    expect(own).toHaveBeenCalledTimes(1);
    expect(onSelect.mock.calls[0]?.[0]).toMatchObject({ id: "a" });
    expect(onOpenChange).toHaveBeenLastCalledWith(false);
  });

  it("does nothing for a disabled item, and lets a router take a link", async () => {
    const onSelect = vi.fn((_item: CommandItem, event: { preventDefault: () => void }) =>
      event.preventDefault()
    );
    render(<CommandPalette display="inline" items={items} onSelect={onSelect} />);
    await userEvent.click(screen.getByRole("option", { name: "Export" }));
    expect(onSelect).not.toHaveBeenCalled();
    const home = screen.getByRole("option", { name: "Home" });
    expect(home).toHaveAttribute("href", "/home");
    await userEvent.click(home);
    expect(onSelect).toHaveBeenCalledTimes(1);
  });

  it("opens a list inside a list, and comes back with Backspace", async () => {
    render(<CommandPalette display="inline" items={items} />);
    await userEvent.type(field(), "theme{Enter}");
    expect(options()).toEqual(["Light", "Dark"]);
    expect(field()).toHaveValue("");
    await userEvent.type(field(), "{Backspace}");
    expect(options()).toHaveLength(5);
    expect(active()).toContain("Change theme");
  });

  it("finds what is inside a list, and says where it is", async () => {
    const { rerender } = render(<CommandPalette display="inline" items={items} />);
    await userEvent.type(field(), "dark");
    expect(options()).toEqual(["Change theme / Dark"]);
    rerender(<CommandPalette display="inline" items={items} searchInside={false} />);
    expect(options()).toEqual([]);
  });

  it("shows recent ones first, a preview, and results as a server sent them", async () => {
    function Server() {
      const [query, setQuery] = useState("");
      return (
        <CommandPalette
          display="inline"
          items={items}
          filter={false}
          query={query}
          onQueryChange={setQuery}
          recent={["dark"]}
          renderPreview={(item) => <p>About {item.label}</p>}
        />
      );
    }
    render(<Server />);
    expect(options()[0]).toBe("Change theme / Dark");
    expect(screen.getByText("About Dark")).toBeInTheDocument();
    await userEvent.type(field(), "zzz");
    expect(options()).toHaveLength(5);
  });

  it("makes the keys of the items work on the page when asked to", () => {
    const run = vi.fn();
    const bound = [{ id: "s", label: "Save", shortcut: "mod+s", onSelect: run }];
    const { rerender } = render(<CommandPalette items={bound} />);
    fireEvent.keyDown(document.body, { key: "s", ctrlKey: true });
    expect(run).not.toHaveBeenCalled();
    rerender(<CommandPalette items={bound} bindShortcuts />);
    fireEvent.keyDown(document.body, { key: "s", ctrlKey: true });
    expect(run).toHaveBeenCalledTimes(1);
  });
});

describe("CommandPalette: actions of a row", () => {
  const setup = () => {
    const calls = { open: vi.fn(), hour: vi.fn(), onSelect: vi.fn() };
    render(
      <CommandPalette
        display="inline"
        onSelect={calls.onSelect}
        items={[
          {
            id: "eur",
            label: "EURUSD",
            onSelect: calls.open,
            actions: [
              { id: "15m", label: "15m", current: true },
              { id: "1h", label: "1h", onSelect: calls.hour },
            ],
          },
          { id: "gbp", label: "GBPUSD" },
        ]}
      />
    );
    return calls;
  };
  const activeName = (): string | null | undefined => {
    const id = field().getAttribute("aria-activedescendant") ?? "";
    const element = document.getElementById(id);
    return element?.getAttribute("aria-label") ?? element?.textContent;
  };

  it("goes along the row with the arrow keys, and back to the item", async () => {
    setup();
    await userEvent.click(field());
    await userEvent.keyboard("{ArrowRight}");
    expect(activeName()).toBe("EURUSD, 15m");
    await userEvent.keyboard("{ArrowRight}{ArrowRight}");
    expect(activeName()).toBe("EURUSD, 1h");
    await userEvent.keyboard("{ArrowLeft}{ArrowLeft}");
    expect(activeName()).toBe("EURUSD");
    await userEvent.keyboard("{ArrowRight}{ArrowDown}");
    expect(activeName()).toBe("GBPUSD");
  });

  it("chooses an action with Enter or a press, and not the item", async () => {
    const { open, hour, onSelect } = setup();
    await userEvent.type(field(), "eur{ArrowRight}{ArrowRight}{Enter}");
    expect(hour).toHaveBeenCalledOnce();
    expect(onSelect.mock.calls[0]?.[0]).toMatchObject({ id: "eur" });
    expect(onSelect.mock.calls[0]?.[2]).toMatchObject({ id: "1h" });
    await userEvent.click(screen.getByRole("option", { name: "EURUSD, 1h" }));
    expect(hour).toHaveBeenCalledTimes(2);
    expect(open).not.toHaveBeenCalled();
  });

  it("leaves the arrow keys to the text until its end", async () => {
    setup();
    await userEvent.type(field(), "eur{ArrowLeft}{ArrowRight}");
    expect(activeName()).toBe("EURUSD");
    await userEvent.keyboard("{ArrowRight}");
    expect(activeName()).toBe("EURUSD, 15m");
  });

  it("marks the one in use, and holds no button inside an option", () => {
    setup();
    expect(screen.getByRole("option", { name: "EURUSD, 15m" })).toHaveAttribute(
      "aria-current",
      "true"
    );
    expect(screen.queryAllByRole("button")).toHaveLength(0);
  });
});

describe("CommandPalette: keys of the page", () => {
  const press = (key: string): KeyboardEvent => {
    const event = new KeyboardEvent("keydown", {
      key,
      ctrlKey: true,
      bubbles: true,
      cancelable: true,
    });
    act(() => void document.body.dispatchEvent(event));
    return event;
  };

  it("leaves a shortcut to the browser when its item has nothing to do", () => {
    const onSelect = vi.fn();
    render(
      <CommandPalette
        bindShortcuts
        items={[
          { id: "a", label: "A", shortcut: "mod+j", items: [{ id: "b", label: "B" }] },
          { id: "c", label: "C", shortcut: "mod+i", onSelect },
        ]}
      />
    );
    expect(press("j").defaultPrevented).toBe(false);
    expect(press("i").defaultPrevented).toBe(true);
    expect(onSelect).toHaveBeenCalledOnce();
  });

  it("opens with the key of hotkey, and with none for null", () => {
    const { rerender } = render(<CommandPalette items={[]} hotkey={null} />);
    press("k");
    expect(screen.queryByRole("dialog")).toBeNull();
    rerender(<CommandPalette items={[]} hotkey="mod+p" />);
    press("p");
    expect(screen.getByRole("dialog")).toBeInTheDocument();
  });
});
