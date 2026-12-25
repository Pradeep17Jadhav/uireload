import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { ScatterChart } from "uireload/components/scatter-chart";

const titles = { label: "Trades", xTitle: "Hours", yTitle: "Profit" };
const points = [
  { x: 9, y: -40, label: "Late" },
  { x: 2, y: 50, label: "Early" },
];

describe("ScatterChart", () => {
  it("goes through the points from left to right", () => {
    render(<ScatterChart {...titles} series={[{ label: "Trades", points }]} />);
    const plot = screen.getByRole("group");
    const spoken = plot.parentElement?.querySelector("[aria-live]");
    fireEvent.keyDown(plot, { key: "ArrowRight" });
    expect(spoken).toHaveTextContent("Early: Hours 2, Profit 50");
    fireEvent.keyDown(plot, { key: "ArrowRight" });
    expect(spoken).toHaveTextContent("Late: Hours 9, Profit -40");
  });

  it("colours the points below 0", () => {
    const { container } = render(
      <ScatterChart
        {...titles}
        series={[{ label: "Trades", points, tone: "success", negativeTone: "danger" }]}
      />
    );
    expect(container.querySelectorAll('[data-tone="danger"] .uir-chart__dot')).toHaveLength(1);
    expect(container.querySelectorAll('[data-tone="success"] .uir-chart__dot')).toHaveLength(1);
  });

  it("draws many points as one shape", () => {
    const many = Array.from({ length: 3000 }, (_, index) => ({ x: index, y: index % 40 }));
    const { container } = render(
      <ScatterChart {...titles} series={[{ label: "Trades", points: many }]} />
    );
    expect(container.querySelectorAll(".uir-chart__dot")).toHaveLength(0);
    const path = container.querySelector(".uir-scatter-chart__dots")?.getAttribute("d");
    expect(path?.match(/M/g)).toHaveLength(3000);
  });

  it("leaves out points without a place", () => {
    const { container } = render(
      <ScatterChart
        {...titles}
        series={[{ label: "Trades", points: [...points, { x: Number.NaN, y: 1 }] }]}
      />
    );
    expect(container.querySelectorAll(".uir-chart__dot")).toHaveLength(2);
    expect(container.innerHTML).not.toContain("NaN");
  });
});
