import { useState } from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { DateField } from "uireload/components/date-field";
import { FormField } from "uireload/components/form-field";
import { MonthPicker } from "uireload/components/month-picker";

function field(name: RegExp | string = /Date/) {
  return screen.getByRole("textbox", { name });
}

describe("DateField", () => {
  it("shows ISO values as DD/MM/YYYY by default", () => {
    render(<DateField id="d" label="Date" defaultValue="2026-03-07" />);
    expect(field()).toHaveValue("07/03/2026");
    expect(field()).toHaveAttribute("placeholder", "dd/mm/yyyy");
  });

  it("reports ISO as soon as typed text is a complete date", async () => {
    const onChange = vi.fn();
    render(<DateField id="d" label="Date" onValueChange={onChange} />);
    await userEvent.type(field(), "7/3/2026");
    expect(onChange).toHaveBeenLastCalledWith("2026-03-07");
    await userEvent.tab();
    expect(field()).toHaveValue("07/03/2026");
  });

  it("flags text that is not a date on blur, and says how to fix it", async () => {
    const onChange = vi.fn();
    render(<DateField id="d" label="Date" helperText="Statement date" onValueChange={onChange} />);
    await userEvent.type(field(), "31/02/2026");
    await userEvent.tab();
    expect(onChange).not.toHaveBeenCalled();
    expect(field()).toHaveAttribute("aria-invalid", "true");
    expect(screen.getByText("Enter a date as DD/MM/YYYY")).toHaveAttribute("id", "d-helper");
  });

  it("rejects out-of-range dates", async () => {
    const onChange = vi.fn();
    render(<DateField id="d" label="Date" max="2026-01-31" onValueChange={onChange} />);
    await userEvent.type(field(), "01/02/2026");
    await userEvent.tab();
    expect(onChange).not.toHaveBeenCalled();
    expect(screen.getByText("Date is out of range")).toBeInTheDocument();
  });

  it("empties to null", async () => {
    const onChange = vi.fn();
    render(<DateField id="d" label="Date" defaultValue="2026-03-07" onValueChange={onChange} />);
    await userEvent.clear(field());
    expect(onChange).toHaveBeenLastCalledWith(null);
  });

  it("opens a calendar on the button, picks, closes and returns focus", async () => {
    function Harness() {
      const [value, setValue] = useState<string | null>("2026-03-07");
      return (
        <>
          <DateField id="d" label="Date" value={value} onValueChange={setValue} locale="en-GB" />
          <output>{value}</output>
        </>
      );
    }
    render(<Harness />);
    const button = screen.getByRole("button", { name: "Choose date" });
    expect(button).toHaveAttribute("aria-expanded", "false");
    await userEvent.click(button);
    expect(screen.getByRole("grid")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /, 7 March 2026$/ })).toHaveFocus();
    await userEvent.keyboard("{ArrowRight}{Enter}");
    expect(screen.getByRole("status")).toHaveTextContent("2026-03-08");
    expect(field()).toHaveValue("08/03/2026");
    expect(screen.queryByRole("grid")).toBeNull();
    expect(field()).toHaveFocus();
  });

  it("opens with Alt+ArrowDown and closes with Escape", async () => {
    render(<DateField id="d" label="Date" locale="en-GB" />);
    field().focus();
    await userEvent.keyboard("{Alt>}{ArrowDown}{/Alt}");
    expect(screen.getByRole("grid")).toBeInTheDocument();
    await userEvent.keyboard("{Escape}");
    expect(screen.queryByRole("grid")).toBeNull();
  });

  it("uses a custom format and submits ISO through a hidden input", () => {
    const { container } = render(
      <DateField id="d" label="Date" format="YYYY-MM-DD" name="when" defaultValue="2026-03-07" />
    );
    expect(field()).toHaveValue("2026-03-07");
    expect(container.querySelector<HTMLInputElement>('input[type="hidden"]')?.value).toBe(
      "2026-03-07"
    );
  });

  it("reads its flags from a FormField", () => {
    render(
      <FormField id="f" label="Due" helperText="Pick one" required>
        <DateField />
      </FormField>
    );
    const input = screen.getByRole("textbox", { name: /Due/ });
    expect(input).toBeRequired();
    expect(input).toHaveAttribute("aria-describedby", "f-helper");
  });
});

