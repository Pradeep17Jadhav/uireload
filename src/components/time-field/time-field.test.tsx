import { fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { FormField } from "uireload/components/form-field";
import { TimeField } from "uireload/components/time-field";

const open = async () => {
  await userEvent.click(screen.getByRole("button", { name: "Choose time" }));
  return screen.findByRole("dialog", { name: "Choose time" });
};

describe("TimeField", () => {
  it("shows its value on either clock and sends the 24-hour one", () => {
    const { container, rerender } = render(<TimeField label="At" value="14:05" name="at" />);
    expect(screen.getByLabelText("At")).toHaveValue("14:05");
    rerender(<TimeField label="At" value="14:05" name="at" hour12 locale="en-US" />);
    expect(screen.getByLabelText("At")).toHaveValue("2:05 PM");
    rerender(<TimeField label="At" value="14:05" name="at" locale="en-US" />);
    expect(screen.getByLabelText("At")).toHaveValue("2:05 PM");
    expect(container.querySelector<HTMLInputElement>("input[type=hidden]")?.value).toBe("14:05");
  });

  it("reports a typed time once it is whole, and only once", async () => {
    const onValueChange = vi.fn();
    render(<TimeField label="At" onValueChange={onValueChange} />);
    const input = screen.getByLabelText("At");
    await userEvent.type(input, "9:45");
    expect(onValueChange).toHaveBeenCalledExactlyOnceWith("09:45");
    await userEvent.tab();
    expect(onValueChange).toHaveBeenCalledOnce();
    expect(input).toHaveValue("09:45");
  });

  it("clears to null", async () => {
    const onValueChange = vi.fn();
    render(<TimeField label="At" defaultValue="10:00" onValueChange={onValueChange} />);
    await userEvent.clear(screen.getByLabelText("At"));
    expect(onValueChange).toHaveBeenCalledExactlyOnceWith(null);
  });

  it("says what is wrong after leaving, not while typing", async () => {
    const onValueChange = vi.fn();
    render(<TimeField label="At" min="09:00" max="17:00" onValueChange={onValueChange} />);
    const input = screen.getByLabelText("At");
    await userEvent.type(input, "7:30");
    expect(input).not.toHaveAttribute("aria-invalid");
    await userEvent.tab();
    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(input).toHaveAccessibleDescription("Choose a time between 09:00 and 17:00");
    await userEvent.clear(input);
    await userEvent.type(input, "soon{Enter}");
    expect(input).toHaveAccessibleDescription("Enter a time such as 14:30");
    expect(onValueChange).not.toHaveBeenCalled();
  });

  it("follows a value that changes from outside while typing", async () => {
    const { rerender } = render(<TimeField label="At" value="10:00" />);
    await userEvent.type(screen.getByLabelText("At"), "x");
    rerender(<TimeField label="At" value="11:00" />);
    expect(screen.getByLabelText("At")).toHaveValue("11:00");
  });

  it("picks from columns with the mouse, and stays open for the next column", async () => {
    const onValueChange = vi.fn();
    render(<TimeField label="At" minuteStep={15} onValueChange={onValueChange} />);
    const dialog = await open();
    await userEvent.click(
      within(within(dialog).getByRole("listbox", { name: "Hours" })).getByText("16")
    );
    expect(onValueChange).toHaveBeenLastCalledWith("16:00");
    const minutes = within(dialog).getByRole("listbox", { name: "Minutes" });
    expect(within(minutes).getAllByRole("option")).toHaveLength(4);
    await userEvent.click(within(minutes).getByText("45"));
    expect(onValueChange).toHaveBeenLastCalledWith("16:45");
    expect(screen.getByLabelText("At")).toHaveValue("16:45");
  });

  it("works with the keyboard alone, and mirrors the columns in right-to-left", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <TimeField
        label="At"
        defaultValue="09:00"
        hour12
        locale="en-US"
        onValueChange={onValueChange}
      />
    );
    await user.click(screen.getByLabelText("At"));
    await user.keyboard("{Alt>}{ArrowDown}{/Alt}");
    const dialog = await screen.findByRole("dialog");
    const selected = (name: string) =>
      within(within(dialog).getByRole("listbox", { name })).getByRole("option", { selected: true });
    expect(selected("Hours")).toHaveFocus();
    await user.keyboard("{ArrowDown}{ArrowRight}{ArrowUp}{ArrowRight}{ArrowDown}");
    expect(onValueChange.mock.calls.map(([time]) => time as string)).toEqual([
      "10:00",
      "10:55",
      "22:55",
    ]);
    expect(selected("AM or PM")).toHaveFocus();
    dialog.dir = "rtl";
    await user.keyboard("{ArrowRight}");
    expect(selected("Minutes")).toHaveFocus();
    await user.keyboard("{Enter}");
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(screen.getByLabelText("At")).toHaveFocus();
    expect(screen.getByLabelText("At")).toHaveValue("10:55 PM");
  });

  it("keeps the picker inside the limits", async () => {
    const onValueChange = vi.fn();
    render(<TimeField label="At" min="09:20" max="17:10" onValueChange={onValueChange} />);
    const dialog = await open();
    const hours = within(dialog).getByRole("listbox", { name: "Hours" });
    expect(within(hours).getByText("08")).toHaveAttribute("aria-disabled", "true");
    await userEvent.click(within(hours).getByText("08"));
    expect(onValueChange).not.toHaveBeenCalled();
    await userEvent.click(within(hours).getByText("09"));
    expect(onValueChange).toHaveBeenLastCalledWith("09:20");
    await userEvent.click(within(hours).getByText("17"));
    expect(onValueChange).toHaveBeenLastCalledWith("17:10");
  });

  it("does not open or change while it is read-only or disabled", async () => {
    const { rerender } = render(<TimeField label="At" readOnly />);
    await userEvent.click(screen.getByLabelText("At"));
    fireEvent.keyDown(screen.getByLabelText("At"), { key: "ArrowDown", altKey: true });
    expect(screen.queryByRole("dialog")).toBeNull();
    rerender(<TimeField label="At" disabled />);
    expect(screen.getByRole("button")).toBeDisabled();
  });

  it("reads the FormField around it, and its own props win", () => {
    render(
      <FormField label="Opens" helperText="Local time" required invalid>
        <TimeField disabled />
      </FormField>
    );
    const input = screen.getByRole("textbox", { name: /Opens/ });
    expect(input).toHaveAccessibleDescription("Local time");
    expect(input).toBeRequired();
    expect(input).toBeDisabled();
    expect(input).toHaveAttribute("aria-invalid", "true");
  });
});

