import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { UIReloadConfigProvider } from "uireload";
import { FormField } from "uireload/components/form-field";
import { Rating, type RatingProps } from "uireload/components/rating";

/** Five stars, each 20 wide. */
function setup(props: RatingProps = {}) {
  const onValueChange = vi.fn();
  const view = render(<Rating label="Delivery" onValueChange={onValueChange} {...props} />);
  const slider = screen.getByRole("slider");
  slider.getBoundingClientRect = () => ({ left: 0, width: 100 }) as DOMRect;
  return { ...view, slider, onValueChange };
}

describe("Rating", () => {
  it("takes the star that is pressed, and clears it when pressed again", () => {
    const { slider, onValueChange } = setup();
    expect(slider).toHaveAttribute("aria-valuetext", "No rating");
    fireEvent.click(slider, { clientX: 61 });
    expect(slider).toHaveAttribute("aria-valuetext", "4 out of 5");
    fireEvent.click(slider, { clientX: 70 });
    expect(onValueChange.mock.calls).toEqual([[4], [null]]);
  });

  it("gives half stars, and mirrors them right to left", () => {
    const { slider, onValueChange } = setup({ precision: 0.5, dir: "rtl" });
    slider.style.direction = "rtl";
    fireEvent.click(slider, { clientX: 48 });
    expect(onValueChange).toHaveBeenCalledExactlyOnceWith(3);
    fireEvent.click(slider, { clientX: 52 });
    expect(onValueChange).toHaveBeenLastCalledWith(2.5);
  });

  it("follows the keyboard", async () => {
    const { slider, onValueChange } = setup({ precision: 0.1, defaultValue: 0.2 });
    await userEvent.tab();
    expect(slider).toHaveFocus();
    await userEvent.keyboard("{ArrowRight}{ArrowLeft}{ArrowDown}{ArrowDown}{End}{ArrowUp}3{Home}");
    expect(onValueChange.mock.calls.flat()).toEqual([0.3, 0.2, 0.1, null, 5, 3, null]);
  });

  it("keeps a rating that cannot be cleared", async () => {
    const { slider, onValueChange } = setup({ clearable: false, defaultValue: 1 });
    slider.focus();
    await userEvent.keyboard("{ArrowDown}{Home}0");
    fireEvent.click(slider, { clientX: 5 });
    expect(onValueChange).not.toHaveBeenCalled();
  });

  it("is an image when it is only read, and draws any fraction", () => {
    const { container } = render(
      <Rating readOnly value={3.7} label="Average" showValue>
        (128)
      </Rating>
    );
    expect(screen.getByRole("img", { name: "Average: 3.7 out of 5" })).toBeInTheDocument();
    const filled = [...container.querySelectorAll<HTMLElement>(".uir-rating__filled")];
    expect(filled.map((node) => Math.round(parseFloat(node.style.inlineSize)))).toEqual([
      100, 100, 100, 70, 0,
    ]);
    expect(container).toHaveTextContent("3.7(128)");
  });

  it("does nothing while disabled", () => {
    const { slider, onValueChange, container } = setup({ disabled: true, name: "stars", value: 2 });
    fireEvent.click(slider, { clientX: 90 });
    fireEvent.keyDown(slider, { key: "End" });
    expect(onValueChange).not.toHaveBeenCalled();
    expect(slider).not.toHaveAttribute("tabindex");
    expect(container.querySelector("input")).toBeDisabled();
  });

  it("takes its name from a field, and is sent with a form", () => {
    const { container } = render(
      <FormField label="Food" helperText="Choose a rating" invalid>
        <Rating name="food" defaultValue={3} />
      </FormField>
    );
    const slider = screen.getByRole("slider", { name: "Food" });
    expect(slider).toHaveAttribute("aria-invalid", "true");
    expect(slider).toHaveAccessibleDescription("Choose a rating");
    expect(container.querySelector("input")).toHaveValue("3");
  });
});

describe("Rating: the number of the language", () => {
  it("writes the shown value as the locale does", () => {
    const { container } = render(
      <UIReloadConfigProvider locale="de">
        <Rating label="Note" value={3.5} precision={0.5} showValue />
      </UIReloadConfigProvider>
    );
    expect(container.querySelector(".uir-rating__value")).toHaveTextContent("3,5");
  });
});
