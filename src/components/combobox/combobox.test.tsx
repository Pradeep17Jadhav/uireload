import { useState } from "react";
import { act, render, screen, fireEvent } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { Combobox, type ComboboxOption } from "uireload/components/combobox";

const FRUIT: ComboboxOption[] = [
  { value: "apple", label: "Apple" },
  { value: "banana", label: "Banana" },
  { value: "cherry", label: "Cherry", disabled: true },
  { value: "creme", label: "Crème brûlée", description: "Dessert" },
];

function input() {
  return screen.getByRole("combobox");
}

describe("Combobox", () => {
  it("is an ARIA combobox wired to its listbox", async () => {
    render(<Combobox id="f" label="Fruit" options={FRUIT} />);
    expect(input()).toHaveAttribute("aria-expanded", "false");
    expect(input()).toHaveAttribute("aria-autocomplete", "list");
    await userEvent.click(input());
    expect(input()).toHaveAttribute("aria-expanded", "true");
    expect(input()).toHaveAttribute("aria-controls", "f-listbox");
    expect(screen.getAllByRole("option")).toHaveLength(4);
  });

  it("filters as you type, ignoring case and accents, and picks with Enter", async () => {
    const onChange = vi.fn();
    render(<Combobox id="f" label="Fruit" options={FRUIT} onValueChange={onChange} />);
    await userEvent.type(input(), "CREME");
    expect(screen.getAllByRole("option")).toHaveLength(1);
    expect(input()).toHaveAttribute("aria-activedescendant", "f-option-0");
    await userEvent.keyboard("{Enter}");
    expect(onChange).toHaveBeenCalledWith(FRUIT[3]);
    expect(input()).toHaveValue("Crème brûlée");
    expect(input()).toHaveAttribute("aria-expanded", "false");
  });

  it("moves with the arrows and skips disabled options", async () => {
    const onChange = vi.fn();
    render(<Combobox id="f" label="Fruit" options={FRUIT} onValueChange={onChange} />);
    input().focus();
    await userEvent.keyboard("{ArrowDown}");
    expect(input()).toHaveAttribute("aria-activedescendant", "f-option-0");
    await userEvent.keyboard("{ArrowDown}{ArrowDown}");
    expect(input()).toHaveAttribute("aria-activedescendant", "f-option-3");
    await userEvent.keyboard("{ArrowUp}");
    expect(input()).toHaveAttribute("aria-activedescendant", "f-option-1");
    await userEvent.keyboard("{Enter}");
    expect(onChange).toHaveBeenCalledWith(FRUIT[1]);
  });

  it("selects with a click and shows a selected state", async () => {
    render(<Combobox id="f" label="Fruit" options={FRUIT} defaultValue={FRUIT[0]} />);
    expect(input()).toHaveValue("Apple");
    await userEvent.click(input());
    expect(screen.getByRole("option", { name: "Apple" })).toHaveAttribute("aria-selected", "true");
    await userEvent.click(screen.getByRole("option", { name: "Banana" }));
    expect(input()).toHaveValue("Banana");
  });

  it("puts the label back on blur unless custom values are allowed", async () => {
    const { unmount } = render(
      <>
        <Combobox id="f" label="Fruit" options={FRUIT} defaultValue={FRUIT[0]} />
        <button type="button">next</button>
      </>
    );
    await userEvent.clear(input());
    await userEvent.type(input(), "zzz");
    await userEvent.click(screen.getByRole("button", { name: "next" }));
    expect(input()).toHaveValue("Apple");
    unmount();

    const onInputChange = vi.fn();
    render(
      <>
        <Combobox
          id="g"
          label="Symbol"
          options={FRUIT}
          allowCustomValue
          onInputChange={onInputChange}
        />
        <button type="button">next</button>
      </>
    );
    await userEvent.type(input(), "TCS");
    await userEvent.click(screen.getByRole("button", { name: "next" }));
    expect(input()).toHaveValue("TCS");
    expect(onInputChange).toHaveBeenLastCalledWith("TCS", "input");
  });

  it("clears with Escape when closed and with the clear button", async () => {
    const onChange = vi.fn();
    render(
      <Combobox
        id="f"
        label="Fruit"
        options={FRUIT}
        defaultValue={FRUIT[1]}
        onValueChange={onChange}
      />
    );
    input().focus();
    await userEvent.keyboard("{Escape}");
    expect(onChange).toHaveBeenLastCalledWith(null);
    expect(input()).toHaveValue("");

    await userEvent.type(input(), "App");
    await userEvent.click(screen.getByRole("button", { name: "Clear" }));
    expect(input()).toHaveValue("");
  });

  it("shows no-options and loading rows", async () => {
    const { rerender } = render(<Combobox id="f" label="Fruit" options={FRUIT} />);
    await userEvent.type(input(), "xyz");
    expect(screen.getByText("No options")).toBeInTheDocument();
    rerender(<Combobox id="f" label="Fruit" options={[]} loading />);
    expect(screen.getByText("Loading")).toBeInTheDocument();
  });

  it("works with arbitrary objects, custom rendering and server-side filtering", async () => {
    interface Stock {
      symbol: string;
      exchange: string;
    }
    const stocks: Stock[] = [
      { symbol: "TCS", exchange: "NSE" },
      { symbol: "INFY", exchange: "BSE" },
    ];
    function Harness() {
      const [value, setValue] = useState<Stock | null>(null);
      return (
        <>
          <Combobox<Stock>
            id="s"
            label="Stock"
            options={stocks}
            value={value}
            onValueChange={setValue}
            getOptionLabel={(o) => o.symbol}
            getOptionKey={(o) => `${o.exchange}:${o.symbol}`}
            filterOptions={(items) => items}
            renderOption={(o) => (
              <span>
                <strong>{o.symbol}</strong> {o.exchange}
              </span>
            )}
          />
          <output>{value?.exchange ?? "none"}</output>
        </>
      );
    }
    render(<Harness />);
    await userEvent.type(input(), "zz");
    expect(screen.getAllByRole("option")).toHaveLength(2);
    await userEvent.click(screen.getByText("BSE"));
    expect(screen.getByRole("status")).toHaveTextContent("BSE");
    expect(input()).toHaveValue("INFY");
  });

  it("opens on focus when asked, and caps the menu height", async () => {
    render(<Combobox id="f" label="Fruit" options={FRUIT} openOnFocus menuMaxHeight={100} />);
    act(() => input().focus());
    expect(screen.getByRole("listbox").style.maxBlockSize).toBe("100px");
    await userEvent.keyboard("{Escape}");
    expect(input()).toHaveAttribute("aria-expanded", "false");
  });

  it("does nothing when disabled", () => {
    render(<Combobox id="f" label="Fruit" options={FRUIT} disabled />);
    expect(input()).toBeDisabled();
    expect(screen.queryByRole("listbox")).toBeNull();
  });
});

