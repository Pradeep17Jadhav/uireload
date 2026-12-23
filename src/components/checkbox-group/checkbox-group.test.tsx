import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { CheckboxGroup } from "uireload/components/checkbox-group";
import { FormField } from "uireload/components/form-field";

const options = [
  { value: "email", label: "Email" },
  { value: "sms", label: "SMS", description: "Only in a hurry" },
  { value: "post", label: "Post", disabled: true },
];
const box = (name: string | RegExp) => screen.getByRole("checkbox", { name });

describe("CheckboxGroup", () => {
  it("names the group and reports the choice in the order of the options", async () => {
    const onValueChange = vi.fn();
    render(<CheckboxGroup label="Tell me by" options={options} onValueChange={onValueChange} />);
    expect(screen.getByRole("group", { name: /Tell me by/ })).toBeInTheDocument();
    await userEvent.click(box(/SMS/));
    await userEvent.click(box("Email"));
    expect(onValueChange.mock.calls.map(([value]) => value as string[])).toEqual([
      ["sms"],
      ["email", "sms"],
    ]);
    expect(box("Post")).toBeDisabled();
  });

  it("chooses everything that can be chosen, and nothing, with one box", async () => {
    const onValueChange = vi.fn();
    render(
      <CheckboxGroup
        label="Tell me by"
        selectAll
        options={options}
        defaultValue={["sms"]}
        onValueChange={onValueChange}
      />
    );
    const all = box("Select all");
    expect((all as HTMLInputElement).indeterminate).toBe(true);
    await userEvent.click(all);
    expect(onValueChange).toHaveBeenLastCalledWith(["email", "sms"]);
    expect(all).toBeChecked();
    await userEvent.click(all);
    expect(onValueChange).toHaveBeenLastCalledWith([]);
  });

  it("stops at the largest number of choices", async () => {
    render(<CheckboxGroup label="Pick" options={options} maxSelected={1} />);
    await userEvent.click(box("Email"));
    expect(box(/SMS/)).toBeDisabled();
    await userEvent.click(box("Email"));
    expect(box(/SMS/)).toBeEnabled();
  });

  it("sends its choice with a form, asks for one when it is required, and resets", async () => {
    render(
      <form data-testid="form">
        <CheckboxGroup label="Pick" name="by" required options={options} />
        <button type="reset">Reset</button>
      </form>
    );
    const form = screen.getByTestId<HTMLFormElement>("form");
    expect(form.checkValidity()).toBe(false);
    await userEvent.click(box("Email"));
    expect(form.checkValidity()).toBe(true);
    expect(new FormData(form).getAll("by")).toEqual(["email"]);
    await userEvent.click(screen.getByRole("button", { name: "Reset" }));
    expect(box("Email")).not.toBeChecked();
  });

  it("does not change on its own when it is controlled", async () => {
    render(<CheckboxGroup label="Pick" options={options} value={["sms"]} />);
    await userEvent.click(box("Email"));
    expect(box("Email")).not.toBeChecked();
    expect(box(/SMS/)).toBeChecked();
  });

  it("is disabled as a whole, also by the field around it", () => {
    render(
      <FormField label="Channels" disabled helperText="Later">
        <CheckboxGroup options={options} />
      </FormField>
    );
    for (const one of screen.getAllByRole("checkbox")) expect(one).toBeDisabled();
  });

  it("is a tab stop for each box, and takes a press on a card", async () => {
    render(<CheckboxGroup label="Pick" variant="card" options={options.slice(0, 2)} />);
    await userEvent.tab();
    expect(box("Email")).toHaveFocus();
    await userEvent.keyboard(" ");
    expect(box("Email")).toBeChecked();
    await userEvent.click(within(screen.getByRole("group")).getByText("SMS"));
    expect(box(/SMS/)).toBeChecked();
  });
});
