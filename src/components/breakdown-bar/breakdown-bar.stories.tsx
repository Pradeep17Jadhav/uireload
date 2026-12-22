import type { Meta, StoryObj } from "@storybook/react";

import { BreakdownBar } from "uireload/components/breakdown-bar";

const meta = {
  title: "Secondary components/BreakdownBar",
  component: BreakdownBar,
  args: {
    label: "Spending in March",
    summary: "$2,400",
    items: [
      { label: "Rent", value: 1200 },
      { label: "Food", value: 520 },
      { label: "Travel", value: 430 },
      { label: "Other", value: 250, tone: "neutral" },
    ],
  },
  argTypes: {
    items: { control: false },
    legend: { control: "inline-radio", options: ["bottom", "list", "none"] },
    size: { control: "inline-radio", options: ["sm", "md", "lg"] },
  },
  decorators: [
    (Story) => (
      <div style={{ display: "grid", gap: "2rem", maxInlineSize: "32rem" }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof BreakdownBar>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Each part with its name and share. */
export const Default: Story = {};

/** With a `total`, what is left over stays empty. `formatValue` writes the amounts. */
export const WithTotal: Story = {
  args: {
    label: "Storage",
    summary: "8.2 of 15 GB",
    total: 15,
    legend: "list",
    formatValue: (value) => `${value} GB`,
    items: [
      { label: "Photos", value: 5.1 },
      { label: "Documents", value: 2.2 },
      { label: "Mail", value: 0.9 },
    ],
  },
};

/** The three sizes, without a legend. The parts are still read out. */
export const Sizes: Story = {
  render: (args) => (
    <>
      <BreakdownBar {...args} legend="none" size="sm" label="Small" />
      <BreakdownBar {...args} legend="none" size="md" label="Medium" />
      <BreakdownBar {...args} legend="none" size="lg" label="Large" />
    </>
  ),
};

/** Right to left in the high contrast scheme. */
export const HighContrastRtl: Story = {
  globals: { scheme: "high-contrast", direction: "rtl" },
};
