import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { Timeline } from "uireload/components/timeline";

describe("Timeline", () => {
  it("is a named, ordered list", () => {
    const { container } = render(
      <Timeline label="History" items={[{ title: "Shipped" }, { title: "Ordered" }]} />
    );
    expect(screen.getByRole("list", { name: "History" }).tagName).toBe("OL");
    expect(screen.getAllByRole("listitem").map((node) => node.textContent)).toEqual([
      "Shipped",
      "Ordered",
    ]);
    expect(container.querySelector("time")).toBeNull();
  });

  it("holds everything an event can have", () => {
    const { container } = render(
      <Timeline
        titleAs="h3"
        items={[
          {
            title: "Version 0.7",
            time: "Today",
            dateTime: "2026-12-22",
            description: "Many new components",
            badge: <span>Latest</span>,
            content: <a href="#notes">Notes</a>,
            icon: <svg data-testid="icon" />,
          },
          { title: "Asha joined", marker: <img alt="Asha" src="data:," /> },
        ]}
      />
    );
    expect(screen.getByRole("heading", { level: 3, name: "Version 0.7" })).toBeInTheDocument();
    expect(container.querySelector("time")).toHaveAttribute("datetime", "2026-12-22");
    expect(screen.getByText("Latest")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Notes" })).toBeInTheDocument();
    expect(screen.getByTestId("icon")).toBeInTheDocument();
    expect(screen.getByRole("img", { name: "Asha" })).toBeInTheDocument();
  });

  it("says which event is current and which are still to come", () => {
    render(
      <Timeline
        items={[
          { title: "Now", state: "current" },
          { title: "Later", state: "upcoming" },
        ]}
      />
    );
    const [now, later] = screen.getAllByRole("listitem");
    expect(now).toHaveAttribute("aria-current", "step");
    expect(later).not.toHaveAttribute("aria-current");
    expect(later).toHaveTextContent("Later (upcoming)");
  });
});

describe("Timeline in groups", () => {
  const items = [
    { title: "One", dateTime: "2026-03-15T10:00" },
    { title: "Two", dateTime: "2026-03-15" },
    { title: "Three", dateTime: "2026-02-01" },
  ];

  it("puts a heading over each day or month, or over groups of the app's own", () => {
    const { container, rerender } = render(
      <Timeline label="Log" items={items} groupBy="day" locale="en-GB" />
    );
    const groups = () =>
      [...container.querySelectorAll(".uir-timeline__group")].map((node) => node.textContent);
    expect(groups()).toEqual(["15 March 2026", "1 February 2026"]);
    rerender(<Timeline label="Log" items={items} groupBy="month" locale="en-GB" />);
    expect(groups()).toEqual(["March 2026", "February 2026"]);
    rerender(
      <Timeline
        label="Log"
        items={items}
        groupBy={(item) => (item.title === "Two" ? "Later" : null)}
      />
    );
    expect(groups()).toEqual(["Later"]);
  });

  it("asks for more, and is horizontal", async () => {
    const onLoadMore = vi.fn();
    const { rerender } = render(<Timeline label="Log" items={items} onLoadMore={onLoadMore} />);
    await userEvent.click(screen.getByRole("button", { name: "Load more" }));
    expect(onLoadMore).toHaveBeenCalledTimes(1);
    rerender(<Timeline label="Log" items={items} orientation="horizontal" />);
    expect(screen.queryByRole("button")).toBeNull();
    expect(screen.getByRole("list")).toHaveAttribute("data-orientation", "horizontal");
  });
});
