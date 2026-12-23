import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { Sparkline } from "uireload/components/sparkline";

const dots = (root: HTMLElement) => root.querySelectorAll(".uir-sparkline__dot");
const root = (container: HTMLElement) => container.querySelector(".uir-sparkline");

describe("Sparkline", () => {
  it("is a picture with a summary of its values", () => {
    const { rerender } = render(<Sparkline label="Orders" values={[3, 9, 1, 5]} />);
    expect(
      screen.getByRole("img", { name: "Orders: from 3 to 5, lowest 1, highest 9" })
    ).toBeInTheDocument();
    rerender(<Sparkline label="Orders" values={[]} />);
    expect(screen.getByRole("img", { name: "Orders: No values" })).toBeInTheDocument();
  });

  it("leaves a gap where a value is missing", () => {
    const { container } = render(<Sparkline values={[1, 2, null, Number.NaN, 3, 4]} />);
    expect(container.querySelectorAll(".uir-sparkline__line")).toHaveLength(2);
  });

  it("is coloured by the way it goes", () => {
    const { container, rerender } = render(<Sparkline tone="trend" values={[1, 2]} />);
    expect(root(container)).toHaveAttribute("data-tone", "success");
    rerender(<Sparkline tone="trend" values={[1, 2]} lowerIsBetter />);
    expect(root(container)).toHaveAttribute("data-tone", "danger");
    rerender(<Sparkline tone="trend" values={[2, 5, 2]} />);
    expect(root(container)).toHaveAttribute("data-tone", "neutral");
  });

  it("draws bars from zero, and flat values without dividing by it", () => {
    const { container, rerender } = render(<Sparkline type="bar" values={[2, -2, 0]} />);
    const bars = [...container.querySelectorAll("rect")];
    expect(bars.map((bar) => Number(bar.getAttribute("height")))).toEqual([50, 50, 3]);
    rerender(<Sparkline values={[4, 4, 4]} />);
    expect(container.querySelector("path")?.getAttribute("d")).not.toContain("NaN");
    rerender(<Sparkline values={[4]} dots="last" />);
    expect(dots(container)).toHaveLength(1);
  });

  it("puts dots where asked, and writes the last value", () => {
    const { container, rerender } = render(<Sparkline values={[1, 5, 3]} dots="extremes" />);
    expect(dots(container)).toHaveLength(2);
    rerender(
      <Sparkline values={[1, 5, 3]} dots="all" showValue formatValue={(value) => `€${value}`} />
    );
    expect(dots(container)).toHaveLength(3);
    expect(screen.getByText("€3")).toBeInTheDocument();
  });

  it("goes through its values with the arrow keys", () => {
    render(
      <Sparkline
        label="Sales"
        interactive
        values={[{ label: "May", value: 4 }, null, { label: "July", value: 6 }]}
      />
    );
    const group = screen.getByRole("group", { name: /^Sales/ });
    const live = () => group.querySelector("[aria-live]")?.textContent;
    expect(group).toHaveAttribute("tabindex", "0");
    fireEvent.keyDown(group, { key: "ArrowLeft" });
    expect(live()).toBe("July: 6");
    fireEvent.keyDown(group, { key: "ArrowLeft" });
    expect(live()).toBe("May: 4");
    fireEvent.keyDown(group, { key: "End" });
    expect(live()).toBe("July: 6");
    fireEvent.keyDown(group, { key: "Escape" });
    expect(live()).toBe("");
  });
});
