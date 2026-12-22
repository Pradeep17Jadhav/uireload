import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { Badge } from "uireload/components/badge";

const mark = (root: HTMLElement) => root.querySelector(".uir-badge__mark");

describe("Badge", () => {
  it.each([
    [{ content: 3 }, "3"],
    [{ content: 100 }, "99+"],
    [{ content: 99 }, "99"],
    [{ content: 1200, max: 999 }, "999+"],
    [{ content: 0, showZero: true }, "0"],
    [{ content: "New" }, "New"],
  ])("shows %o as %s", (props, text) => {
    const { container } = render(<Badge {...props} />);
    expect(mark(container)?.textContent).toBe(text);
  });

  it.each([{ content: 0 }, {}, { content: 4, hidden: true }, { dot: true, hidden: true }])(
    "leaves the mark out for %o and keeps what it sits on",
    (props) => {
      const { container } = render(
        <Badge {...props}>
          <button>Inbox</button>
        </Badge>
      );
      expect(mark(container)).toBeNull();
      expect(screen.getByRole("button", { name: "Inbox" })).toBeInTheDocument();
    }
  );

  it("reads the label in place of the number", () => {
    const { container } = render(<Badge content={128} label="128 unread" />);
    expect(screen.getByText("128 unread")).toBeInTheDocument();
    expect(screen.getByText("99+")).toHaveAttribute("aria-hidden", "true");
    expect(mark(container)).toHaveAttribute("data-tone", "danger");
  });

  it("sits on a corner only when there is something to sit on", () => {
    const { container, rerender } = render(<Badge dot label="Online" />);
    expect(container.firstElementChild).toHaveAttribute("data-standalone");
    rerender(
      <Badge dot placement="bottom-start" overlap="circular">
        <span>A</span>
      </Badge>
    );
    expect(container.firstElementChild).toHaveAttribute("data-placement", "bottom-start");
    expect(container.firstElementChild).toHaveAttribute("data-overlap", "circular");
    expect(mark(container)).toHaveAttribute("data-dot");
    expect(mark(container)).toHaveAttribute("data-ring");
  });
});
