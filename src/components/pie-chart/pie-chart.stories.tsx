import type { Meta, StoryObj } from "@storybook/react";

import { PieChart } from "uireload/components/pie-chart";

const spending = [
  { label: "Rent", value: 1200 },
  { label: "Food", value: 450 },
  { label: "Travel", value: 210 },
  { label: "Other", value: 140 },
];

const meta = {
  title: "Charts/PieChart",
  component: PieChart,
  args: { label: "Spending", items: spending, center: "€2,000" },
  argTypes: {
    items: { control: false },
    type: { control: "inline-radio", options: ["donut", "pie"] },
    legend: { control: "inline-radio", options: ["side", "bottom", "none"] },
  },
} satisfies Meta<typeof PieChart>;

export default meta;
type Story = StoryObj<typeof meta>;

/** A ring, with the total in its middle. Point at a slice, or use the arrow keys. */
export const Default: Story = {};

/** `type="pie"` is a full circle. */
export const Pie: Story = { args: { type: "pie" } };

/** `formatValue` writes the amounts, and `legend="bottom"` puts the names under the ring. */
export const Amounts: Story = {
  args: {
    legend: "bottom",
    formatValue: (value, share) => `€${value} (${Math.round(share * 100)}%)`,
  },
};

/** `tone` for parts with a meaning of their own. */
export const Tones: Story = {
  args: {
    label: "Trades",
    center: "62%",
    items: [
      { label: "Won", value: 62, tone: "success" },
      { label: "Lost", value: 31, tone: "danger" },
      { label: "Even", value: 7, tone: "neutral" },
    ],
  },
};

/** Without amounts. */
export const Empty: Story = { args: { items: [] } };

/** `dataTable` adds the numbers as a table. With `"hidden"` only screen readers and search engines get it. */
export const NumbersAsTable: Story = { args: { dataTable: "visible" } };

/** Right to left in the dark scheme. */
export const DarkRtl: Story = {
  globals: { scheme: "dark", direction: "rtl" },
};

/** The high contrast scheme. */
export const HighContrast: Story = {
  globals: { scheme: "high-contrast" },
};
