import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";

import { ColorPicker, type ColorPickerProps } from "uireload/components/color-picker";
import { FormField } from "uireload/components/form-field";

const area = () => screen.getByRole("slider", { name: "Saturation and brightness" });
/* jsdom has no `PointerEvent`, so these are mouse events under its names. */
const point = (target: Element | Window, type: string, x = 0, y = 0) =>
  fireEvent(target, new MouseEvent(type, { bubbles: true, clientX: x, clientY: y }));

function setup(props: ColorPickerProps = {}) {
  const onValueChange = vi.fn();
  const onValueCommit = vi.fn();
  const view = render(
    <ColorPicker
      label="Brand"
      defaultValue="#ff0000"
      onValueChange={onValueChange}
      onValueCommit={onValueCommit}
      {...props}
    />
  );
  return { ...view, onValueChange, onValueCommit };
}
afterEach(() => Reflect.deleteProperty(window, "EyeDropper"));

describe("ColorPicker", () => {
  it("says its colour, opens on the area, and gives focus back", async () => {
    setup();
    const trigger = screen.getByRole("button", { name: "Brand #ff0000" });
    await userEvent.click(trigger);
    expect(screen.getByRole("dialog", { name: "Color" })).toBeInTheDocument();
    expect(area()).toHaveFocus();
    expect(area()).toHaveAttribute("aria-valuetext", "Saturation 100%, brightness 100%");
    await userEvent.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(trigger).toHaveFocus();
  });

  it("follows a drag on the area, and commits once", () => {
    const { onValueChange, onValueCommit } = setup({ inline: true });
    area().getBoundingClientRect = () => ({ left: 0, top: 0, width: 100, height: 100 }) as DOMRect;
    point(area(), "pointerdown", 100, 50);
    point(window, "pointermove", 500, 0);
    point(window, "pointermove", 0, 0);
    expect(onValueChange.mock.calls.flat()).toEqual(["#800000", "#ff0000", "#ffffff"]);
    expect(onValueCommit).not.toHaveBeenCalled();
    point(window, "pointerup");
    expect(onValueCommit).toHaveBeenCalledExactlyOnceWith("#ffffff");
    point(window, "pointermove", 100, 0);
    expect(onValueChange).toHaveBeenCalledTimes(3);
  });

  it("keeps the hue of a colour that has gone black", () => {
    const { onValueChange } = setup({ inline: true, defaultValue: "#0000ff" });
    fireEvent.keyDown(area(), { key: "PageDown" });
    expect(screen.getByRole("slider", { name: "Hue" })).toHaveValue("240");
    fireEvent.keyDown(area(), { key: "PageUp" });
    expect(onValueChange.mock.calls.flat()).toEqual(["#000000", "#0000ff"]);
  });

  it("changes hue and opacity", () => {
    const { onValueChange, onValueCommit } = setup({ inline: true, alpha: true });
    const hue = screen.getByRole("slider", { name: "Hue" });
    fireEvent.change(hue, { target: { value: "120" } });
    fireEvent.keyUp(hue);
    fireEvent.change(screen.getByRole("slider", { name: "Opacity" }), { target: { value: "50" } });
    expect(onValueChange.mock.calls.flat()).toEqual(["#00ff00", "#00ff0080"]);
    expect(onValueCommit).toHaveBeenCalledExactlyOnceWith("#00ff00");
  });

  it("takes typed text when it is a colour, and forgets it when it is not", async () => {
    const { onValueChange } = setup({ inline: true, clearable: true });
    const input = screen.getByRole("textbox", { name: "Hex code" });
    await userEvent.clear(input);
    await userEvent.type(input, "0F0{Enter}");
    expect(input).toHaveValue("#00ff00");
    await userEvent.clear(input);
    await userEvent.type(input, "nope");
    await userEvent.tab();
    expect(input).toHaveValue("#00ff00");
    await userEvent.clear(input);
    await userEvent.tab();
    expect(onValueChange.mock.calls.flat()).toEqual(["#00ff00", null]);
  });

  it("offers swatches, alone if asked, and marks the chosen one", async () => {
    const { onValueCommit } = setup({
      inline: true,
      swatchesOnly: true,
      swatches: ["#F00", { value: "#0f766e", label: "Teal" }],
    });
    expect(screen.queryByRole("slider")).toBeNull();
    expect(screen.getByRole("button", { name: "#ff0000" })).toHaveAttribute("aria-pressed", "true");
    await userEvent.click(screen.getByRole("button", { name: "Teal" }));
    expect(screen.getByRole("button", { name: "Teal" })).toHaveAttribute("aria-pressed", "true");
    expect(onValueCommit).toHaveBeenCalledExactlyOnceWith("#0f766e");
  });

  it("picks from the screen where the browser can", async () => {
    const open = vi
      .fn()
      .mockRejectedValueOnce(new DOMException("gone", "AbortError"))
      .mockResolvedValueOnce({ sRGBHex: "#123456" });
    Object.assign(window, {
      EyeDropper: class {
        open = open;
      },
    });
    const { onValueChange } = setup({ inline: true });
    const button = screen.getByRole("button", { name: "Pick from the screen" });
    await userEvent.click(button);
    expect(onValueChange).not.toHaveBeenCalled();
    await userEvent.click(button);
    expect(onValueChange).toHaveBeenCalledExactlyOnceWith("#123456");
  });

  it("belongs to its field and its form", () => {
    const { container } = render(
      <FormField label="Accent" helperText="Used for links" disabled>
        <ColorPicker name="accent" defaultValue="#ABC" />
      </FormField>
    );
    const trigger = screen.getByRole("button", { name: "Accent #aabbcc" });
    expect(trigger).toHaveAccessibleDescription("Used for links");
    expect(trigger).toBeDisabled();
    expect(container.querySelector("input")).toHaveValue("#aabbcc");
  });

  it("waits for a controlled colour, and starts empty", async () => {
    setup({ value: null, clearable: true, helperText: "Optional" });
    const trigger = screen.getByRole("button", { name: "Brand Choose a color" });
    expect(trigger).toHaveAccessibleDescription("Optional");
    await userEvent.click(trigger);
    fireEvent.keyDown(area(), { key: "End" });
    expect(trigger).toHaveTextContent("Choose a color");
    expect(screen.getByRole("button", { name: "Clear" })).toBeDisabled();
  });
});
