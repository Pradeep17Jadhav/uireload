import { fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { ImageViewer } from "uireload/components/image-viewer";

const images = [
  { src: "/a.jpg", alt: "Kitchen" },
  { src: "/b.jpg", alt: "Garden", caption: "Shared" },
  { src: "/c.jpg", alt: "Bath" },
];
const viewer = () => screen.getByRole("dialog");
const large = () => within(viewer()).getByRole<HTMLImageElement>("img", { hidden: true });
const press = (name: string) => userEvent.click(within(viewer()).getByRole("button", { name }));

describe("ImageViewer", () => {
  it("opens the picture that was pressed, and gives the focus back", async () => {
    render(<ImageViewer label="Photos" images={images} />);
    expect(screen.getByRole("group", { name: "Photos" })).toBeInTheDocument();
    const garden = screen.getByRole("button", { name: "Open Garden" });
    await userEvent.click(garden);
    expect(large()).toHaveAttribute("src", "/b.jpg");
    expect(viewer()).toHaveTextContent("2 of 3");
    expect(viewer()).toHaveTextContent("Shared");
    expect(viewer()).toHaveFocus();
    await userEvent.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(garden).toHaveFocus();
  });

  it("goes through the set with keys and buttons, and around its end", async () => {
    const onIndexChange = vi.fn();
    render(<ImageViewer images={images} defaultOpen onIndexChange={onIndexChange} />);
    await userEvent.keyboard("{ArrowRight}");
    expect(large()).toHaveAttribute("src", "/b.jpg");
    await press("Previous picture");
    await press("Previous picture");
    expect(large()).toHaveAttribute("src", "/c.jpg");
    await userEvent.keyboard("{Home}");
    await press("Bath");
    expect(onIndexChange.mock.calls.flat()).toEqual([1, 0, 2, 0, 2]);
  });

  it("stops at the ends without a loop", async () => {
    render(<ImageViewer images={images} defaultOpen loop={false} />);
    expect(screen.getByRole("button", { name: "Previous picture" })).toHaveAttribute(
      "aria-disabled",
      "true"
    );
    await userEvent.keyboard("{ArrowLeft}");
    expect(large()).toHaveAttribute("src", "/a.jpg");
  });

  it("zooms, turns, mirrors and goes back, and starts the next picture afresh", async () => {
    render(
      <ImageViewer images={images} defaultOpen actions={["zoom", "rotate", "flip", "reset"]} />
    );
    const rest = large().style.transform;
    await press("Zoom in");
    expect(large().style.transform).toContain("scale(1.5)");
    await userEvent.keyboard("+-");
    await press("Turn");
    await press("Mirror");
    expect(large().style.transform).toContain("rotate(90deg) scaleX(-1)");
    await press("Reset");
    expect(large().style.transform).toBe(rest);
    await press("Zoom in");
    await userEvent.keyboard("0");
    expect(large().style.transform).toBe(rest);
    await press("Zoom in");
    await press("Next picture");
    expect(large().style.transform).toBe(rest);
  });

  it("says when a picture cannot be loaded", () => {
    render(<ImageViewer images={images} defaultOpen />);
    fireEvent.error(large());
    expect(screen.getByRole("alert")).toHaveTextContent("could not be loaded");
  });

  it("writes what a small picture shows when it cannot be loaded", () => {
    render(<ImageViewer images={images} />);
    const kitchen = screen.getByRole("button", { name: "Open Kitchen" });
    fireEvent.error(kitchen.querySelector("img") as Element);
    expect(kitchen).toHaveTextContent("Kitchen");
    expect(kitchen.querySelector("img")).toBeNull();
  });

  it("closes with a press beside the picture, and not on it", async () => {
    render(<ImageViewer images={images} defaultOpen />);
    await userEvent.click(large());
    expect(viewer()).toBeInTheDocument();
    await userEvent.click(document.querySelector(".uir-image-viewer__stage") as Element);
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("counts the pictures that are not shown on the page", () => {
    render(<ImageViewer images={images} maxVisible={2} />);
    expect(screen.getAllByRole("button")).toHaveLength(2);
    expect(screen.getByRole("button", { name: "Open Garden, +1 more" })).toBeInTheDocument();
  });

  it("needs no controls for one picture, and shows nothing for none", () => {
    const { rerender } = render(<ImageViewer images={images.slice(0, 1)} defaultOpen />);
    expect(screen.queryByRole("button", { name: "Next picture" })).toBeNull();
    rerender(<ImageViewer images={[]} open />);
    expect(screen.queryByRole("dialog")).toBeNull();
  });
});

describe("ImageViewer: zoom and backdrop", () => {
  const images = [{ src: "/1.jpg", alt: "One" }];
  const scale = () =>
    /scale\(([\d.]+)\)/.exec(
      document.querySelector<HTMLElement>(".uir-image-viewer__image")?.style.transform ?? ""
    )?.[1];

  it("zooms by zoomStep, up to maxZoom", async () => {
    render(<ImageViewer images={images} defaultOpen zoomStep={1} maxZoom={2.5} />);
    await userEvent.keyboard("+");
    expect(scale()).toBe("2");
    await userEvent.keyboard("+");
    expect(scale()).toBe("2.5");
  });

  it("zooms with the wheel unless wheelZoom is off", () => {
    const { unmount } = render(<ImageViewer images={images} defaultOpen />);
    const stage = () => document.querySelector(".uir-image-viewer__stage") as Element;
    fireEvent.wheel(stage(), { deltaY: -400 });
    expect(Number(scale())).toBeGreaterThan(1);
    unmount();
    render(<ImageViewer images={images} defaultOpen wheelZoom={false} />);
    fireEvent.wheel(stage(), { deltaY: -400 });
    expect(scale()).toBe("1");
  });

  it("closes on a press beside the picture unless that is off", async () => {
    const onOpenChange = vi.fn();
    const viewer = (close: boolean) => (
      <ImageViewer images={images} open onOpenChange={onOpenChange} closeOnBackdropPress={close} />
    );
    const { rerender } = render(viewer(false));
    const stage = document.querySelector(".uir-image-viewer__stage") as Element;
    await userEvent.click(stage);
    expect(onOpenChange).not.toHaveBeenCalled();
    rerender(viewer(true));
    await userEvent.click(stage);
    expect(onOpenChange).toHaveBeenCalledExactlyOnceWith(false);
  });
});

describe("ImageViewer: without zoom", () => {
  it("does not zoom from a pinch when zoom is not one of the actions", () => {
    render(<ImageViewer defaultOpen actions={["rotate"]} images={[{ src: "a.jpg", alt: "A" }]} />);
    const stage = document.querySelector(".uir-image-viewer__stage")!;
    const image = document.querySelector<HTMLElement>(".uir-image-viewer__image")!;
    const point = (type: string, pointerId: number, clientX: number): void => {
      const event = new MouseEvent(type, { bubbles: true, clientX, clientY: 10 });
      Object.defineProperty(event, "pointerId", { value: pointerId });
      fireEvent(stage, event);
    };
    point("pointerdown", 1, 100);
    point("pointerdown", 2, 200);
    point("pointermove", 2, 400);
    expect(image.style.transform).toContain("scale(1)");
  });
});

describe("ImageViewer: search engines", () => {
  it("gives the small pictures their text, and loads them at once when asked", () => {
    const images = [{ src: "/a.jpg", alt: "A red boat" }];
    const { container, rerender } = render(<ImageViewer images={images} />);
    const picture = () => container.querySelector("img");
    expect(picture()).toHaveAttribute("alt", "A red boat");
    expect(picture()).toHaveAttribute("loading", "lazy");
    rerender(<ImageViewer images={images} imageLoading="eager" />);
    expect(picture()).toHaveAttribute("loading", "eager");
  });

  it("keeps captions and the other pictures in the HTML when asked to", async () => {
    const all = [
      { src: "/1.jpg", alt: "One", caption: "The first" },
      { src: "/2.jpg", alt: "Two" },
      { src: "/3.jpg", alt: "Three" },
    ];
    const { container, rerender } = render(<ImageViewer images={all} maxVisible={2} />);
    expect(container.querySelector("figure")).toBeNull();

    rerender(<ImageViewer images={all} maxVisible={2} prerender />);
    const figures = [...container.querySelectorAll("figure")];
    // The second one is on the page already, and has nothing to add.
    expect(figures.map((figure) => figure.querySelector("img")?.alt)).toEqual(["One", "Three"]);
    expect(figures[0]?.querySelector("figcaption")).toHaveTextContent("The first");
    expect(figures[0]?.querySelector("img")).toHaveAttribute("loading", "lazy");
    expect(figures[0]?.parentElement).not.toBeVisible();

    await userEvent.click(screen.getByRole("button", { name: /One/ }));
    expect(container.querySelector("figure")).toBeNull();
    expect(screen.getAllByText("The first")).toHaveLength(1);
  });
});
