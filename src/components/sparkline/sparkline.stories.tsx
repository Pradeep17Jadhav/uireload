import type { Meta, StoryObj } from "@storybook/react";

import { DataTable } from "uireload/components/data-table";
import { Sparkline } from "uireload/components/sparkline";
import { Tile } from "uireload/components/tile";

const orders = [12, 18, 14, 22, 19, 27, 24, 31];
const costs = [40, 38, 41, 35, 33, 34, 28, 26];
const months = [
  { label: "January", value: 1200 },
  { label: "February", value: 1850 },
  { label: "March", value: 1620 },
  { label: "April", value: null },
  { label: "May", value: 2100 },
  { label: "June", value: 2480 },
];

const meta = {
  title: "Charts/Sparkline",
  component: Sparkline,
  // Larger than it is by itself, so that the details can be seen, and with its values under the pointer.
  args: { values: orders, label: "Orders", width: "18rem", height: "6rem", interactive: true },
  argTypes: {
    values: { control: false },
    type: { control: "inline-radio", options: ["line", "area", "bar"] },
    curve: { control: "inline-radio", options: ["smooth", "straight", "step"] },
    dots: { control: "inline-radio", options: ["none", "last", "extremes", "all"] },
    tone: {
      control: "select",
      options: ["primary", "secondary", "success", "warning", "danger", "info", "neutral", "trend"],
    },
  },
} satisfies Meta<typeof Sparkline>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Drawn large here, with `interactive` on. Without `width` and `height` it is as small as a word, to stand beside a number. */
export const Default: Story = {};

/** A line, a filled area and bars. */
export const Types: Story = {
  render: (args) => (
    <div style={{ display: "flex", flexWrap: "wrap", gap: "2rem", alignItems: "center" }}>
      <Sparkline {...args} type="line" />
      <Sparkline {...args} type="area" />
      <Sparkline {...args} type="bar" />
      <Sparkline {...args} type="bar" values={[4, 7, -3, -6, 2, 8, -1, 5]} label="Profit" />
    </div>
  ),
};

/** `tone="trend"` is green when it goes the good way. For costs, `lowerIsBetter` turns that round. */
export const Trend: Story = {
  render: (args) => (
    <div style={{ display: "flex", flexWrap: "wrap", gap: "2rem", alignItems: "center" }}>
      <Sparkline {...args} tone="trend" type="area" showValue />
      <Sparkline {...args} tone="trend" type="area" showValue label="Visits" values={costs} />
      <Sparkline
        {...args}
        tone="trend"
        type="area"
        showValue
        label="Costs"
        values={costs}
        lowerIsBetter
      />
    </div>
  ),
};

/** Smooth, straight and in steps, with dots on the last value, on the lowest and highest, or on all. */
export const CurvesAndDots: Story = {
  render: (args) => (
    <div style={{ display: "flex", flexWrap: "wrap", gap: "2rem", alignItems: "center" }}>
      <Sparkline {...args} curve="smooth" dots="last" />
      <Sparkline {...args} curve="straight" dots="extremes" />
      <Sparkline {...args} curve="step" dots="all" />
    </div>
  ),
};

/** `interactive` shows each value under the pointer and with the arrow keys. A missing one leaves a gap. */
export const Interactive: Story = {
  args: {
    values: months,
    label: "Sales",
    fullWidth: true,
    height: "10rem",
    type: "area",
    baseline: 1500,
    formatValue: (value) => `€${value}`,
  },
  render: (args) => (
    <div style={{ maxInlineSize: "40rem", paddingBlockStart: "2rem" }}>
      <Sparkline {...args} />
    </div>
  ),
};

/** In a card. */
export const InACard: Story = {
  render: (args) => (
    <Tile style={{ maxInlineSize: "24rem" }}>
      <div style={{ padding: "1rem" }}>
        <div>Orders</div>
        <strong style={{ fontSize: "1.5rem" }}>31</strong>
        <Sparkline {...args} fullWidth height="7rem" type="area" dots="last" tone="trend" />
      </div>
    </Tile>
  ),
};

const products = [
  { id: "1", product: "Desk lamp", sold: 31, weeks: orders },
  { id: "2", product: "Office chair", sold: 26, weeks: costs },
  { id: "3", product: "Notebook", sold: 18, weeks: [18, 18, 18, 18] },
];

/** In the cells of a table, at its own small size and without `interactive`. */
export const InATable: Story = {
  render: () => (
    <DataTable
      label="Products"
      rows={products}
      columns={[
        { id: "product", header: "Product" },
        { id: "sold", header: "Sold", align: "end" },
        {
          id: "weeks",
          header: "Last 8 weeks",
          value: (row) => row.weeks.at(-1),
          cell: (row) => <Sparkline values={row.weeks} label="Sold" tone="trend" />,
        },
      ]}
    />
  ),
};

/** Right to left in the dark scheme. Time still runs from left to right. */
export const DarkRtl: Story = {
  args: { type: "area", dots: "last", showValue: true },
  globals: { scheme: "dark", direction: "rtl" },
};

/** The high contrast scheme. */
export const HighContrast: Story = {
  args: { type: "area", dots: "extremes", baseline: 20 },
  globals: { scheme: "high-contrast" },
};
