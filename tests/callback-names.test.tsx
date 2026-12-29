/** `onChange` with a value was the old name of `onValueChange`. 1.0.0 removed it. */

import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import {
  Calendar,
  Combobox,
  DateField,
  MonthPicker,
  Select,
  type CalendarProps,
  type ComboboxProps,
  type DateFieldProps,
  type MonthPickerProps,
  type SelectProps,
} from "../src";

/** Fails the type check when one of these takes `onChange` again, also as the event of its element. */
type Takes<Props> = "onChange" extends (Props extends unknown ? keyof Props : never) ? true : false;
const TAKES_ON_CHANGE: [
  Takes<SelectProps>,
  Takes<ComboboxProps>,
  Takes<DateFieldProps>,
  Takes<MonthPickerProps>,
  Takes<CalendarProps>,
] = [false, false, false, false, false];

/** The old name as code without types can still pass it. */
const withOldName = (old: () => void) => ({ onChange: old }) as object;

describe("the old name of onValueChange", () => {
  it("is no prop of the five components", () => {
    expect(TAKES_ON_CHANGE).not.toContain(true);
  });

  it("is not called by Select", async () => {
    const [old, current] = [vi.fn(), vi.fn()];
    const user = userEvent.setup();
    render(
      <Select
        label="Fruit"
        options={[{ value: "fig", label: "Fig" }]}
        {...withOldName(old)}
        onValueChange={current}
      />
    );
    await user.click(screen.getByRole("button", { name: /Fruit/ }));
    await user.click(screen.getByRole("option", { name: "Fig" }));
    expect(old).not.toHaveBeenCalled();
    expect(current.mock.calls).toEqual([["fig"]]);
  });

  it("is not called by Combobox", async () => {
    const [old, current] = [vi.fn(), vi.fn()];
    const user = userEvent.setup();
    const fig = { value: "fig", label: "Fig" };
    render(
      <Combobox label="Fruit" options={[fig]} {...withOldName(old)} onValueChange={current} />
    );
    await user.type(screen.getByRole("combobox"), "f");
    await user.click(screen.getByRole("option", { name: "Fig" }));
    expect(old).not.toHaveBeenCalled();
    expect(current.mock.calls).toEqual([[fig]]);
  });

  it.each([
    ["DateField", DateField, "05/03/2026", "2026-03-05"],
    ["MonthPicker", MonthPicker, "03/2026", "2026-03"],
  ])("is not called by %s", (_name, Field, text, value) => {
    const [old, current] = [vi.fn(), vi.fn()];
    render(
      <Field
        label="Date"
        format={text.length > 7 ? "DD/MM/YYYY" : "MM/YYYY"}
        {...withOldName(old)}
        onValueChange={current}
      />
    );
    fireEvent.change(screen.getByLabelText("Date"), { target: { value: text } });
    expect(old).not.toHaveBeenCalled();
    expect(current.mock.calls).toEqual([[value]]);
  });

  it("is not called by Calendar", async () => {
    const [old, current] = [vi.fn(), vi.fn()];
    const user = userEvent.setup();
    const { container } = render(
      <Calendar defaultValue="2026-03-05" {...withOldName(old)} onValueChange={current} />
    );
    const day = [...container.querySelectorAll<HTMLElement>(".uir-calendar__day")].find(
      (node) => node.textContent === "12"
    );
    await user.click(day!);
    expect(old).not.toHaveBeenCalled();
    expect(current.mock.calls).toEqual([["2026-03-12"]]);
  });
});
