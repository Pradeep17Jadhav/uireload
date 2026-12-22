import { useRef } from "react";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { TableOfContents } from "uireload/components/table-of-contents";

const items = [
  { id: "one", label: "One" },
  { id: "two", label: "Two", level: 2 },
  { id: "three", label: "Three" },
];
/** Where each heading is on the screen. */
let tops: Record<string, number> = {};
const current = () =>
  screen.getAllByRole("link").find((link) => link.hasAttribute("aria-current"))?.textContent;
const scroll = () => {
  fireEvent.scroll(document);
  act(() => {
    vi.advanceTimersByTime(20);
  });
};

beforeEach(() => {
  tops = { one: 0, two: 500, three: 900 };
  vi.useFakeTimers();
  vi.spyOn(Element.prototype, "getBoundingClientRect").mockImplementation(function (this: Element) {
    return { top: tops[this.id] ?? 0 } as DOMRect;
  });
});
afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});
const Page = () => (
  <>
    <h2 id="one">One</h2>
    <h3 id="two">Two</h3>
    <h2 id="three">Three</h2>
  </>
);

describe("TableOfContents", () => {
  it("links to the headings and follows the page", () => {
    const onActiveChange = vi.fn();
    render(
      <>
        <TableOfContents items={items} onActiveChange={onActiveChange} />
        <Page />
      </>
    );
    expect(screen.getByRole("navigation", { name: "On this page" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Two" })).toHaveAttribute("href", "#two");
    expect(current()).toBe("One");
    tops = { one: -400, two: 90, three: 500 };
    scroll();
    expect(current()).toBe("Two");
    scroll();
    expect(onActiveChange.mock.calls).toEqual([["one"], ["two"]]);
  });

  it("holds on to a heading that was pressed until the page has stopped", () => {
    render(
      <>
        <TableOfContents items={items} />
        <Page />
      </>
    );
    fireEvent.click(screen.getByRole("link", { name: "Three" }));
    scroll();
    expect(current()).toBe("Three");
    act(() => {
      vi.advanceTimersByTime(200);
    });
    scroll();
    expect(current()).toBe("One");
  });

  it("marks the last heading at the end of the page", () => {
    const { container } = render(
      <>
        <TableOfContents items={items} />
        <div data-testid="frame">
          <Page />
        </div>
      </>
    );
    const frame = container.querySelector("[data-testid]") as HTMLElement;
    Object.defineProperties(frame, {
      scrollTop: { value: 300 },
      clientHeight: { value: 200 },
      scrollHeight: { value: 500 },
    });
    fireEvent.scroll(frame);
    act(() => {
      vi.advanceTimersByTime(20);
    });
    expect(current()).toBe("Three");
  });

  it("reads the headings of a page, and new ones too", async () => {
    vi.useRealTimers();
    const Article = ({ more = false }) => {
      const content = useRef<HTMLDivElement>(null);
      return (
        <>
          <TableOfContents content={content} title="Contents" hideTitle />
          <div ref={content}>
            <Page />
            <h2>No id</h2>
            {more ? <h2 id="four">Four</h2> : null}
          </div>
        </>
      );
    };
    const { rerender } = render(<Article />);
    const names = () => screen.getAllByRole("link").map((link) => link.textContent);
    expect(names()).toEqual(["One", "Two", "Three"]);
    expect(screen.getByRole("link", { name: "Two" }).parentElement).toHaveAttribute(
      "data-level",
      "2"
    );
    rerender(<Article more />);
    await waitFor(() => expect(names()).toEqual(["One", "Two", "Three", "Four"]));
  });

  it("is not there when there is nothing to list", () => {
    const { container } = render(<TableOfContents items={[]} />);
    expect(container).toBeEmptyDOMElement();
  });
});
