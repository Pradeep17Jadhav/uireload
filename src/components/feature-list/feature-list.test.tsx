import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { FeatureList } from "uireload/components/feature-list";

describe("FeatureList", () => {
  const items = [
    { title: "Private", description: "Nothing is uploaded.", icon: <svg data-testid="icon" /> },
    { title: "Fast" },
  ];

  it.each(["inline", "card"] as const)("is a list of headed points when %s", (layout) => {
    const { container } = render(<FeatureList items={items} layout={layout} />);
    expect(screen.getByRole("list")).toHaveAttribute("data-layout", layout);
    expect(screen.getAllByRole("listitem")).toHaveLength(2);
    expect(screen.getAllByRole("heading", { level: 3 })).toHaveLength(2);
    expect(screen.getByTestId("icon").closest(".uir-avatar")).toHaveAttribute(
      "aria-hidden",
      "true"
    );
    expect(container.querySelectorAll(".uir-feature-list__description")).toHaveLength(1);
    expect(container.querySelectorAll("li.uir-tile")).toHaveLength(layout === "card" ? 2 : 0);
  });

  it("takes columns, tone, a rank and the root props", () => {
    const ref = { current: null as HTMLUListElement | null };
    render(
      <FeatureList ref={ref} items={items} columns={4} tone="info" titleAs="h4" className="mine" />
    );
    const list = screen.getByRole("list");
    expect(ref.current).toBe(list);
    expect(list).toHaveClass("uir-feature-list", "mine");
    expect(list).toHaveAttribute("data-columns", "4");
    expect(list).toHaveAttribute("data-tone", "info");
    expect(screen.getAllByRole("heading", { level: 4 })).toHaveLength(2);
  });
});
