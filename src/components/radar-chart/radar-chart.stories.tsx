import type { Meta, StoryObj } from "@storybook/react";

import { RadarChart } from "uireload/components/radar-chart";

const meta = {
  title: "Charts/RadarChart",
  component: RadarChart,
  args: {
    label: "Review",
    labels: ["Quality", "Speed", "Price", "Service", "Range", "Delivery"],
    max: 100,
    height: 320,
    series: [
      { label: "This year", values: [82, 64, 71, 90, 55, 76] },
      { label: "Last year", values: [70, 68, 50, 72, 58, 60] },
    ],
  },
  argTypes: {
    labels: { control: false },
    series: { control: false },
    shape: { control: "inline-radio", options: ["polygon", "circle"] },
    legend: { control: "inline-radio", options: ["top", "bottom", "none"] },
  },
} satisfies Meta<typeof RadarChart>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Each label shows its values under the pointer, and with the arrow keys. */
export const Default: Story = {};

/** `shape="circle"` draws the rings round, and one series needs no legend. */
export const Circle: Story = {
  args: {
    shape: "circle",
    labels: ["Discipline", "Consistency", "Risk", "Win rate", "Profit factor"],
    series: [{ label: "Score", values: [74, 61, 88, 57, 69] }],
  },
};

/** Without values. */
export const Empty: Story = { args: { series: [] } };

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
