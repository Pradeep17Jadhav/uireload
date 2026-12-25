/**
 * Components that change with the room they get. jsdom lays nothing out, so the widths and the places of
 * the buttons are given here.
 */

import { act, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Pagination, Popover, Stepper } from "uireload";

let width = 0;
let observers: (() => void)[] = [];

const resizeTo = (next: number): void => {
  width = next;
  act(() => observers.forEach((notify) => notify()));
};

beforeEach(() => {
  observers = [];
  vi.stubGlobal(
    "ResizeObserver",
    class {
      private readonly notify: () => void;
      constructor(callback: () => void) {
        this.notify = callback;
      }
      observe(): void {
        observers.push(this.notify);
      }
      unobserve(): void {}
      disconnect(): void {
        observers = observers.filter((notify) => notify !== this.notify);
      }
    }
  );
  vi.spyOn(HTMLElement.prototype, "clientWidth", "get").mockImplementation(() => width);
});

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe("Stepper", () => {
  const steps = [{ label: "Cart" }, { label: "Address" }, { label: "Payment" }, { label: "Done" }];
  const orientation = (container: HTMLElement) =>
    container.querySelector(".uir-stepper")?.getAttribute("data-orientation");

  it("puts the steps under one another where they have no room, and back", () => {
    width = 1000;
    const { container } = render(<Stepper steps={steps} />);
    expect(orientation(container)).toBe("horizontal");
    resizeTo(200);
    expect(orientation(container)).toBe("vertical");
    resizeTo(1000);
    expect(orientation(container)).toBe("horizontal");
  });

  it("stays horizontal with `responsive={false}` and as a bar", () => {
    width = 200;
    const fixed = render(<Stepper steps={steps} responsive={false} />);
    expect(orientation(fixed.container)).toBe("horizontal");
    const bar = render(<Stepper steps={steps} variant="bar" />);
    expect(orientation(bar.container)).toBe("horizontal");
  });
});

describe("Pagination", () => {
  /* Every button is 40px wide, and one that does not fit goes to the next line. */
  beforeEach(() => {
    vi.spyOn(HTMLElement.prototype, "offsetTop", "get").mockImplementation(function top(
      this: HTMLElement
    ) {
      const buttons = [...(this.closest("nav")?.querySelectorAll("button") ?? [])];
      return Math.floor((buttons.indexOf(this as HTMLButtonElement) * 40) / Math.max(width, 40));
    });
  });

  const names = () => screen.getAllByRole("button").map((button) => button.textContent);

  it("leaves out more and more until the row fits", () => {
    width = 1000;
    render(<Pagination pageCount={20} page={9} />);
    const all = names().length;
    expect(screen.getByRole("button", { name: "First page" })).toBeInTheDocument();
    resizeTo(300);
    expect(screen.queryByRole("button", { name: "First page" })).toBeNull();
    expect(screen.getByRole("button", { name: "Page 9" })).toBeInTheDocument();
    resizeTo(200);
    expect(screen.queryByRole("button", { name: "Page 9" })).toBeNull();
    expect(screen.getByRole("button", { name: "Page 20" })).toBeInTheDocument();
    resizeTo(100);
    expect(names()).toHaveLength(2);
    resizeTo(1000);
    expect(names()).toHaveLength(all);
  });

  it("lets the row wrap with `responsive={false}` and with every page asked for", () => {
    width = 100;
    const { unmount } = render(<Pagination pageCount={20} page={9} responsive={false} />);
    expect(screen.getByRole("button", { name: "First page" })).toBeInTheDocument();
    unmount();
    render(<Pagination pageCount={20} page={9} siblingCount="all" />);
    expect(screen.getByRole("button", { name: "Page 13" })).toBeInTheDocument();
  });
});

describe("Popover", () => {
  it("tells a list how much room there is above the keyboard of a phone", () => {
    vi.stubGlobal("innerHeight", 700);
    vi.stubGlobal(
      "visualViewport",
      Object.assign(new EventTarget(), { scale: 1, offsetTop: 0, height: 400 })
    );
    const anchor = document.createElement("button");
    document.body.append(anchor);
    vi.spyOn(anchor, "getBoundingClientRect").mockReturnValue(new DOMRect(0, 60, 100, 40));
    render(
      <Popover open anchor={{ current: anchor }} onOpenChange={() => undefined} label="List">
        content
      </Popover>
    );
    const room = Number.parseFloat(
      document
        .querySelector<HTMLElement>(".uir-popover")
        ?.style.getPropertyValue("--uir-popover-room") ?? ""
    );
    /* 400 less the 100 down to the anchor, and the gaps. */
    expect(room).toBeGreaterThan(250);
    expect(room).toBeLessThan(300);
    anchor.remove();
  });
});
