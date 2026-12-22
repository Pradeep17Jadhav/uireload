import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { BreakdownBar } from "uireload/components/breakdown-bar";

const items = [
  { label: "Rent", value: 600 },
  { label: "Food", value: 300, tone: "danger" as const },
  { label: "Fun", value: 0 },
  { label: "Travel", value: 100, color: "teal" },
];
const grows = (root: Element, part: string) =>
  [...root.querySelectorAll<HTMLElement>(`.uir-breakdown-bar__${part}`)].map((node) =>
    Number(node.style.flexGrow)
  );

describe("BreakdownBar", () => {
  it("gives each part its share, and names it", () => {
    const { container } = render(<BreakdownBar label="Spending" items={items} summary="$1,000" />);
    expect(screen.getByRole("group", { name: "Spending" })).toHaveTextContent("$1,000");
    expect(grows(container, "segment")).toEqual([0.6, 0.3, 0.1]);
    expect(screen.getAllByRole("listitem").map((node) => node.textContent)).toEqual([
      "Rent 60%",
      "Food 30%",
      "Fun 0%",
      "Travel 10%",
    ]);
    expect(container.querySelector(".uir-breakdown-bar__bar")).toHaveAttribute("aria-hidden");
  });

  it("leaves room for what is not used, but never less than the parts", () => {
    const { container, rerender } = render(
      <BreakdownBar
        label="Storage"
        items={items}
        total={2000}
        formatValue={(value) => `${value} MB`}
      />
    );
    expect(grows(container, "rest")).toEqual([0.5]);
    expect(screen.getByText("600 MB")).toBeInTheDocument();
    rerender(<BreakdownBar label="Storage" items={items} total={10} />);
    expect(grows(container, "rest")).toEqual([]);
    expect(grows(container, "segment")[0]).toBe(0.6);
  });

  it("is an image in words without its legend", () => {
    render(
      <BreakdownBar label="Spending" showLabel={false} legend="none" items={items.slice(0, 2)} />
    );
    expect(screen.getByRole("group", { name: "Spending" })).toBeInTheDocument();
    expect(screen.getByRole("img", { name: "Rent 67%, Food 33%" })).toBeInTheDocument();
  });

  it("holds up with nothing in it, or with nonsense", () => {
    const { container, rerender } = render(<BreakdownBar label="Spending" items={[]} />);
    expect(screen.getByRole("img", { name: "Nothing yet" })).toBeInTheDocument();
    rerender(<BreakdownBar label="Spending" items={[{ label: "Odd", value: Number.NaN }]} />);
    expect(container).toHaveTextContent("Odd 0%");
  });
});
