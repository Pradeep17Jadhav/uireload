import type { Meta, StoryObj } from "@storybook/react";

import { BarChart } from "uireload/components/bar-chart";

const quarters = ["Q1", "Q2", "Q3", "Q4"];
const sales = [
  { label: "Shop", values: [420, 510, 480, 640] },
  { label: "Online", values: [310, 390, 450, 590] },
  { label: "Partners", values: [120, 140, 190, 210] },
];

const meta = {
  title: "Charts/BarChart",
  component: BarChart,
  args: { label: "Sales by quarter", labels: quarters, series: sales },
  argTypes: {
    labels: { control: false },
    series: { control: false },
    orientation: { control: "inline-radio", options: ["vertical", "horizontal"] },
    legend: { control: "inline-radio", options: ["top", "bottom", "none"] },
    gap: { control: { type: "range", min: 0, max: 0.9, step: 0.05 } },
  },
} satisfies Meta<typeof BarChart>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Several series stand side by side. The names above hide and show theirs. */
export const Default: Story = {};

/** `stacked` puts the series on top of each other, so that a bar is their total. */
export const Stacked: Story = { args: { stacked: true } };

/** `tone` and `negativeTone` colour the values above and below 0. */
export const ProfitAndLoss: Story = {
  args: {
    label: "Profit by day",
    labels: Array.from({ length: 14 }, (_, index) => new Date(Date.UTC(2026, 2, 2 + index))),
    timeZone: "UTC",
    series: [
      {
        label: "Profit",
        values: [240, -120, 310, 90, -260, 180, 420, -70, 150, 360, -190, 60, 280, 510],
        tone: "success",
        negativeTone: "danger",
      },
    ],
    formatValue: (value) => (value < 0 ? `-€${-value}` : `€${value}`),
  },
};

/** `orientation="horizontal"` leaves room for long names. */
export const Horizontal: Story = {
  args: {
    label: "Sales by product",
    orientation: "horizontal",
    labels: ["Standing desk", "Office chair", "Desk lamp", "Monitor arm", "Notebook"],
    series: [{ label: "Sold", values: [184, 152, 121, 87, 46] }],
  },
};

/** A small `gap` for a histogram, where the bars are parts of one scale. */
export const Histogram: Story = {
  args: {
    label: "Orders by value",
    labels: ["0–20", "20–40", "40–60", "60–80", "80–100", "100–120", "120–140", "140–160"],
    labelTitle: "Order value in euros",
    valueTitle: "Orders",
    gap: 0.04,
    maxBarSize: 200,
    series: [{ label: "Orders", values: [4, 18, 41, 63, 52, 29, 12, 5] }],
  },
};

/** `type: "line"` draws a series as a line over the bars, here with its own scale on the right. */
export const WithALine: Story = {
  args: {
    label: "Profit and orders",
    labels: ["Jan", "Feb", "Mar", "Apr", "May", "Jun"],
    series: [
      { label: "Profit", values: [820, 1100, 640, 1320, 1480, 1210] },
      { label: "Orders", values: [31, 42, 28, 49, 55, 47], type: "line", axis: "right" },
    ],
    valueTitle: "Profit",
    rightAxis: { title: "Orders", min: 0 },
  },
};

/** `renderDetail` adds to the tooltip, and `references` draw a line at a value. */
export const DetailAndTarget: Story = {
  args: {
    series: [{ label: "Sales", values: [420, 510, 480, 640] }],
    references: [{ value: 500, label: "Target" }],
    renderDetail: (index) => `${[38, 44, 41, 57][index]} orders`,
  },
};

/** Without values. */
export const Empty: Story = { args: { series: [] } };

/** `dataTable` adds the numbers as a table. With `"hidden"` only screen readers and search engines get it. */
export const NumbersAsTable: Story = { args: { dataTable: "visible" } };

/** Right to left in the dark scheme. */
export const DarkRtl: Story = {
  args: { stacked: true },
  globals: { scheme: "dark", direction: "rtl" },
};

/** The high contrast scheme. */
export const HighContrast: Story = {
  globals: { scheme: "high-contrast" },
};
