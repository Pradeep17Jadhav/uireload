import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { Carousel, type CarouselProps } from "uireload/components/carousel";

/** jsdom has no layout. Each slide is 100 wide, and `position` is what has been scrolled. */
let position = 0;
let visible = 100;
function setup(props: Partial<CarouselProps> = {}, slides = 4) {
  const onIndexChange = vi.fn();
  const view = render(
    <Carousel label="Photos" onIndexChange={onIndexChange} {...props}>
      {Array.from({ length: slides }, (_, at) => (
        <button key={at}>Photo {at + 1}</button>
      ))}
    </Carousel>
  );
  return { ...view, onIndexChange };
}
const viewport = () => screen.getByRole("group", { name: "Slides" });
const slide = (at: number) => viewport().children[at] as HTMLElement;
const press = (name: string) => fireEvent.click(screen.getByRole("button", { name }));

beforeEach(() => {
  position = 0;
  visible = 100;
  vi.spyOn(Element.prototype, "clientWidth", "get").mockImplementation(() => visible);
  vi.useFakeTimers();
  vi.spyOn(Element.prototype, "getBoundingClientRect").mockImplementation(function (this: Element) {
    const at = [...(this.parentElement?.children ?? [])].indexOf(this);
    const left = this.classList.contains("uir-carousel__slide") ? at * 100 - position : 0;
    return { left, right: left + 100, width: 100 } as DOMRect;
  });
  Element.prototype.scrollBy = vi.fn(function (options?: ScrollToOptions | number) {
    position += (options as ScrollToOptions).left ?? 0;
  }) as typeof Element.prototype.scrollBy;
});
afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
  Reflect.deleteProperty(Element.prototype, "scrollBy");
});

describe("Carousel", () => {
  it("is a named region of numbered slides, with the hidden ones out of reach", () => {
    setup();
    expect(screen.getByRole("region", { name: "Photos" })).toHaveAttribute(
      "aria-roledescription",
      "carousel"
    );
    expect(slide(0)).toHaveAccessibleName("1 of 4");
    expect(slide(0)).not.toHaveAttribute("inert");
    expect(slide(1)).toHaveAttribute("inert");
  });

  it("moves with the arrows and stops at the ends", () => {
    const { onIndexChange } = setup({ defaultIndex: 2 });
    expect(position).toBe(200);
    press("Next slide");
    expect(position).toBe(300);
    expect(screen.getByRole("status")).toHaveTextContent("4 of 4");
    expect(screen.getByRole("button", { name: "Next slide" })).toHaveAttribute("aria-disabled");
    press("Next slide");
    expect(onIndexChange).toHaveBeenCalledExactlyOnceWith(3);
  });

  it("goes around when it loops, and by more than one", () => {
    const { onIndexChange } = setup({ loop: true, slidesPerMove: 3 });
    press("Previous slide");
    press("Next slide");
    press("Next slide");
    press("Next slide");
    expect(onIndexChange.mock.calls.flat()).toEqual([3, 0, 3, 0]);
  });

  it("reports where a swipe came to rest, once", () => {
    const { onIndexChange } = setup();
    position = 95;
    fireEvent.scroll(viewport());
    position = 210;
    fireEvent.scroll(viewport());
    expect(onIndexChange).not.toHaveBeenCalled();
    act(() => {
      vi.advanceTimersByTime(200);
    });
    expect(onIndexChange).toHaveBeenCalledExactlyOnceWith(2);
    expect(screen.getByRole("status")).toBeEmptyDOMElement();
  });

  it("scrolls back when a controlled position stays", () => {
    const { onIndexChange } = setup({ index: 0 });
    position = 100;
    fireEvent.scroll(viewport());
    act(() => {
      vi.advanceTimersByTime(200);
    });
    expect(onIndexChange).toHaveBeenCalledWith(1);
    expect(position).toBe(0);
  });

  it("follows the arrow keys on the row, and leaves those in a slide alone", () => {
    const { onIndexChange } = setup({ dir: "rtl" });
    fireEvent.keyDown(viewport(), { key: "ArrowLeft" });
    expect(onIndexChange).toHaveBeenCalledExactlyOnceWith(1);
    fireEvent.keyDown(screen.getByText("Photo 2"), { key: "ArrowLeft" });
    expect(onIndexChange).toHaveBeenCalledOnce();
  });

  it("has a dot for each position, not for each slide", () => {
    visible = 300;
    setup({ slidesPerView: 3, gap: 0 });
    const dots = screen.getAllByRole("button", { name: /Go to position/ });
    expect(dots).toHaveLength(2);
    fireEvent.click(dots[1]!);
    expect(dots[1]).toHaveAttribute("aria-current", "true");
    expect(slide(0)).toHaveAttribute("inert");
    expect(slide(3)).not.toHaveAttribute("inert");
  });

  it("has no controls when everything is in view", () => {
    const { container } = setup({ autoPlay: 1000 }, 1);
    expect(screen.getAllByRole("button")).toHaveLength(1);
    expect(container.querySelector("[tabindex]")).toBeNull();
  });

  it("plays, and waits while someone is in it", () => {
    const { onIndexChange } = setup({ autoPlay: 1000, loop: true });
    const wait = () => {
      act(() => {
        vi.advanceTimersByTime(1000);
      });
    };
    wait();
    expect(onIndexChange.mock.calls.flat()).toEqual([1]);
    act(() => screen.getByRole("button", { name: "Next slide" }).focus());
    wait();
    expect(onIndexChange).toHaveBeenCalledOnce();
    act(() => (document.activeElement as HTMLElement).blur());
    wait();
    expect(onIndexChange.mock.calls.flat()).toEqual([1, 2]);
    press("Pause");
    wait();
    expect(onIndexChange).toHaveBeenCalledTimes(2);
    expect(screen.getByRole("button", { name: "Play" })).toBeInTheDocument();
  });

  it("does not play for people who asked for less motion", () => {
    vi.stubGlobal("matchMedia", () => ({
      matches: true,
      addEventListener: () => undefined,
      removeEventListener: () => undefined,
    }));
    const { onIndexChange } = setup({ autoPlay: 1000 });
    act(() => {
      vi.advanceTimersByTime(5000);
    });
    expect(onIndexChange).not.toHaveBeenCalled();
    vi.unstubAllGlobals();
  });
});

describe("Carousel: indicator", () => {
  it("writes the position in place of the dots, and keeps the words from being read twice", () => {
    setup({ indicator: "count" });
    expect(screen.queryByRole("button", { name: /Go to position/ })).toBeNull();
    const count = document.querySelector(".uir-carousel__count");
    expect(count).toHaveTextContent("1 of 4");
    expect(count).toHaveAttribute("aria-hidden", "true");
    press("Next slide");
    expect(count).toHaveTextContent("2 of 4");
  });

  it("keeps the buttons for bars, and draws nothing with `dots` off", () => {
    const { unmount } = setup({ indicator: "bars" });
    expect(screen.getAllByRole("button", { name: /Go to position/ })).toHaveLength(4);
    unmount();
    setup({ indicator: "count", dots: false });
    expect(document.querySelector(".uir-carousel__count")).toBeNull();
  });
});