describe("MonthPicker", () => {
  it("shows and types month names, reporting YYYY-MM", async () => {
    const onChange = vi.fn();
    render(
      <MonthPicker
        id="m"
        label="Month"
        defaultValue="2026-03"
        locale="en-GB"
        onValueChange={onChange}
      />
    );
    const input = field(/Month/);
    expect(input).toHaveValue("March 2026");
    await userEvent.clear(input);
    await userEvent.type(input, "sep 2025");
    expect(onChange).toHaveBeenLastCalledWith("2025-09");
    await userEvent.tab();
    expect(input).toHaveValue("September 2025");
  });

  it("picks from a month grid and can open on years", async () => {
    const onChange = vi.fn();
    render(
      <MonthPicker
        id="m"
        label="Month"
        defaultValue="2026-03"
        locale="en-GB"
        openTo="year"
        max="2026-06"
        onValueChange={onChange}
      />
    );
    await userEvent.click(screen.getByRole("button", { name: "Choose month" }));
    await userEvent.click(screen.getByRole("button", { name: "2025" }));
    await userEvent.click(screen.getByRole("button", { name: "November 2025" }));
    expect(onChange).toHaveBeenLastCalledWith("2025-11");
    expect(field(/Month/)).toHaveValue("November 2025");
  });
});

describe("DateField: edge cases", () => {
  it("does not judge text nobody typed", async () => {
    render(<DateField label="Date" defaultValue="2020-01-01" min="2026-01-01" />);
    await userEvent.click(field());
    await userEvent.tab();
    await userEvent.tab();
    expect(screen.queryByText("Date is out of range")).toBeNull();
  });

  it("accepts a month whose first day is before the minimum", async () => {
    const onChange = vi.fn();
    render(<MonthPicker label="Date" min="2026-03-15" format="MM/YYYY" onValueChange={onChange} />);
    await userEvent.type(field(), "03/2026");
    await userEvent.tab();
    expect(onChange).toHaveBeenLastCalledWith("2026-03");
    expect(screen.queryByText("Date is out of range")).toBeNull();
  });

  it("asks for a keyboard with letters when the format has month names", () => {
    const { rerender } = render(<DateField label="Date" format="D MMM YYYY" />);
    expect(field()).toHaveAttribute("inputmode", "text");
    rerender(<DateField label="Date" format="DD/MM/YYYY" />);
    expect(field()).toHaveAttribute("inputmode", "numeric");
  });

  it("leaves a disabled field out of a form", () => {
    const { container } = render(
      <form>
        <DateField label="Date" name="due" defaultValue="2026-03-07" disabled />
      </form>
    );
    expect(new FormData(container.querySelector("form")!).has("due")).toBe(false);
  });

  it("moves in the calendar from the day that has focus", async () => {
    render(<DateField label="Date" defaultValue="2026-03-10" max="2026-03-12" />);
    await userEvent.click(screen.getByRole("button"));
    const day = (number: number) =>
      screen
        .getAllByRole("button")
        .find((button) => button.textContent === String(number)) as HTMLElement;
    await userEvent.click(day(20));
    await userEvent.keyboard("{ArrowLeft}");
    expect(day(19)).toHaveFocus();
  });
});

describe("DateField: an input method", () => {
  it("does not commit on the Enter that accepts composed text", async () => {
    render(<DateField label="Date" format="DD/MM/YYYY" />);
    const input = screen.getByLabelText("Date");
    await userEvent.type(input, "99/99/2026");
    fireEvent.keyDown(input, { key: "Enter", isComposing: true });
    expect(input).not.toHaveAttribute("aria-invalid", "true");
    fireEvent.keyDown(input, { key: "Enter" });
    expect(input).toHaveAttribute("aria-invalid", "true");
  });
});

describe("DateField: quick choices", () => {
  it("picks a preset, and turns off one that is out of range", async () => {
    const onValueChange = vi.fn();
    render(
      <DateField
        label="Due"
        max="2026-03-20"
        onValueChange={onValueChange}
        presets={[
          { label: "Monday", date: () => "2026-03-16" },
          { label: "End of the month", date: "2026-03-31" },
        ]}
      />
    );
    await userEvent.click(screen.getByRole("button", { name: "Choose date" }));
    expect(screen.getByRole("button", { name: "End of the month" })).toBeDisabled();
    await userEvent.click(screen.getByRole("button", { name: "Monday" }));
    expect(onValueChange).toHaveBeenCalledExactlyOnceWith("2026-03-16");
    expect(screen.getByRole("textbox")).toHaveValue("16/03/2026");
  });

  it("empties the field and keeps the focus in it", async () => {
    const onValueChange = vi.fn();
    render(
      <DateField label="Due" clearable defaultValue="2026-03-16" onValueChange={onValueChange} />
    );
    await userEvent.click(screen.getByRole("button", { name: "Clear" }));
    expect(onValueChange).toHaveBeenCalledExactlyOnceWith(null);
    expect(screen.getByRole("textbox")).toHaveFocus();
    expect(screen.queryByRole("button", { name: "Clear" })).toBeNull();
  });
});

