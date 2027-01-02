/** `dataTable`: the numbers of a chart in the HTML, the same way in every chart. */

import { render, screen, within } from "@testing-library/react";
import axe from "axe-core";
import type { ReactElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import {
  BarChart,
  GaugeChart,
  HeatmapChart,
  LineChart,
  PieChart,
  RadarChart,
  ScatterChart,
} from "../src";

type Show = { dataTable?: "hidden" | "visible" | false };

const labels = ["Jan", "Feb"];
const series = [
  { label: "Sales", values: [1200, null] },
  { label: "Costs", values: [300, 450] },
];
const euro = (value: number): string => `€${value}`;

/** Each chart, and the rows its table has, the heading first. */
const CHARTS: Record<string, [(p: Show) => ReactElement, string[][]]> = {
  LineChart: [
    (p) => (
      <LineChart
        label="Money"
        labelTitle="Month"
        labels={labels}
        series={series}
        formatValue={euro}
        {...p}
      />
    ),
    [
      ["Month", "Sales", "Costs"],
      ["Jan", "€1200", "€300"],
      ["Feb", "No value", "€450"],
    ],
  ],
  BarChart: [
    (p) => (
      <BarChart label="Money" labels={labels} series={series} orientation="horizontal" {...p} />
    ),
    [
      ["", "Sales", "Costs"],
      ["Jan", "1,200", "300"],
      ["Feb", "No value", "450"],
    ],
  ],
  PieChart: [
    (p) => (
      <PieChart
        label="Money"
        items={[
          { label: "Rent", value: 1500 },
          { label: "Food", value: 500 },
        ]}
        {...p}
      />
    ),
    [
      ["", "Value", "Share"],
      ["Rent", "1,500", "75%"],
      ["Food", "500", "25%"],
    ],
  ],
  ScatterChart: [
    (p) => (
      <ScatterChart
        label="Money"
        xTitle="Hours"
        yTitle="Profit"
        series={[
          {
            label: "Trades",
            points: [
              { x: 2, y: 30, label: "First" },
              { x: 1, y: 10 },
            ],
          },
        ]}
        {...p}
      />
    ),
    [
      ["", "Hours", "Profit"],
      ["First", "2", "30"],
      ["", "1", "10"],
    ],
  ],
  HeatmapChart: [
    (p) => (
      <HeatmapChart
        label="Money"
        rows={["Mon", "Tue"]}
        columns={["9", "10"]}
        rowTitle="Day"
        values={[
          [1, 2],
          [3, null],
        ]}
        {...p}
      />
    ),
    [
      ["Day", "9", "10"],
      ["Mon", "1", "2"],
      ["Tue", "3", "No value"],
    ],
  ],
  RadarChart: [
    (p) => <RadarChart label="Money" labels={labels} series={series} {...p} />,
    [
      ["", "Sales", "Costs"],
      ["Jan", "1,200", "300"],
      ["Feb", "No value", "450"],
    ],
  ],
  GaugeChart: [
    (p) => (
      <GaugeChart
        label="Money"
        value={72}
        target={80}
        targetLabel="Goal"
        zones={[
          { upTo: 40, tone: "danger", label: "Weak" },
          { upTo: 100, tone: "success", label: "Strong" },
        ]}
        {...p}
      />
    ),
    [
      ["Value", "72"],
      ["Goal", "80"],
      ["Weak", "0 – 40"],
      ["Strong", "40 – 100"],
    ],
  ],
};

const cellsOf = (table: HTMLElement): string[][] =>
  within(table)
    .getAllByRole("row")
    .map((row) => [...row.children].map((cell) => cell.textContent ?? ""));

describe.each(Object.entries(CHARTS))("the table of %s", (_, [chart, rows]) => {
  it("is not there unless it is asked for", () => {
    const { rerender } = render(chart({}));
    expect(screen.queryByRole("table")).toBeNull();
    rerender(chart({ dataTable: false }));
    expect(screen.queryByRole("table")).toBeNull();
  });

  it("has the numbers as the chart writes them, under its name", () => {
    render(chart({ dataTable: "hidden" }));
    const table = screen.getByRole("table", { name: "Money" });
    expect(cellsOf(table)).toEqual(rows);
    expect(table.parentElement).toHaveClass("uir-visually-hidden");
    // The heading of each row that has words.
    expect(within(table).getAllByRole("rowheader")).toHaveLength(
      table.querySelectorAll("tbody tr").length - rows.slice(1).filter(([name]) => !name).length
    );
  });

  it("is in the HTML from the server", () => {
    const html = renderToStaticMarkup(chart({ dataTable: "visible" }));
    expect(html).toMatch(/<table><caption[^>]*>Money<\/caption>/);
    expect(html).toContain("uir-chart__table");
  });

  it("has nothing that axe finds", async () => {
    const { container } = render(chart({ dataTable: "visible" }));
    const { violations } = await axe.run(container, {
      rules: { region: { enabled: false }, "color-contrast": { enabled: false } },
    });
    expect(violations.map(({ id }) => id)).toEqual([]);
  });
});

it("shows no table while a chart has nothing to draw", () => {
  render(<LineChart label="Money" labels={[]} series={[]} dataTable="visible" />);
  expect(screen.queryByRole("table")).toBeNull();
});

it("keeps the numbers of a series that is hidden in the drawing", () => {
  render(
    <LineChart
      label="Money"
      labels={labels}
      series={series}
      defaultHiddenSeries={["Costs"]}
      dataTable="visible"
    />
  );
  expect(screen.getByRole("columnheader", { name: "Costs" })).toBeInTheDocument();
});

it("measures the table itself, which can grow in a box that does not", () => {
  const observed: Element[] = [];
  vi.stubGlobal(
    "ResizeObserver",
    class {
      observe = (node: Element): void => void observed.push(node);
      unobserve = (): void => undefined;
      disconnect = (): void => undefined;
    }
  );
  const [chart] = Object.values(CHARTS)[0]!;
  const { container } = render(chart({ dataTable: "visible" }));
  expect(observed).toContain(container.querySelector(".uir-chart__table > table"));
  vi.unstubAllGlobals();
});
