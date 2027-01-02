import type { Meta, StoryObj } from "@storybook/react";

import { GaugeChart } from "uireload/components/gauge-chart";

const zones = [
  { upTo: 40, tone: "danger", label: "Weak" },
  { upTo: 70, tone: "warning", label: "Fair" },
  { upTo: 100, tone: "success", label: "Strong" },
] as const;

const meta = {
  title: "Charts/GaugeChart",
  component: GaugeChart,
  args: { label: "Discipline", value: 72, zones },
  argTypes: {
    value: { control: { type: "range", min: 0, max: 100 } },
    zones: { control: false },
    tone: {
      control: "select",
      options: ["primary", "secondary", "success", "warning", "danger", "info", "neutral"],
    },
  },
} satisfies Meta<typeof GaugeChart>;

export default meta;
type Story = StoryObj<typeof meta>;

/** `zones` colour the parts of the scale, and the one with the value stands out. */
export const Default: Story = {};

/** Without `zones` the dial is filled up to the value. */
export const Filled: Story = {
  args: {
    label: "Load",
    zones: [],
    value: 3.4,
    max: 5,
    formatValue: (value, place) => (place === "axis" ? `${value}` : `${value} kW`),
  },
};

/** `target` puts a mark on the scale, and `caption` is text under it. */
export const Target: Story = {
  args: { target: 80, targetLabel: "Goal", caption: "8 points to the goal" },
};

/** `size` sets its width. Small ones are clearer without the numbers. */
export const Sizes: Story = {
  render: (args) => (
    <div style={{ display: "flex", flexWrap: "wrap", gap: "2rem", alignItems: "end" }}>
      <GaugeChart {...args} size={140} showTicks={false} />
      <GaugeChart {...args} />
      <GaugeChart {...args} size={320} />
    </div>
  ),
};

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
