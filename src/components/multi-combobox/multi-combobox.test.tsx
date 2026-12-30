import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { MultiCombobox, type MultiComboboxOption } from "uireload/components/multi-combobox";

const OPTIONS: MultiComboboxOption[] = [
  { value: "asha", label: "Asha", group: "Design" },
  { value: "mei", label: "Mei", group: "Design" },
  { value: "tom", label: "Tom", group: "Finance", disabled: true },
  { value: "sofia", label: "Sofia", description: "Payroll", group: "Finance" },
];
const [ASHA, MEI, , SOFIA] = OPTIONS as [
  MultiComboboxOption,
  MultiComboboxOption,
  MultiComboboxOption,
  MultiComboboxOption,
];
const box = () => screen.getByRole("combobox");
const names = (value: readonly MultiComboboxOption[] | undefined) =>
  value?.map((option) => option.value);

function setup(
  props: Partial<React.ComponentProps<typeof MultiCombobox<MultiComboboxOption>>> = {}
) {
  const onValueChange = vi.fn<(value: MultiComboboxOption[]) => void>();
  const view = render(
    <MultiCombobox label="People" options={OPTIONS} onValueChange={onValueChange} {...props} />
  );
  return { ...view, last: () => names(onValueChange.mock.lastCall?.[0]), onValueChange };
}

describe("MultiCombobox", () => {
  it("adds and takes out options without closing", async () => {
    const { last } = setup();
    await userEvent.click(box());
    await userEvent.click(screen.getByRole("option", { name: "Asha" }));
    await userEvent.click(screen.getByRole("option", { name: "Mei" }));
    expect(last()).toEqual(["asha", "mei"]);
    expect(screen.getByRole("option", { name: "Asha" })).toHaveAttribute("aria-selected", "true");
    await userEvent.click(screen.getByRole("option", { name: "Asha" }));
    expect(last()).toEqual(["mei"]);
  });

  it("filters while typing, by label and description, and Enter takes the match", async () => {
    const { last } = setup();
    await userEvent.type(box(), "payr");
    expect(screen.getAllByRole("option")).toHaveLength(1);
    await userEvent.keyboard("{Enter}");
    expect(last()).toEqual(["sofia"]);
    expect(box()).toHaveValue("");
  });

  it("tells why the typed text changed, as Combobox does", async () => {
    const onInputChange = vi.fn();
    const calls = (): unknown[] => onInputChange.mock.calls.splice(0);
    render(
      <MultiCombobox label="People" options={["Asha", "Mei"]} onInputChange={onInputChange} />
    );
    await userEvent.type(screen.getByRole("combobox"), "a");
    expect(calls()).toEqual([["a", "input"]]);
    await userEvent.keyboard("{Enter}");
    expect(calls()).toEqual([["", "select"]]);
    await userEvent.keyboard("m{Escape}{Escape}");
    expect(calls()).toEqual([
      ["m", "input"],
      ["", "clear"],
    ]);
    await userEvent.keyboard("m");
    await userEvent.tab();
    expect(calls()).toEqual([
      ["m", "input"],
      ["", "reset"],
    ]);
  });

  it("skips disabled options with the arrow keys", async () => {
    const { last } = setup();
    await userEvent.click(box());
    await userEvent.keyboard("{ArrowDown}{ArrowDown}{ArrowDown}{Enter}");
    expect(last()).toEqual(["sofia"]);
  });

  it("removes with the chip's button, Backspace and the clear button", async () => {
    const { last } = setup({ defaultValue: [ASHA, MEI, SOFIA] });
    await userEvent.click(screen.getByRole("button", { name: "Remove Mei" }));
    expect(last()).toEqual(["asha", "sofia"]);
    await userEvent.click(box());
    await userEvent.keyboard("{Backspace}");
    if (last()?.length === 2) await userEvent.keyboard("{Backspace}");
    expect(last()).toEqual(["asha"]);
    await userEvent.click(screen.getByRole("button", { name: "Clear all" }));
    expect(last()).toEqual([]);
  });

  it("selects all that is listed, and not the disabled", async () => {
    const { last } = setup({ showSelectAll: true });
    await userEvent.click(box());
    await userEvent.click(screen.getByRole("option", { name: "Select all" }));
    expect(last()).toEqual(["asha", "mei", "sofia"]);
    await userEvent.click(screen.getByRole("option", { name: "Select all" }));
    expect(last()).toEqual([]);
  });

  it("stops at the maximum", async () => {
    const { last } = setup({ maxSelected: 1, defaultValue: [ASHA] });
    await userEvent.click(box());
    await userEvent.click(screen.getByRole("option", { name: "Mei" }));
    expect(last()).toBeUndefined();
    expect(screen.getByRole("option", { name: "Mei" })).toHaveAttribute("aria-disabled", "true");
  });

  it("creates options from text and from a pasted list", async () => {
    const onCreateOption = (text: string) => ({ value: text.toLowerCase(), label: text });
    const { last } = setup({ onCreateOption, separators: [","] });
    await userEvent.type(box(), "Lena,");
    expect(last()).toEqual(["lena"]);
    await userEvent.paste("Asha, Ravi");
    expect(last()).toEqual(["lena", "asha", "ravi"]);
  });

  it("folds chips away when it is not in use", () => {
    setup({ defaultValue: [ASHA, MEI, SOFIA], maxVisibleChips: 1 });
    const chips = screen.getByRole("list", { name: "Selected" });
    expect(within(chips).getByText("Asha")).toBeInTheDocument();
    expect(screen.getByText("+2 more")).toBeInTheDocument();
  });

  it("reports the count and an empty list", async () => {
    setup({ noOptionsText: "Nobody" });
    await userEvent.type(box(), "zzz");
    expect(screen.getAllByText("Nobody").length).toBeGreaterThan(0);
    expect(screen.queryByRole("option")).toBeNull();
  });

  it("works with any kind of option", async () => {
    const onValueChange = vi.fn();
    render(
      <MultiCombobox
        aria-label="Years"
        options={[2025, 2026]}
        getOptionLabel={String}
        onValueChange={onValueChange}
      />
    );
    await userEvent.click(box());
    await userEvent.click(screen.getByRole("option", { name: "2026" }));
    expect(onValueChange).toHaveBeenCalledWith([2026]);
  });

  it("submits one entry for each option", () => {
    const { container } = render(
      <form>
        <MultiCombobox aria-label="P" name="who" options={OPTIONS} defaultValue={[ASHA, SOFIA]} />
      </form>
    );
    const form = container.querySelector("form") as HTMLFormElement;
    expect(new FormData(form).getAll("who")).toEqual(["asha", "sofia"]);
  });
});

describe("MultiCombobox: spaces in the search", () => {
  it("finds an option when the search starts or ends with a space", async () => {
    const user = userEvent.setup();
    render(
      <MultiCombobox
        label="Country"
        options={[
          { value: "in", label: "India" },
          { value: "no", label: "Norway" },
        ]}
      />
    );
    await user.type(screen.getByRole("combobox"), " norway ");
    expect(screen.getByRole("option", { name: "Norway" })).toBeInTheDocument();
    expect(screen.queryByRole("option", { name: "India" })).not.toBeInTheDocument();
  });
});
