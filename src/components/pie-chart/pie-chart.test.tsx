import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { PieChart } from "uireload/components/pie-chart";

const items = [
  { label: "Rent", value: 60 },
  { label: "Food", value: 40 },
  { label: "Gifts", value: 0 },
];
const slices = (root: HTMLElement) => root.querySelectorAll(".uir-chart__slice");

describe("PieChart", () => {
  it("is named after its label, with each share", () => {
    const { container } = render(<PieChart label="Spending" items={items} />);
    expect(screen.getByRole("group")).toHaveAccessibleName("Spending: Rent 60%, Food 40%");
    expect(slices(container)).toHaveLength(2);
  });

  it("goes from slice to slice and dims the others", () => {
    const { container } = render(
      <PieChart label="Spending" items={items} formatValue={(value) => `€${value}`} />
    );
    const plot = screen.getByRole("group");
    fireEvent.keyDown(plot, { key: "ArrowRight" });
    expect(plot.querySelector("[aria-live]")).toHaveTextContent("Rent €60");
    fireEvent.keyDown(plot, { key: "ArrowRight" });
    expect(plot.querySelector("[aria-live]")).toHaveTextContent("Food €40");
    expect(slices(container)[0]).toHaveAttribute("data-dimmed");
    expect(slices(container)[1]).not.toHaveAttribute("data-dimmed");
  });

  it("draws one part as a whole ring", () => {
    const { container } = render(
      <PieChart label="Spending" items={[{ label: "Rent", value: 5 }]} />
    );
    expect(slices(container)).toHaveLength(1);
    expect(slices(container)[0]).toHaveAttribute("data-whole");
  });

  it("passes over amounts that cannot be drawn", () => {
    const { container } = render(
      <PieChart
        label="Spending"
        items={[...items, { label: "Refund", value: -5 }, { label: "Lost", value: Number.NaN }]}
      />
    );
    expect(slices(container)).toHaveLength(2);
    expect(container.innerHTML).not.toContain("NaN");
  });

  it("says when there is nothing to divide", () => {
    render(<PieChart label="Spending" items={[]} />);
    expect(screen.getByRole("group", { name: "Spending" })).toHaveTextContent("No values");
  });
});