describe("DateField: onInvalidChange", () => {
  it("tells of bad text once, and of the end of it", async () => {
    const onInvalidChange = vi.fn();
    render(<DateField label="Date" onInvalidChange={onInvalidChange} />);
    await userEvent.type(field(), "31/02/2026");
    expect(onInvalidChange).not.toHaveBeenCalled();
    await userEvent.tab();
    expect(onInvalidChange).toHaveBeenCalledExactlyOnceWith(true, "31/02/2026");

    await userEvent.clear(field());
    expect(onInvalidChange).toHaveBeenCalledTimes(2);
    expect(onInvalidChange).toHaveBeenLastCalledWith(false, "");
  });
});

describe("DateField: floating label", () => {
  it("rests while empty, goes up for a value, and stays the name of the field", () => {
    const { container, rerender } = render(
      <DateField label="Date" floatingLabel required value={null} />
    );
    const control = container.querySelector("[data-floating-notch]");
    expect(control).not.toHaveAttribute("data-notch-raised");
    expect(control?.querySelector("label")).toHaveClass("uir-floating-notch__label");
    rerender(<DateField label="Date" floatingLabel required value="2026-12-29" />);
    expect(control).toHaveAttribute("data-notch-raised");
    expect(container.querySelector(".uir-floating-notch__outline")).toHaveAttribute(
      "aria-hidden",
      "true"
    );
    expect(screen.getByRole("textbox", { name: /^Date/ })).toBeInTheDocument();
  });

  it("goes up while the picker is open, and shows no ring when disabled", async () => {
    const { container } = render(<DateField label="Date" floatingLabel />);
    await userEvent.click(screen.getByRole("button"));
    expect(container.querySelector("[data-floating-notch]")).toHaveAttribute("data-notch-raised");
    const off = render(<DateField label="Date" floatingLabel disabled />);
    expect(off.container.querySelector("[data-floating-notch]")).toHaveAttribute(
      "data-notch-inert"
    );
  });

  it("draws no notch without `floatingLabel` or without a label", () => {
    const { container } = render(
      <>
        <DateField label="Date" />
        <DateField floatingLabel aria-label="Date" />
      </>
    );
    expect(container.querySelector(".uir-floating-notch, [data-floating-label]")).toBeNull();
  });
});

describe("MonthPicker: floating label", () => {
  it("rests while empty, goes up for a value, and stays the name of the field", () => {
    const { container, rerender } = render(
      <MonthPicker label="Month" floatingLabel required value={null} />
    );
    const control = container.querySelector("[data-floating-notch]");
    expect(control).not.toHaveAttribute("data-notch-raised");
    expect(control?.querySelector("label")).toHaveClass("uir-floating-notch__label");
    rerender(<MonthPicker label="Month" floatingLabel required value="2026-12" />);
    expect(control).toHaveAttribute("data-notch-raised");
    expect(container.querySelector(".uir-floating-notch__outline")).toHaveAttribute(
      "aria-hidden",
      "true"
    );
    expect(screen.getByRole("textbox", { name: /^Month/ })).toBeInTheDocument();
  });

  it("goes up while the picker is open, and shows no ring when disabled", async () => {
    const { container } = render(<MonthPicker label="Month" floatingLabel />);
    await userEvent.click(screen.getByRole("button"));
    expect(container.querySelector("[data-floating-notch]")).toHaveAttribute("data-notch-raised");
    const off = render(<MonthPicker label="Month" floatingLabel disabled />);
    expect(off.container.querySelector("[data-floating-notch]")).toHaveAttribute(
      "data-notch-inert"
    );
  });

  it("draws no notch without `floatingLabel` or without a label", () => {
    const { container } = render(
      <>
        <MonthPicker label="Month" />
        <MonthPicker floatingLabel aria-label="Month" />
      </>
    );
    expect(container.querySelector(".uir-floating-notch, [data-floating-label]")).toBeNull();
  });
});
