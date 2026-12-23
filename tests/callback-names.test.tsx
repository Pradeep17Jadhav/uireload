/** `onChange` with a value is the old name of `onValueChange`, and works until the next major release. */

import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Calendar, Combobox, DateField, MonthPicker, Select } from "../src";

describe("the old and the new name", () => {
  it("are both called by Select", async () => {
    const [old, current] = [vi.fn(), vi.fn()];
    const user = userEvent.setup();
    render(
      <Select
        label="Fruit"
        options={[{ value: "fig", label: "Fig" }]}
        onChange={old}
        onValueChange={current}
      />
    );
    await user.click(screen.getByRole("button", { name: /Fruit/ }));
    await user.click(screen.getByRole("option", { name: "Fig" }));
    expect(old.mock.calls).toEqual([["fig"]]);
    expect(current.mock.calls).toEqual([["fig"]]);
  });

  it("are both called by Combobox", async () => {
    const [old, current] = [vi.fn(), vi.fn()];
    const user = userEvent.setup();
    const fig = { value: "fig", label: "Fig" };
    render(<Combobox label="Fruit" options={[fig]} onChange={old} onValueChange={current} />);
    await user.click(screen.getByRole("combobox"));
    await user.click(screen.getByRole("option", { name: "Fig" }));
    expect(old.mock.calls).toEqual([[fig]]);
    expect(current.mock.calls).toEqual([[fig]]);
  });

  it.each([
    ["DateField", DateField, "05/03/2026", "2026-03-05"],
    ["MonthPicker", MonthPicker, "03/2026", "2026-03"],
  ])("are both called by %s", (_name, Field, text, value) => {
    const [old, current] = [vi.fn(), vi.fn()];
    render(
      <Field
        label="Date"
        format={text.length > 7 ? "DD/MM/YYYY" : "MM/YYYY"}
        onChange={old}
        onValueChange={current}
      />
    );
    fireEvent.change(screen.getByLabelText("Date"), { target: { value: text } });
    expect(old.mock.calls).toEqual([[value]]);
    expect(current.mock.calls).toEqual([[value]]);
  });

  it("are both called by Calendar", async () => {
    const [old, current] = [vi.fn(), vi.fn()];
    const user = userEvent.setup();
    const { container } = render(
      <Calendar defaultValue="2026-03-05" onChange={old} onValueChange={current} />
    );
    const day = [...container.querySelectorAll<HTMLElement>(".uir-calendar__day")].find(
      (node) => node.textContent === "12"
    );
    await user.click(day!);
    expect(old.mock.calls).toEqual([["2026-03-12"]]);
    expect(current.mock.calls).toEqual([["2026-03-12"]]);
  });
});
