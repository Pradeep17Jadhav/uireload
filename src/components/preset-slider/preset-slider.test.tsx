import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { FormField } from "uireload/components/form-field";
import { PresetSlider, type PresetSliderProps } from "uireload/components/preset-slider";

function setup(props: Partial<PresetSliderProps> = {}) {
  const onValueChange = vi.fn();
  const onValueCommit = vi.fn();
  render(
    <PresetSlider
      label="Amount"
      max={1000}
      defaultValue={200}
      presets={[200, { value: 500, label: "Half" }]}
      onValueChange={onValueChange}
      onValueCommit={onValueCommit}
      {...props}
    />
  );
  return { onValueChange, onValueCommit };
}

describe("PresetSlider", () => {
  it("keeps the slider, the number and the presets together", async () => {
    const { onValueChange, onValueCommit } = setup();
    const slider = screen.getByRole("slider", { name: "Amount" });
    const input = screen.getByRole("spinbutton", { name: "Amount" });
    expect(screen.getByRole("button", { name: "200" })).toHaveAttribute("aria-pressed", "true");
    await userEvent.click(screen.getByRole("button", { name: "Half" }));
    expect(slider).toHaveValue("500");
    expect(input).toHaveValue("500");
    expect(screen.getByRole("button", { name: "Half" })).toHaveAttribute("aria-pressed", "true");
    await userEvent.clear(input);
    await userEvent.type(input, "750");
    await userEvent.tab();
    expect(slider).toHaveValue("750");
    expect(onValueChange).toHaveBeenLastCalledWith(750);
    expect(onValueCommit).toHaveBeenLastCalledWith(750);
  });

  it("writes the value as asked", () => {
    setup({ showInput: false, format: { style: "currency", currency: "USD" }, name: "amount" });
    expect(screen.queryByRole("spinbutton")).toBeNull();
    expect(screen.getByRole("slider")).toHaveAttribute("aria-valuetext", "$200.00");
    expect(screen.getByRole("button", { name: "$200.00" })).toBeInTheDocument();
  });

  it("keeps to its limits, and to its own label inside a field", () => {
    render(
      <FormField label="Outer" disabled>
        <PresetSlider label="Inner" value={5000} max={100} presets={[50]} />
      </FormField>
    );
    const slider = screen.getByRole("slider", { name: "Inner" });
    expect(slider).toHaveValue("100");
    expect(slider).toBeDisabled();
    expect(screen.getByRole("spinbutton", { name: "Inner" })).toBeDisabled();
    fireEvent.click(screen.getByRole("button", { name: "50" }));
    expect(slider).toHaveValue("100");
  });
});
