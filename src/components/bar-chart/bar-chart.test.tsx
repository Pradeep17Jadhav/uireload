import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { BarChart } from "uireload/components/bar-chart";

const labels = ["Q1", "Q2"];
const part = (bar: Element | undefined, name: string) =>
  Number.parseFloat(bar?.getAttribute(name) ?? "");
const bars = (root: HTMLElement) => [...root.querySelectorAll(".uir-chart__bar")];

describe("BarChart", () => {
  it("starts at 0, whatever the lowest value is", () => {
    const { container } = render(
      <BarChart label="Sales" labels={labels} series={[{ label: "One", values: [50, 100] }]} />
    );
    const [first, second] = bars(container);
    expect(part(first, "height")).toBeCloseTo(50);
    expect(part(second, "height")).toBeCloseTo(100);
  });

  it("hangs a loss under 0 and gives it its own colour", () => {
    const { container } = render(
      <BarChart
        label="Profit"
        labels={labels}
        series={[{ label: "Profit", values: [100, -100], tone: "success", negativeTone: "danger" }]}
      />
    );
    const [gain, loss] = bars(container);
    expect(gain).toHaveAttribute("data-end", "top");
    expect(loss).toHaveAttribute("data-end", "bottom");
    expect(gain?.closest("[data-tone]")).toHaveAttribute("data-tone", "success");
    expect(loss?.closest("[data-tone]")).toHaveAttribute("data-tone", "danger");
    expect(part(loss, "y")).toBeCloseTo(50);
  });

  it("puts stacked series on top of each other", () => {
    const { container } = render(
      <BarChart
        stacked
        label="Sales"
        labels={["Q1"]}
        series={[
          { label: "One", values: [30] },
          { label: "Two", values: [70] },
        ]}
      />
    );
    const [low, high] = bars(container);
    expect(part(low, "x")).toBe(part(high, "x"));
    // A thin space is left between the two.
    const space = part(low, "y") - part(high, "y") - part(high, "height");
    expect(space).toBeGreaterThan(0);
    expect(space).toBeLessThan(1);
    expect(part(high, "y")).toBeCloseTo(0);
  });

  it("goes up and down through lying bars", () => {
    render(
      <BarChart
        orientation="horizontal"
        label="Sales"
        labels={labels}
        series={[{ label: "One", values: [5, 9] }]}
      />
    );
    const plot = screen.getByRole("group");
    const spoken = plot.parentElement?.querySelector("[aria-live]");
    fireEvent.keyDown(plot, { key: "ArrowDown" });
    expect(spoken).toHaveTextContent("Q1: One 5");
    fireEvent.keyDown(plot, { key: "ArrowDown" });
    expect(spoken).toHaveTextContent("Q2: One 9");
  });

  it("adds the detail of a label to what is read out", () => {
    render(
      <BarChart
        label="Sales"
        labels={labels}
        series={[{ label: "One", values: [5, 9] }]}
        renderDetail={(index) => `${index + 1} orders`}
      />
    );
    const plot = screen.getByRole("group");
    fireEvent.keyDown(plot, { key: "End" });
    expect(plot.parentElement?.querySelector("[aria-live]")).toHaveTextContent(
      "Q2: One 9 2 orders"
    );
  });
});
