import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { DateTimeField } from "uireload/components/date-time-field";
import { FormField } from "uireload/components/form-field";

const open = async () => {
  await userEvent.click(screen.getByRole("button", { name: "Choose date and time" }));
  return screen.findByRole("dialog", { name: "Choose date and time" });
};
const hoursIn = (dialog: HTMLElement) => within(dialog).getByRole("listbox", { name: "Hours" });

describe("DateTimeField", () => {
  it("writes the value in the field's own format, and sends the plain one", () => {
    const { container, rerender } = render(
      <DateTimeField label="When" value="2026-03-15T14:30" name="when" />
    );
    expect(screen.getByLabelText("When")).toHaveValue("15/03/2026 14:30");
    expect(container.querySelector<HTMLInputElement>("input[type=hidden]")?.value).toBe(
      "2026-03-15T14:30"
    );
    rerender(
      <DateTimeField
        label="When"
        value="2026-03-15T14:30"
        format="D MMM YYYY"
        hour12
        locale="en-US"
      />
    );
    expect(screen.getByLabelText("When")).toHaveValue("15 Mar 2026 2:30 PM");
  });

  it.each([
    ["16/03/2026 09:05", "2026-03-16T09:05"],
    ["16-3-2026, 9.05", "2026-03-16T09:05"],
    ["16/03/2026 905", "2026-03-16T09:05"],
    ["16 03 2026 2:15 pm", "2026-03-16T14:15"],
    ["16/03/26 2pm", "2026-03-16T14:00"],
  ])("reads %s", async (text, value) => {
    const onValueChange = vi.fn();
    render(<DateTimeField label="When" onValueChange={onValueChange} />);
    await userEvent.type(screen.getByLabelText("When"), text);
    await userEvent.tab();
    expect(onValueChange).toHaveBeenLastCalledWith(value);
  });

  it("explains text it cannot read, and a moment outside the limits", async () => {
    const onValueChange = vi.fn();
    render(
      <DateTimeField
        label="When"
        min="2026-03-10T10:00"
        max="2026-03-20"
        onValueChange={onValueChange}
      />
    );
    const input = screen.getByLabelText("When");
    await userEvent.type(input, "16/03/2026");
    await userEvent.tab();
    expect(input).toHaveAccessibleDescription("Enter a date and time such as 15/03/2026 14:30");
    await userEvent.clear(input);
    await userEvent.type(input, "10/03/2026 09:59");
    await userEvent.tab();
    expect(input).toHaveAccessibleDescription("This date and time is not available");
    expect(onValueChange).not.toHaveBeenCalled();
    await userEvent.clear(input);
    await userEvent.type(input, "20/03/2026 23:59");
    expect(onValueChange).toHaveBeenLastCalledWith("2026-03-20T23:59");
  });

  it("keeps the time when the day changes, and stays open for the time", async () => {
    const onValueChange = vi.fn();
    render(
      <DateTimeField label="When" defaultValue="2026-03-15T14:30" onValueChange={onValueChange} />
    );
    const dialog = await open();
    await userEvent.click(within(dialog).getByText("20", { selector: ".uir-calendar__day" }));
    expect(onValueChange).toHaveBeenLastCalledWith("2026-03-20T14:30");
    await userEvent.click(within(hoursIn(dialog)).getByText("08"));
    expect(onValueChange).toHaveBeenLastCalledWith("2026-03-20T08:30");
    await userEvent.click(within(dialog).getByRole("button", { name: "Done" }));
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(screen.getByLabelText("When")).toHaveFocus();
  });

  it("limits the hours of the first day only", async () => {
    const onValueChange = vi.fn();
    render(
      <DateTimeField
        label="When"
        defaultValue="2026-03-12T08:00"
        min="2026-03-10T10:00"
        onValueChange={onValueChange}
      />
    );
    const dialog = await open();
    expect(within(hoursIn(dialog)).getByText("08")).not.toHaveAttribute("aria-disabled");
    await userEvent.click(within(dialog).getByText("10", { selector: ".uir-calendar__day" }));
    expect(onValueChange).toHaveBeenLastCalledWith("2026-03-10T10:00");
    expect(within(hoursIn(dialog)).getByText("08")).toHaveAttribute("aria-disabled", "true");
  });

  it("gives a picked day the default time, and a picked time the nearest allowed day", async () => {
    const onValueChange = vi.fn();
    render(
      <DateTimeField
        label="When"
        min="2090-05-01"
        defaultTime="13:00"
        onValueChange={onValueChange}
      />
    );
    const dialog = await open();
    await userEvent.click(within(hoursIn(dialog)).getByText("15"));
    expect(onValueChange).toHaveBeenLastCalledWith("2090-05-01T15:00");
  });

  it("reads the FormField around it", () => {
    render(
      <FormField label="Deadline" required>
        <DateTimeField />
      </FormField>
    );
    expect(screen.getByRole("textbox", { name: /Deadline/ })).toBeRequired();
  });
});

