import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { LineChart } from "uireload/components/line-chart";

const labels = ["Jan", "Feb", "Mar"];
const two = [
  { label: "This year", values: [10, 30, 20] },
  { label: "Last year", values: [5, 15, 25] },
];
const lines = (root: HTMLElement) => root.querySelectorAll(".uir-chart__line");
const spoken = () => screen.getByRole("group").parentElement?.querySelector("[aria-live]");

describe("LineChart", () => {
  it("is named after its label, with a summary of its values", () => {
    render(<LineChart label="Sales" labels={labels} series={two.slice(0, 1)} />);
    expect(screen.getByRole("group")).toHaveAccessibleName(
      "Sales: This year from 10 to 20, lowest 10, highest 30"
    );
  });

  it("goes through the values with the arrow keys and reads them out", () => {
    render(<LineChart label="Sales" labels={labels} series={two} />);
    const plot = screen.getByRole("group");
    fireEvent.keyDown(plot, { key: "ArrowLeft" });
    expect(spoken()).toHaveTextContent("Mar: This year 20, Last year 25");
    fireEvent.keyDown(plot, { key: "Home" });
    expect(spoken()).toHaveTextContent("Jan: This year 10, Last year 5");
    fireEvent.keyDown(plot, { key: "ArrowRight" });
    expect(spoken()).toHaveTextContent("Feb");
    fireEvent.keyDown(plot, { key: "Escape" });
    expect(spoken()).toBeEmptyDOMElement();
  });

  it("hides and shows a series from the legend, and the others keep their colour", () => {
    const changed = vi.fn();
    const { container } = render(
      <LineChart label="Sales" labels={labels} series={two} onHiddenSeriesChange={changed} />
    );
    const first = screen.getByRole("button", { name: "This year" });
    expect(first).toHaveAttribute("aria-pressed", "true");
    fireEvent.click(first);
    expect(changed).toHaveBeenCalledWith(["This year"]);
    expect(first).toHaveAttribute("aria-pressed", "false");
    expect(lines(container)).toHaveLength(1);
    expect(lines(container)[0]?.closest("[data-slot]")).toHaveAttribute("data-slot", "2");
    fireEvent.click(first);
    expect(changed).toHaveBeenLastCalledWith([]);
  });

  it("leaves a gap for a missing value, and a dot for one alone", () => {
    const { container } = render(
      <LineChart
        label="Sales"
        labels={["A", "B", "C", "D", "E"]}
        series={[{ label: "One", values: [1, 2, null, 4, Number.NaN] }]}
      />
    );
    expect(container.querySelectorAll(".uir-chart__dot")).toHaveLength(1);
    expect(container.innerHTML).not.toContain("NaN");
  });

  it("places dates by the time between them, in the time zone given", () => {
    const { container } = render(
      <LineChart
        label="Balance"
        timeZone="Asia/Kolkata"
        locale="en"
        curve="straight"
        labels={[
          new Date("2026-03-01T20:00:00Z"),
          new Date("2026-03-02T20:00:00Z"),
          new Date("2026-03-05T20:00:00Z"),
        ]}
        series={[{ label: "Balance", values: [1, 2, 3] }]}
        dots="all"
      />
    );
    const places = [...container.querySelectorAll(".uir-chart__dot")].map((dot) =>
      Number.parseFloat(dot.getAttribute("cx") ?? "")
    );
    expect(places).toEqual([0, 25, 100]);
    fireEvent.keyDown(screen.getByRole("group"), { key: "Home" });
    expect(spoken()).toHaveTextContent("Mar 2");
  });

  it("keeps the peak of a long line and draws few points", () => {
    const count = 50_000;
    const values = Array.from({ length: count }, (_, index) =>
      index === 31_234 ? 1000 : index % 7
    );
    const { container } = render(
      <LineChart
        label="Signal"
        labels={values.map((_, index) => index)}
        series={[{ label: "One", values }]}
        curve="straight"
        max={1000}
        min={0}
      />
    );
    const path = lines(container)[0]?.getAttribute("d") ?? "";
    expect(path.length).toBeLessThan(120_000);
    expect(path).toMatch(/[ ,]0(\.0+)?(?=[A-Z]|$)/);
  });

  it("writes the values of the right axis its own way", () => {
    render(
      <LineChart
        label="Sales"
        labels={labels}
        series={[two[0]!, { ...two[1]!, axis: "right" }]}
        formatValue={(value) => `€${value}`}
        rightAxis={{ formatValue: (value) => `${value} pcs` }}
      />
    );
    fireEvent.keyDown(screen.getByRole("group"), { key: "Home" });
    expect(spoken()).toHaveTextContent("Jan: This year €10, Last year 5 pcs");
  });

  it("says when there is nothing to draw", () => {
    render(<LineChart label="Sales" labels={[]} series={[]} />);
    expect(screen.getByRole("group", { name: "Sales: No values" })).toHaveTextContent("No values");
    expect(screen.getByRole("group")).not.toHaveAttribute("tabindex");
  });
});
