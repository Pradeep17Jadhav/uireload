import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { TrendValue } from "uireload/components/trend-value";

const root = (container: HTMLElement) => container.querySelector(".uir-trend-value");

describe("TrendValue", () => {
  it("says the way it went, and shows it without words", () => {
    const { container, rerender } = render(<TrendValue value={4.2} />);
    expect(screen.getByText("Up 4.2%")).toBeInTheDocument();
    expect(root(container)).toHaveAttribute("data-tone", "success");
    rerender(<TrendValue value={-4.2} />);
    expect(screen.getByText("Down 4.2%")).toBeInTheDocument();
    expect(root(container)).toHaveAttribute("data-tone", "danger");
    rerender(<TrendValue value={0} />);
    expect(root(container)).toHaveAttribute("data-tone", "neutral");
    rerender(<TrendValue value={null} />);
    expect(screen.getByText("No value")).toBeInTheDocument();
  });

  it("is flat when the change is too small to be written", () => {
    const { container } = render(<TrendValue value={0.001} />);
    expect(root(container)).toHaveAttribute("data-direction", "flat");
  });

  it("turns the colours round for costs, and takes one of its own", () => {
    const { container, rerender } = render(<TrendValue value={-2} lowerIsBetter />);
    expect(root(container)).toHaveAttribute("data-tone", "success");
    rerender(<TrendValue value={-2} tone="info" />);
    expect(root(container)).toHaveAttribute("data-tone", "info");
  });

  it("writes money, numbers and words of your own", () => {
    const shown = (container: HTMLElement) =>
      container.querySelector(".uir-trend-value__value")?.textContent;
    const { container, rerender } = render(
      <TrendValue value={-1250.5} format="currency" currency="EUR" sign="symbol" locale="en" />
    );
    expect(shown(container)).toBe("\u2212€1,250.50");
    rerender(<TrendValue value={12} format="currency" currency="EUR" decimals={0} locale="en" />);
    expect(shown(container)).toBe("€12");
    rerender(<TrendValue value={1234} format="number" sign="both" locale="de" />);
    expect(shown(container)).toBe("+1.234");
    rerender(<TrendValue value={3} formatValue={(amount) => `${amount} points`} />);
    expect(shown(container)).toBe("3 points");
  });
});
