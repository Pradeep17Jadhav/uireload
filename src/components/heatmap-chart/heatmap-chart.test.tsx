import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { HeatmapChart } from "uireload/components/heatmap-chart";

const grid = {
  label: "Visits",
  rows: ["Mon", "Tue"],
  columns: ["9:00", "10:00", "11:00"],
  values: [
    [0, 4, 8],
    [-6, null, 2],
  ],
};
const cells = (root: HTMLElement) => root.querySelectorAll(".uir-heatmap-chart__cell");

describe("HeatmapChart", () => {
  it("goes through the squares in two directions, and stays inside", () => {
    render(<HeatmapChart {...grid} />);
    const plot = screen.getByRole("group");
    const spoken = plot.parentElement?.querySelector("[aria-live]");
    const press = (key: string) => fireEvent.keyDown(plot, { key });
    press("ArrowDown");
    expect(spoken).toHaveTextContent("Mon, 9:00: 0");
    press("ArrowRight");
    press("ArrowDown");
    expect(spoken).toHaveTextContent("Tue, 10:00: No value");
    press("ArrowDown");
    press("ArrowRight");
    press("ArrowRight");
    expect(spoken).toHaveTextContent("Tue, 11:00: 2");
    press("Home");
    expect(spoken).toHaveTextContent("Mon, 9:00");
    press("Escape");
    expect(spoken).toBeEmptyDOMElement();
  });

  it("gives a value below 0 its own colour only when it diverges", () => {
    const { container, rerender } = render(<HeatmapChart {...grid} />);
    expect(cells(container)[3]).toHaveAttribute("data-level", "0");
    rerender(<HeatmapChart {...grid} scale="diverging" />);
    expect(cells(container)[3]).toHaveAttribute("data-tone", "danger");
    expect((cells(container)[3] as HTMLElement).style.getPropertyValue("--_strength")).toBe("0.75");
  });

  it("tells an empty place from a 0", () => {
    const { container } = render(<HeatmapChart {...grid} />);
    expect(cells(container)[0]).toHaveAttribute("data-level", "0");
    expect(cells(container)[4]).not.toHaveAttribute("data-level");
    expect(cells(container)[4]).not.toHaveAttribute("data-tone");
  });
});

describe("HeatmapChart: speed", () => {
  it("writes the numbers of the cells once, not again for each cell the pointer goes over", () => {
    const formatValue = vi.fn((value: number) => `${value}!`);
    const values = [Array.from({ length: 50 }, (_, index) => index)];
    const rows = ["a"];
    const columns = values[0]?.map(String) ?? [];
    render(
      <HeatmapChart
        label="Hours"
        rows={rows}
        columns={columns}
        values={values}
        formatValue={formatValue}
        showValues
      />
    );
    const plot = document.querySelector("[aria-roledescription]") as HTMLElement;
    formatValue.mockClear();
    fireEvent.keyDown(plot, { key: "ArrowRight" });
    expect(document.querySelectorAll("rect[data-active]")).toHaveLength(1);
    expect(formatValue.mock.calls.length).toBeLessThan(10);
  });
});