describe("TimeField: taken times", () => {
  it("turns off taken times in the picker and refuses them when typed", async () => {
    const onValueChange = vi.fn();
    render(
      <TimeField
        label="At"
        minuteStep={30}
        defaultValue="10:30"
        shouldDisableTime={(time) => ["11:30", "12:00", "12:30"].includes(time)}
        onValueChange={onValueChange}
      />
    );
    await userEvent.click(screen.getByRole("button"));
    const hours = screen.getByRole("listbox", { name: "Hours" });
    expect(within(hours).getByText("12")).toHaveAttribute("aria-disabled", "true");
    await userEvent.click(within(hours).getByText("11"));
    expect(onValueChange).toHaveBeenLastCalledWith("11:00");
    const minutes = screen.getByRole("listbox", { name: "Minutes" });
    expect(within(minutes).getByText("30")).toHaveAttribute("aria-disabled", "true");
    await userEvent.keyboard("{Escape}");
    await userEvent.clear(screen.getByLabelText("At"));
    await userEvent.type(screen.getByLabelText("At"), "12:30");
    await userEvent.tab();
    expect(screen.getByText("This time is not available")).toBeInTheDocument();
  });
});

describe("TimeField: onInvalidChange", () => {
  it("tells of bad text, and of the end of it", async () => {
    const onInvalidChange = vi.fn();
    render(<TimeField label="Time" onInvalidChange={onInvalidChange} />);
    await userEvent.type(screen.getByRole("textbox"), "99");
    await userEvent.tab();
    expect(onInvalidChange).toHaveBeenLastCalledWith(true, "99");
    await userEvent.clear(screen.getByRole("textbox"));
    expect(onInvalidChange).toHaveBeenLastCalledWith(false, "");
  });
});

