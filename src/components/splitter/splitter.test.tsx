import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";

import { Splitter, type SplitterProps } from "uireload/components/splitter";

const panels = [
  { id: "files", label: "Files", defaultSize: 30, minSize: 20, collapsible: true, content: "Tree" },
  { id: "code", label: "Code", content: <button>Run</button> },
];
function setup(props: Partial<SplitterProps> = {}) {
  /* jsdom has no layout: two panels of 500 are 1000 pixels in all. */
  vi.spyOn(Element.prototype, "getBoundingClientRect").mockReturnValue({
    width: 500,
    height: 500,
  } as DOMRect);
  const onSizesChange = vi.fn();
  const onSizesCommit = vi.fn<(sizes: number[]) => void>();
  const view = render(
    <Splitter
      panels={panels}
      onSizesChange={onSizesChange}
      onSizesCommit={onSizesCommit}
      {...props}
    />
  );
  return { ...view, onSizesChange, onSizesCommit, handle: screen.getByRole("separator") };
}
const press = (node: Element, ...keys: string[]) =>
  keys.forEach((key) => fireEvent.keyDown(node, { key }));
/* jsdom has no `PointerEvent`, so these are mouse events under its names. */
const point = (target: Element | Window, type: string, at = 0) =>
  fireEvent(target, new MouseEvent(type, { bubbles: true, clientX: at, clientY: at }));
const drag = (node: Element, ...to: number[]) => {
  point(node, "pointerdown", 300);
  to.forEach((at) => point(window, "pointermove", at));
  point(window, "pointerup");
};
afterEach(() => vi.restoreAllMocks());

describe("Splitter", () => {
  it("describes its handle", () => {
    const { handle } = setup();
    expect(handle).toHaveAccessibleName("Resize Files");
    expect(handle).toHaveAttribute("aria-orientation", "vertical");
    expect(handle).toHaveAttribute("aria-valuenow", "30");
    expect(handle).toHaveAttribute("aria-valuemax", "90");
    expect(document.getElementById(handle.getAttribute("aria-controls")!)).toHaveTextContent(
      "Tree"
    );
  });

  it("follows a drag, and commits once", () => {
    const { handle, onSizesChange, onSizesCommit, container } = setup();
    drag(handle, 350, 400);
    expect(onSizesChange.mock.calls).toEqual([[[35, 65]], [[40, 60]]]);
    expect(onSizesCommit).toHaveBeenCalledExactlyOnceWith([40, 60]);
    expect(container.firstElementChild).not.toHaveAttribute("data-dragging");
    drag(handle);
    expect(onSizesCommit).toHaveBeenCalledOnce();
  });

  it("mirrors right to left, and turns on its side", () => {
    const { handle, onSizesCommit, unmount } = setup({ dir: "rtl" });
    drag(handle, 250);
    expect(onSizesCommit).toHaveBeenLastCalledWith([35, 65]);
    press(handle, "ArrowLeft");
    expect(onSizesCommit).toHaveBeenLastCalledWith([40, 60]);
    unmount();
    const vertical = setup({ orientation: "vertical" });
    press(vertical.handle, "ArrowRight");
    expect(vertical.onSizesCommit).not.toHaveBeenCalled();
    press(vertical.handle, "ArrowDown");
    expect(vertical.onSizesCommit).toHaveBeenLastCalledWith([35, 65]);
  });

  it("moves with the keyboard, and closes and opens with Enter", () => {
    const { handle, onSizesCommit, container } = setup();
    press(handle, "ArrowRight", "End", "Home");
    expect(onSizesCommit.mock.calls.map(([sizes]) => sizes[0])).toEqual([35, 90, 20]);
    press(handle, "Enter");
    const first = container.querySelector(".uir-splitter__panel");
    expect(first).toHaveAttribute("inert");
    expect(handle).toHaveAttribute("aria-valuenow", "0");
    press(handle, "Enter");
    expect(first).not.toHaveAttribute("inert");
    expect(handle).toHaveAttribute("aria-valuenow", "20");
    press(handle, "Enter", "ArrowRight");
    expect(handle).toHaveAttribute("aria-valuenow", "20");
  });

  it("goes back on a double press", () => {
    const { handle, onSizesCommit } = setup();
    press(handle, "End");
    fireEvent.doubleClick(handle);
    expect(onSizesCommit).toHaveBeenLastCalledWith([30, 70]);
  });

  it("keeps controlled sizes, and does nothing while disabled", () => {
    const { handle, onSizesChange } = setup({ sizes: [50, 50] });
    press(handle, "ArrowRight");
    expect(onSizesChange).toHaveBeenCalledWith([55, 45]);
    expect(handle).toHaveAttribute("aria-valuenow", "50");
  });

  it("stops while disabled", () => {
    const { handle, onSizesChange } = setup({ disabled: true });
    press(handle, "ArrowRight", "Enter");
    drag(handle, 500);
    fireEvent.doubleClick(handle);
    expect(onSizesChange).not.toHaveBeenCalled();
    expect(handle).not.toHaveAttribute("tabindex");
  });

  it("stays closed when a key pushes a closed panel further", async () => {
    const user = userEvent.setup();
    const onSizesChange = vi.fn();
    render(
      <Splitter
        sizes={[0, 100]}
        onSizesChange={onSizesChange}
        panels={[
          { id: "a", label: "A", content: "A", collapsible: true, minSize: 20 },
          { id: "b", label: "B", content: "B" },
        ]}
      />
    );
    screen.getByRole("separator").focus();
    await user.keyboard("{ArrowLeft}");
    expect(onSizesChange).not.toHaveBeenCalled();
    await user.keyboard("{ArrowRight}");
    expect(onSizesChange).toHaveBeenLastCalledWith([20, 80]);
  });
});
