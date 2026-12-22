import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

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