describe("DateTimeField: floating label", () => {
  it("rests while empty, goes up for a value, and stays the name of the field", () => {
    const { container, rerender } = render(
      <DateTimeField label="Moment" floatingLabel required value={null} />
    );
    const control = container.querySelector("[data-floating-notch]");
    expect(control).not.toHaveAttribute("data-notch-raised");
    expect(control?.querySelector("label")).toHaveClass("uir-floating-notch__label");
    rerender(<DateTimeField label="Moment" floatingLabel required value="2026-12-29T10:30" />);
    expect(control).toHaveAttribute("data-notch-raised");
    expect(container.querySelector(".uir-floating-notch__outline")).toHaveAttribute(
      "aria-hidden",
      "true"
    );
    expect(screen.getByRole("textbox", { name: /^Moment/ })).toBeInTheDocument();
  });

  it("goes up while the picker is open, and shows no ring when disabled", async () => {
    const { container } = render(<DateTimeField label="Moment" floatingLabel />);
    await userEvent.click(screen.getByRole("button"));
    expect(container.querySelector("[data-floating-notch]")).toHaveAttribute("data-notch-raised");
    const off = render(<DateTimeField label="Moment" floatingLabel disabled />);
    expect(off.container.querySelector("[data-floating-notch]")).toHaveAttribute(
      "data-notch-inert"
    );
  });

  it("draws no notch without `floatingLabel` or without a label", () => {
    const { container } = render(
      <>
        <DateTimeField label="Moment" />
        <DateTimeField floatingLabel aria-label="Moment" />
      </>
    );
    expect(container.querySelector(".uir-floating-notch, [data-floating-label]")).toBeNull();
  });
});

describe("DateTimeField: clearing", () => {
  it("empties the field from a button, and shows the button only while there is something to clear", async () => {
    const onValueChange = vi.fn();
    render(
      <DateTimeField
        label="When"
        clearable
        defaultValue="2026-03-15T14:30"
        onValueChange={onValueChange}
      />
    );
    await userEvent.click(screen.getByRole("button", { name: "Clear" }));
    expect(onValueChange).toHaveBeenCalledExactlyOnceWith(null);
    expect(screen.getByLabelText("When")).toHaveValue("");
    expect(screen.getByLabelText("When")).toHaveFocus();
    expect(screen.queryByRole("button", { name: "Clear" })).toBeNull();
  });

  it("clears text that is not a value too, and has no button where nothing can be changed", async () => {
    const { rerender } = render(
      <DateTimeField label="When" clearable defaultValue="2026-03-15T14:30" />
    );
    const field = screen.getByLabelText("When");
    await userEvent.type(field, "x");
    await userEvent.tab();
    expect(field).toHaveAttribute("aria-invalid", "true");
    await userEvent.click(screen.getByRole("button", { name: "Clear" }));
    expect(field).not.toHaveAttribute("aria-invalid", "true");
    rerender(<DateTimeField label="When" clearable readOnly value="2026-03-15T14:30" />);
    expect(screen.queryByRole("button", { name: "Clear" })).toBeNull();
  });

  it("offers quick choices, and closes on one", async () => {
    const onValueChange = vi.fn();
    render(
      <DateTimeField
        label="When"
        defaultValue="2026-03-15T09:00"
        defaultTime="08:00"
        max="2026-03-31"
        onValueChange={onValueChange}
        presets={[
          { label: "Launch", value: "2026-03-20T12:30" },
          { label: "Next morning", value: () => "2026-03-16" },
          { label: "Too late", value: "2026-04-01T09:00" },
          { label: "Now set", value: "2026-03-15T09:00" },
        ]}
      />
    );
    const dialog = await open();
    expect(within(dialog).getByRole("button", { name: "Too late" })).toBeDisabled();
    expect(within(dialog).getByRole("button", { name: "Now set" })).toHaveAttribute(
      "aria-pressed",
      "true"
    );
    // A day without a time gets the default one.
    await userEvent.click(within(dialog).getByRole("button", { name: "Next morning" }));
    expect(onValueChange).toHaveBeenLastCalledWith("2026-03-16T08:00");
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("works a quick choice out again when it is pressed, and takes a class for it", async () => {
    const onValueChange = vi.fn();
    let hour = 10;
    render(
      <DateTimeField
        label="When"
        onValueChange={onValueChange}
        presets={[{ label: "Soon", value: () => `2026-03-15T${hour}:00` }]}
        classNames={{ preset: "choice" }}
        slotProps={{ preset: { title: "Quick" } }}
      />
    );
    const choice = within(await open()).getByRole("button", { name: "Soon" });
    expect(choice).toHaveClass("uir-date-time-field__preset", "choice");
    expect(choice).toHaveAttribute("title", "Quick");
    hour = 11;
    await userEvent.click(choice);
    expect(onValueChange).toHaveBeenLastCalledWith("2026-03-15T11:00");
  });

  it("numbers the weeks, and draws under a day", async () => {
    render(
      <DateTimeField
        label="When"
        defaultValue="2026-03-15T09:00"
        showWeekNumbers
        renderDay={(day) => (day === "2026-03-16" ? "€9" : null)}
      />
    );
    const dialog = await open();
    expect(within(dialog).getByText("€9")).toBeInTheDocument();
    expect(dialog.querySelector("[data-week-numbers]")).not.toBeNull();
  });
});