describe("TimeField: floating label", () => {
  it("rests while empty, goes up for a value, and stays the name of the field", () => {
    const { container, rerender } = render(
      <TimeField label="Time" floatingLabel required value={null} />
    );
    const control = container.querySelector("[data-floating-notch]");
    expect(control).not.toHaveAttribute("data-notch-raised");
    expect(control?.querySelector("label")).toHaveClass("uir-floating-notch__label");
    rerender(<TimeField label="Time" floatingLabel required value="10:30" />);
    expect(control).toHaveAttribute("data-notch-raised");
    expect(container.querySelector(".uir-floating-notch__outline")).toHaveAttribute(
      "aria-hidden",
      "true"
    );
    expect(screen.getByRole("textbox", { name: /^Time/ })).toBeInTheDocument();
  });

  it("goes up while the picker is open, and shows no ring when disabled", async () => {
    const { container } = render(<TimeField label="Time" floatingLabel />);
    await userEvent.click(screen.getByRole("button"));
    expect(container.querySelector("[data-floating-notch]")).toHaveAttribute("data-notch-raised");
    const off = render(<TimeField label="Time" floatingLabel disabled />);
    expect(off.container.querySelector("[data-floating-notch]")).toHaveAttribute(
      "data-notch-inert"
    );
  });

  it("draws no notch without `floatingLabel` or without a label", () => {
    const { container } = render(
      <>
        <TimeField label="Time" />
        <TimeField floatingLabel aria-label="Time" />
      </>
    );
    expect(container.querySelector(".uir-floating-notch, [data-floating-label]")).toBeNull();
  });
});

describe("TimeField: what is announced", () => {
  it("says the chosen time in the same clock as the field", async () => {
    const user = userEvent.setup();
    render(<TimeField label="Start" hour12 locale="en-US" defaultValue="14:30" />);
    await user.click(screen.getByRole("button", { name: /time/i }));
    const live = document.querySelector('.uir-time-panel [aria-live="polite"]');
    expect(live).toHaveTextContent(/2:30\sPM/);
  });
});

describe("TimeField: clearing", () => {
  it("empties the field from a button, and shows the button only while there is something to clear", async () => {
    const onValueChange = vi.fn();
    render(<TimeField label="When" clearable defaultValue="14:30" onValueChange={onValueChange} />);
    await userEvent.click(screen.getByRole("button", { name: "Clear" }));
    expect(onValueChange).toHaveBeenCalledExactlyOnceWith(null);
    expect(screen.getByLabelText("When")).toHaveValue("");
    expect(screen.getByLabelText("When")).toHaveFocus();
    expect(screen.queryByRole("button", { name: "Clear" })).toBeNull();
  });

  it("clears text that is not a value too, and has no button where nothing can be changed", async () => {
    const { rerender } = render(<TimeField label="When" clearable defaultValue="14:30" />);
    const field = screen.getByLabelText("When");
    await userEvent.type(field, "x");
    await userEvent.tab();
    expect(field).toHaveAttribute("aria-invalid", "true");
    await userEvent.click(screen.getByRole("button", { name: "Clear" }));
    expect(field).not.toHaveAttribute("aria-invalid", "true");
    rerender(<TimeField label="When" clearable readOnly value="14:30" />);
    expect(screen.queryByRole("button", { name: "Clear" })).toBeNull();
  });
});
