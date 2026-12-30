import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { LoadingOverlay } from "uireload/components/loading-overlay";

const cover = () => document.querySelector(".uir-loading-overlay__cover");
beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());
const pass = (time: number) =>
  act(() => {
    vi.advanceTimersByTime(time);
  });

describe("LoadingOverlay", () => {
  it("covers what is in it, and lets nobody use it", () => {
    const { container, rerender } = render(
      <LoadingOverlay loading label="Saving">
        <button type="button">Edit</button>
      </LoadingOverlay>
    );
    expect(container.firstElementChild).toHaveAttribute("aria-busy", "true");
    expect(screen.getByText("Saving")).toBeInTheDocument();
    const content = container.querySelector<HTMLElement>(".uir-loading-overlay__content");
    expect(content?.inert).toBe(true);
    rerender(
      <LoadingOverlay loading={false} label="Saving">
        <button type="button">Edit</button>
      </LoadingOverlay>
    );
    expect(content?.inert).toBe(false);
    expect(cover()).toBeNull();
  });

  it("does not flash for quick work, and stays a while once it shows", () => {
    const view = (loading: boolean) => (
      <LoadingOverlay loading={loading} delay={200} minDuration={500} />
    );
    const { rerender } = render(view(true));
    pass(199);
    expect(cover()).toBeNull();
    rerender(view(false));
    pass(1000);
    expect(cover()).toBeNull();
    rerender(view(true));
    pass(200);
    expect(cover()).not.toBeNull();
    rerender(view(false));
    pass(400);
    expect(cover()).not.toBeNull();
    pass(100);
    expect(cover()).toBeNull();
  });

  it("gives the focus back to what had it", () => {
    const view = (loading: boolean) => (
      <LoadingOverlay loading={loading}>
        <button type="button">Edit</button>
      </LoadingOverlay>
    );
    const { rerender } = render(view(false));
    const edit = screen.getByText("Edit");
    act(() => edit.focus());
    rerender(view(true));
    /* A browser takes the focus from what is inert. This one does not know it. */
    act(() => edit.blur());
    rerender(view(false));
    expect(edit).toHaveFocus();
  });

  it("covers the page, holds the focus, and can be cancelled", () => {
    const onCancel = vi.fn();
    render(<LoadingOverlay loading fullPage label="Importing" onCancel={onCancel} />);
    const dialog = screen.getByRole("dialog", { name: "Importing" });
    expect(dialog).toHaveAttribute("aria-modal", "true");
    expect(dialog).toContainElement(document.activeElement as HTMLElement);
    expect(document.documentElement.style.overflow).toBe("hidden");
    fireEvent.click(screen.getByRole("button", { name: "Cancel" }));
    fireEvent.keyDown(document.activeElement ?? document.body, { key: "Escape" });
    expect(onCancel).toHaveBeenCalledTimes(2);
  });

  it("shows how far it is", () => {
    render(<LoadingOverlay loading progress={40} />);
    expect(screen.getByText("40%")).toBeInTheDocument();
  });

  it("turns any variant of the spinner", () => {
    const { container, rerender } = render(<LoadingOverlay loading indicator="segments" />);
    expect(container.querySelector(".uir-spinner")).toHaveAttribute("data-variant", "segments");
    rerender(<LoadingOverlay loading indicator="spinner" />);
    expect(container.querySelector(".uir-spinner")).toHaveAttribute("data-variant", "ring");
    rerender(<LoadingOverlay loading indicator="comet" progress={40} />);
    expect(screen.getByText("40%")).toBeInTheDocument();
    rerender(<LoadingOverlay loading indicator="Please wait" />);
    expect(screen.getByText("Please wait")).toBeInTheDocument();
  });
});