describe("Combobox: composition and empty results", () => {
  const CITIES: ComboboxOption[] = [
    { value: "p", label: "Pune" },
    { value: "d", label: "Delhi" },
  ];

  it("ignores Enter while an input method is composing", async () => {
    const onChange = vi.fn();
    render(<Combobox label="City" options={CITIES} onValueChange={onChange} />);
    const input = screen.getByRole("combobox", { name: "City" });
    await userEvent.type(input, "Pu");
    fireEvent.keyDown(input, { key: "Enter", isComposing: true });
    expect(onChange).not.toHaveBeenCalled();
  });

  it("says that nothing matched outside the listbox, which may hold only options", async () => {
    render(<Combobox label="City" options={CITIES} />);
    await userEvent.type(screen.getByRole("combobox", { name: "City" }), "zzz");
    const statuses = screen.getAllByRole("status");
    expect(statuses.some((status) => status.textContent !== "")).toBe(true);
    for (const status of statuses) expect(status.closest('[role="listbox"]')).toBeNull();
  });
});

describe("Combobox with groups", () => {
  const options = [
    { value: "pune", label: "Pune", group: "India" },
    { value: "osaka", label: "Osaka", group: "Japan" },
    { value: "delhi", label: "Delhi", group: "India" },
  ];

  it("puts options under their heading, and the arrows follow what is seen", async () => {
    const onValueChange = vi.fn();
    render(<Combobox id="g" label="City" options={options} onValueChange={onValueChange} />);
    const field = screen.getByRole("combobox");
    await userEvent.click(field);
    const india = screen.getByRole("group", { name: "India" });
    expect([...india.querySelectorAll("[role=option]")].map((o) => o.textContent)).toEqual([
      "Pune",
      "Delhi",
    ]);
    await userEvent.type(field, "{ArrowDown}{ArrowDown}{Enter}");
    expect(field).toHaveValue("Delhi");
  });

  it("drops a heading that nothing is left under", async () => {
    render(<Combobox id="g" label="City" options={options} />);
    await userEvent.type(screen.getByRole("combobox"), "osa");
    expect(screen.queryByRole("group", { name: "India" })).toBeNull();
    expect(screen.getByRole("group", { name: "Japan" })).toBeInTheDocument();
  });
});

