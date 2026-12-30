import { act, fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { Collapse } from "uireload/components/collapse";

describe("Collapse", () => {
  it("marks open and closed states, and makes closed content inert and hidden", () => {
    const { container, rerender } = render(
      <Collapse in>
        <button type="button">Inside</button>
      </Collapse>
    );
    const root = container.firstElementChild!;
    const inner = root.firstElementChild as HTMLElement;
    expect(root).toHaveAttribute("data-open", "");
    expect(inner.inert).toBe(false);
    rerender(
      <Collapse in={false}>
        <button type="button">Inside</button>
      </Collapse>
    );
    expect(root).not.toHaveAttribute("data-open");
    expect(inner.inert).toBe(true);
    expect(inner).toHaveAttribute("aria-hidden", "true");
    expect(screen.queryByRole("button")).toBeNull();
  });

  it("unmounts on exit after the transition, and reports it", () => {
    const onDone = vi.fn();
    const { container, rerender } = render(
      <Collapse in unmountOnExit onTransitionDone={onDone}>
        <p>Body</p>
      </Collapse>
    );
    rerender(
      <Collapse in={false} unmountOnExit onTransitionDone={onDone}>
        <p>Body</p>
      </Collapse>
    );
    expect(container.querySelector("p")).not.toBeNull();
    fireEvent.transitionEnd(container.firstElementChild!);
    expect(container.querySelector("p")).toBeNull();
    expect(onDone).toHaveBeenCalledWith(false);
  });

  it("unmounts by timer when no transition fires", () => {
    vi.useFakeTimers();
    try {
      const { container, rerender } = render(
        <Collapse in unmountOnExit>
          <p>Body</p>
        </Collapse>
      );
      rerender(
        <Collapse in={false} unmountOnExit>
          <p>Body</p>
        </Collapse>
      );
      act(() => {
        vi.advanceTimersByTime(500);
      });
      expect(container.querySelector("p")).toBeNull();
    } finally {
      vi.useRealTimers();
    }
  });

  it("keeps a collapsed size and orientation", () => {
    const { container } = render(
      <Collapse in={false} collapsedSize={40} orientation="horizontal">
        x
      </Collapse>
    );
    const root = container.firstElementChild as HTMLElement;
    expect(root).toHaveAttribute("data-partial", "");
    expect(root).toHaveAttribute("data-orientation", "horizontal");
    expect(root.style.getPropertyValue("--uir-collapse-min")).toBe("40px");
  });
});

describe("Collapse: without a transition", () => {
  it("still says when it is done, as with reduced motion", async () => {
    const onDone = vi.fn();
    const { rerender } = render(
      <Collapse in={false} onTransitionDone={onDone}>
        Details
      </Collapse>
    );
    await act(async () => Promise.resolve());
    expect(onDone).not.toHaveBeenCalled();
    rerender(
      <Collapse in onTransitionDone={onDone}>
        Details
      </Collapse>
    );
    await act(async () => Promise.resolve());
    expect(onDone).toHaveBeenCalledTimes(1);
    expect(onDone).toHaveBeenCalledWith(true);
  });
});
