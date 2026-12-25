import type { Meta, StoryObj } from "@storybook/react";

import { Button } from "uireload/components/button";
import { Loader } from "uireload/components/loader";
import { MetricPanel } from "uireload/components/metric-panel";

const meta = {
  title: "Secondary components/MetricPanel",
  component: MetricPanel,
  args: {
    label: "Portfolio value",
    value: "₹15,12,480",
    trend: { value: "2.4%", direction: "up" },
    caption: "Updated 2 minutes ago",
    items: [
      { label: "Invested", value: "₹12,40,000" },
      { label: "Returns", value: "₹2,72,480" },
      { label: "Today", value: "₹35,200" },
    ],
  },
  argTypes: {
    labelAs: { control: false },
    variant: { control: "inline-radio", options: ["ghost", "outline", "soft", "solid"] },
    size: { control: "inline-radio", options: ["sm", "md", "lg"] },
    tone: {
      control: "inline-radio",
      options: ["primary", "secondary", "success", "warning", "danger", "info", "neutral"],
    },
  },
} satisfies Meta<typeof MetricPanel>;

export default meta;
type Story = StoryObj<typeof meta>;

/** One headline figure, its change and the figures behind it. */
export const Default: Story = {};

/** `solid` for the one panel a dashboard opens with. */
export const Solid: Story = {
  args: { variant: "solid", size: "lg", label: "Net worth" },
};

/** Every variant. */
export const Variants: Story = {
  render: (args) => (
    <div
      style={{
        display: "grid",
        gap: "1rem",
        gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 20rem), 1fr))",
      }}
    >
      {(["ghost", "outline", "soft", "solid"] as const).map((variant) => (
        <MetricPanel key={variant} {...args} variant={variant} />
      ))}
    </div>
  ),
};

/** A cost going up is bad news: set the trend's `tone` when up is not good. */
export const TrendTone: Story = {
  args: {
    label: "Spent this month",
    value: "₹42,300",
    trend: { value: "₹3,100 more than last month", direction: "up", tone: "warning" },
    caption: undefined,
    items: undefined,
  },
};

/** Anything can sit between the figure and the rest. */
export const WithContent: Story = {
  args: {
    label: "Emergency fund",
    value: "₹1,80,000",
    trend: undefined,
    caption: "60% of ₹3,00,000",
    actions: <Button size="sm">Add money</Button>,
    children: <Loader value={60} label="Emergency fund saved" tone="success" />,
    items: undefined,
  },
};

/** High contrast and right to left. */
export const HighContrastRtl: Story = {
  globals: { scheme: "high-contrast", direction: "rtl" },
};