describe("Combobox: marks", () => {
  it("marks what was typed, and not while it only shows the choice", async () => {
    render(
      <Combobox label="City" highlightMatches defaultValue="Zürich" options={["Zürich", "Oslo"]} />
    );
    const input = screen.getByRole("combobox");
    await userEvent.click(input);
    expect(document.querySelector("mark")).toBeNull();
    await userEvent.clear(input);
    await userEvent.type(input, "zur");
    expect(document.querySelector("mark")).toHaveTextContent("Zür");
    expect(screen.getByRole("option")).toHaveTextContent("Zürich");
  });
});

describe("Combobox: results from a server", () => {
  it("shows the options as they come with filterOptions={false}", async () => {
    render(<Combobox label="Fruit" options={FRUIT} filterOptions={false} />);
    await userEvent.type(input(), "zzz");
    expect(screen.getAllByRole("option")).toHaveLength(FRUIT.length);
  });

  it("does not open an empty list that has nothing to say", async () => {
    render(<Combobox label="Fruit" options={FRUIT} noOptionsText={null} />);
    await userEvent.type(input(), "zzz");
    expect(input()).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByRole("listbox")).toBeNull();
    await userEvent.clear(input());
    expect(input()).toHaveAttribute("aria-expanded", "true");
  });

  it("reserves the helper row, so a message does not push the form down", () => {
    const { container, rerender } = render(
      <Combobox label="Pick" options={FRUIT} reserveHelperSpace />
    );
    const helper = () => container.querySelector(".uir-combobox__helper");
    expect(helper()).toHaveAttribute("data-reserved", "");
    expect(helper()).toHaveAttribute("aria-hidden", "true");
    rerender(<Combobox label="Pick" options={FRUIT} reserveHelperSpace helperText="Pick one" />);
    expect(helper()).toHaveTextContent("Pick one");
    expect(helper()).not.toHaveAttribute("data-reserved");
    expect(helper()).not.toHaveAttribute("aria-hidden");
  });

  it("does not draw its options while it is closed", async () => {
    const renderOption = vi.fn((option: (typeof FRUIT)[number]) => option.label);
    render(<Combobox label="Fruit" options={FRUIT} renderOption={renderOption} />);
    expect(renderOption).not.toHaveBeenCalled();
    await userEvent.click(input());
    expect(renderOption).toHaveBeenCalled();
  });
});

describe("Combobox: floating-label notch", () => {
  it("cuts the outline's gap with a hidden legend, and keeps the label as the name", () => {
    const { container, getByRole } = render(
      <Combobox id="f" label="Fruit" required floatingLabel options={FRUIT} />
    );
    const outline = container.querySelector(".uir-floating-notch__outline");
    expect(outline?.tagName).toBe("FIELDSET");
    expect(outline).toHaveAttribute("aria-hidden", "true");
    expect(outline?.querySelector("legend")).toHaveTextContent("Fruit *");
    expect(container.querySelector(".uir-floating-notch__halo")?.tagName).toBe("FIELDSET");
    expect(getByRole("combobox", { name: /Fruit/ })).toBeInTheDocument();
  });

  it("opens the gap while the list is open, and draws no notch without a floating label", () => {
    const { container, getByRole } = render(
      <Combobox id="f" label="Fruit" floatingLabel options={FRUIT} />
    );
    const input = getByRole("combobox", { name: /Fruit/ });
    fireEvent.focus(input);
    fireEvent.click(input);
    expect(container.querySelector("[data-floating-notch]")).toHaveAttribute("data-notch-raised");

    const plain = render(<Combobox id="g" label="Fruit" options={FRUIT} />);
    expect(plain.container.querySelector(".uir-floating-notch")).toBeNull();
  });
});

describe("Combobox: read-only, and its own equality", () => {
  const options = [
    { value: "a", label: "Alpha" },
    { value: "b", label: "Beta" },
  ];

  it("keeps the value on Escape when it cannot be changed", () => {
    const onValueChange = vi.fn();
    render(
      <Combobox
        label="Letter"
        readOnly
        options={options}
        defaultValue={options[0]}
        onValueChange={onValueChange}
      />
    );
    fireEvent.keyDown(screen.getByRole("combobox"), { key: "Escape" });
    expect(onValueChange).not.toHaveBeenCalled();
    expect(screen.getByRole("combobox")).toHaveValue("Alpha");
  });

  it("marks the option that `isOptionEqualToValue` says is chosen", async () => {
    render(
      <Combobox
        label="Letter"
        options={options}
        defaultValue={{ value: "A", label: "Alpha" }}
        isOptionEqualToValue={(a, b) => a.value.toLowerCase() === b.value.toLowerCase()}
      />
    );
    await userEvent.click(screen.getByRole("combobox"));
    expect(screen.getByRole("option", { name: "Alpha" })).toHaveAttribute("aria-selected", "true");
  });
});
