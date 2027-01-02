import type { Meta, StoryObj } from "@storybook/react";

import { LineChart } from "uireload/components/line-chart";

const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug"];
const euros = (value: number, place: "axis" | "value") =>
  place === "axis" ? `€${value / 1000}k` : `€${value.toLocaleString("en")}`;

const revenue = [
  { label: "This year", values: [12400, 14100, 13200, 16800, 17500, 19900, 18700, 22300] },
  {
    label: "Last year",
    values: [11800, 12100, 12900, 13500, 14900, 15100, 16400, 16900],
    dashed: true,
  },
];

/** A balance per day that goes up and down, and is the same each time. */
const days = Array.from({ length: 180 }, (_, index) => new Date(Date.UTC(2026, 0, 1 + index)));
const balance = days.map((_, index) =>
  Math.round(10000 + index * 42 + Math.sin(index / 9) * 1300 + Math.cos(index / 3.7) * 420)
);

const meta = {
  title: "Charts/LineChart",
  component: LineChart,
  args: { label: "Revenue by month", labels: months, series: revenue, formatValue: euros },
  argTypes: {
    labels: { control: false },
    series: { control: false },
    type: { control: "inline-radio", options: ["line", "area"] },
    curve: { control: "inline-radio", options: ["smooth", "straight", "step"] },
    dots: { control: "inline-radio", options: ["none", "last", "all"] },
    legend: { control: "inline-radio", options: ["top", "bottom", "none"] },
  },
} satisfies Meta<typeof LineChart>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Point at it, or focus it and use the arrow keys. The names above it hide and show their line. */
export const Default: Story = {};

/** `type="area"` fills the space under a line, and dates are placed by the time between them. */
export const AreaOverTime: Story = {
  args: {
    label: "Account balance",
    type: "area",
    labels: days,
    series: [{ label: "Balance", values: balance }],
    timeZone: "UTC",
    height: 320,
  },
};

/** `stacked` puts the areas on top of each other, so that the top one is the total. */
export const Stacked: Story = {
  args: {
    label: "Visits by source",
    type: "area",
    stacked: true,
    series: [
      { label: "Search", values: [320, 340, 390, 410, 460, 480, 510, 560] },
      { label: "Direct", values: [210, 200, 230, 260, 250, 280, 300, 310] },
      { label: "Social", values: [90, 130, 120, 170, 210, 190, 240, 260] },
    ],
    formatValue: (value) => value.toLocaleString("en"),
  },
};

/** `references` are dashed lines at a value, such as a target. `null` leaves a gap in a line. */
export const TargetAndGap: Story = {
  args: {
    series: [{ label: "Revenue", values: [12400, 14100, 13200, null, 17500, 19900, 18700, 22300] }],
    references: [{ value: 18000, label: "Target", tone: "success" }],
    dots: "all",
  },
};

/** Smooth, straight and in steps. */
export const Curves: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "2rem" }}>
      <LineChart {...args} height={180} curve="smooth" />
      <LineChart {...args} height={180} curve="straight" />
      <LineChart {...args} height={180} curve="step" />
    </div>
  ),
};

/** `axis: "right"` gives a line a scale of its own. Two charts under each other are easier to read. */
export const TwoAxes: Story = {
  args: {
    label: "Revenue and orders",
    valueTitle: "Revenue",
    rightAxis: { title: "Orders", min: 0 },
    min: 0,
    series: [
      { label: "Revenue", values: [12400, 14100, 13200, 16800, 17500, 19900, 18700, 22300] },
      { label: "Orders", values: [82, 91, 88, 104, 120, 118, 131, 142], axis: "right" },
    ],
  },
};

const many = Array.from({ length: 20000 }, (_, index) => index);
const signal = [
  {
    label: "Signal",
    values: many.map((index) => Math.sin(index / 900) * 40 + Math.sin(index / 7) * 6),
  },
];

/** 20,000 values. Only as many points are drawn as can be seen, and no peak is lost. */
export const ManyValues: Story = {
  args: {
    label: "Signal",
    labels: many,
    series: signal,
    curve: "straight",
    formatValue: (value) => value.toFixed(0),
  },
};

/** Without values. */
export const Empty: Story = {
  args: { series: [], empty: "No sales in this period" },
};

/** `dataTable` adds the numbers as a table. With `"hidden"` only screen readers and search engines get it. */
export const NumbersAsTable: Story = { args: { dataTable: "visible" } };

/** Right to left in the dark scheme. Time still runs from left to right. */
export const DarkRtl: Story = {
  args: { type: "area" },
  globals: { scheme: "dark", direction: "rtl" },
};

/** The high contrast scheme. Lines differ in their dashes too. */
export const HighContrast: Story = {
  globals: { scheme: "high-contrast" },
};
