import { readFileSync } from "node:fs";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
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
    const { onValueChange, onValueCommit } = setup({ inline: true, changeDelay: 0 });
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

  it("shows every step of a drag at once, and reports it at the pace of changeDelay", () => {
    vi.useFakeTimers();
    try {
      const { onValueChange, onValueCommit } = setup({ inline: true, changeDelay: 200 });
      const hue = screen.getByRole("slider", { name: "Hue" });
      const drag = (to: string) => fireEvent.change(hue, { target: { value: to } });
      const reported = (): unknown[] => onValueChange.mock.calls.flat() as unknown[];
      drag("60");
      drag("120");
      drag("180");
      expect(hue).toHaveValue("180");
      expect(screen.getByRole("textbox")).toHaveValue("#00ffff");
      expect(reported()).toEqual(["#ffff00"]);
      act(() => void vi.advanceTimersByTime(200));
      expect(reported()).toEqual(["#ffff00", "#00ffff"]);
      drag("240");
      expect(onValueCommit).not.toHaveBeenCalled();
      fireEvent.pointerUp(hue);
      act(() => void vi.advanceTimersByTime(1000));
      expect(reported()).toEqual(["#ffff00", "#00ffff", "#0000ff"]);
      expect(onValueCommit).toHaveBeenCalledExactlyOnceWith("#0000ff");
    } finally {
      vi.useRealTimers();
    }
  });

  it("follows a drag when the page only listens to onValueCommit", () => {
    const Saved = () => {
      const [color, setColor] = useState<string | null>("#ff0000");
      return <ColorPicker inline label="Brand" value={color} onValueCommit={setColor} />;
    };
    render(<Saved />);
    const hue = screen.getByRole("slider", { name: "Hue" });
    fireEvent.change(hue, { target: { value: "120" } });
    expect(hue).toHaveValue("120");
    fireEvent.change(hue, { target: { value: "240" } });
    fireEvent.pointerUp(hue);
    expect(hue).toHaveValue("240");
    expect(screen.getByRole("textbox")).toHaveValue("#0000ff");
  });

  it("commits a colour again after the page has set another one", async () => {
    const onValueCommit = vi.fn();
    const picker = (value: string) => (
      <ColorPicker
        inline
        label="Brand"
        value={value}
        swatches={["#0000ff"]}
        onValueCommit={onValueCommit}
      />
    );
    const { rerender } = render(picker("#ff0000"));
    await userEvent.click(screen.getByRole("button", { name: "#0000ff" }));
    rerender(picker("#0000ff"));
    rerender(picker("#ff0000"));
    await userEvent.click(screen.getByRole("button", { name: "#0000ff" }));
    expect(onValueCommit).toHaveBeenCalledTimes(2);
  });

  it("goes back to the value when the page refuses the colour of a drag", () => {
    render(<ColorPicker inline label="Brand" value="#ff0000" />);
    const hue = screen.getByRole("slider", { name: "Hue" });
    fireEvent.change(hue, { target: { value: "120" } });
    expect(hue).toHaveValue("120");
    fireEvent.pointerUp(hue);
    expect(hue).toHaveValue("0");
  });

  it("keeps the colour of a drag that Escape ends", async () => {
    const { onValueCommit } = setup();
    await userEvent.click(screen.getByRole("button", { name: /Brand/ }));
    fireEvent.change(screen.getByRole("slider", { name: "Hue" }), { target: { value: "120" } });
    await userEvent.keyboard("{Escape}");
    expect(onValueCommit).toHaveBeenCalledExactlyOnceWith("#00ff00");
    expect(screen.getByRole("button", { name: /Brand/ })).toHaveTextContent("#00ff00");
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

describe("ColorPicker: the width of the field", () => {
  it("has room for the widest code, so that it does not move with the color", () => {
    const css = readFileSync("src/components/color-picker/color-picker.css", "utf8");
    const value = /\.uir-color-picker__value \{([^}]*)\}/.exec(css)?.[1];
    expect(value).toContain("min-inline-size: calc(var(--_characters)");
    render(<ColorPicker label="Brand" alpha />);
    expect(document.querySelector(".uir-color-picker")).toHaveAttribute("data-alpha");
  });

  it("shows its colour without a way to change it while read-only, and still sends it", async () => {
    const { container, onValueChange } = setup({ readOnly: true, name: "brand" });
    const trigger = screen.getByRole("button", { name: "Brand #ff0000" });
    expect(trigger).toHaveAttribute("aria-disabled", "true");
    await userEvent.click(trigger);
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(container.querySelector("input[name=brand]")).toHaveValue("#ff0000");
    expect(container.querySelector("input[name=brand]")).toBeEnabled();
    expect(onValueChange).not.toHaveBeenCalled();
  });

  it("holds the panel in the page while read-only", () => {
    setup({ readOnly: true, inline: true, swatches: ["#00ff00"] });
    expect(area()).toHaveAttribute("aria-disabled", "true");
    expect(screen.getByRole("button", { name: "#00ff00" })).toBeDisabled();
    // The code can still be copied.
    expect(screen.getByRole("textbox")).toHaveAttribute("readonly");
    expect(screen.getByRole("textbox")).toBeEnabled();
  });
});

it("keeps the style of `slotProps.root` beside its own", () => {
  const { container } = render(
    <ColorPicker
      label="Colour"
      slotProps={{ root: { style: { margin: 4 } } }}
      style={{ padding: 2 }}
    />
  );
  expect(container.firstElementChild).toHaveStyle({ margin: "4px", padding: "2px" });
});
