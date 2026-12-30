import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { GaugeChart } from "uireload/components/gauge-chart";

const zones = [
  { upTo: 40, tone: "danger", label: "Weak" },
  { upTo: 100, tone: "success", label: "Strong" },
] as const;
const needle = (root: HTMLElement) =>
  root.querySelector<SVGElement>(".uir-gauge-chart__needle")?.style.transform;

describe("GaugeChart", () => {
  it("is a meter that says the value, its zone and the target", () => {
    render(<GaugeChart label="Score" value={72} zones={zones} target={80} targetLabel="Goal" />);
    const meter = screen.getByRole("meter", { name: "Score" });
    expect(meter).toHaveAttribute("aria-valuenow", "72");
    expect(meter).toHaveAttribute("aria-valuetext", "72, Strong, Goal: 80");
  });

  it("points at the value, and stays at the end outside the scale", () => {
    const { container, rerender } = render(<GaugeChart label="Score" value={50} />);
    expect(needle(container)).toBe("rotate(0.00deg)");
    rerender(<GaugeChart label="Score" value={500} />);
    expect(needle(container)).toBe("rotate(120.00deg)");
    expect(screen.getByRole("meter")).toHaveAttribute("aria-valuenow", "100");
    expect(screen.getByRole("meter")).toHaveAttribute("aria-valuetext", "500");
    rerender(<GaugeChart label="Score" value={Number.NaN} />);
    expect(needle(container)).toBe("rotate(-120.00deg)");
  });

  it("marks the zone that the value is in", () => {
    const { container } = render(<GaugeChart label="Score" value={12} zones={zones} />);
    const [weak, strong] = container.querySelectorAll(".uir-gauge-chart__zone");
    expect(weak).toHaveAttribute("data-active");
    expect(strong).not.toHaveAttribute("data-active");
  });
});

describe("GaugeChart: a scale of no length", () => {
  it("draws no NaN when min and max are the same number", () => {
    const { container } = render(
      <GaugeChart label="Load" value={100} min={100} max={100} target={100} />
    );
    expect(container.innerHTML).not.toContain("NaN");
  });
});
