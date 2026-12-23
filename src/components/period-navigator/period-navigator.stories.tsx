import type { Meta, StoryObj } from "@storybook/react";

import { PeriodNavigator } from "uireload/components/period-navigator";

const meta = {
  title: "Secondary components/PeriodNavigator",
  component: PeriodNavigator,
  args: { label: "Statement", defaultValue: "2026-03-14" },
  argTypes: {
    size: { control: "inline-radio", options: ["sm", "md", "lg"] },
    defaultUnit: { control: "select", options: ["day", "week", "month", "quarter", "year"] },
  },
} satisfies Meta<typeof PeriodNavigator>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Month after month. */
export const Default: Story = {};

/** `units` lets people choose how long a period is. */
export const Units: Story = { args: { units: ["week", "month", "quarter", "year"] } };

/** `min` and `max` stop at the first and the last period there is. */
export const Limits: Story = { args: { min: "2026-02-01", max: "2026-04-30", showToday: false } };

/** Days, weeks, months, quarters and years. */
export const Lengths: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "1rem" }}>
      {(["day", "week", "month", "quarter", "year"] as const).map((unit) => (
        <PeriodNavigator {...args} key={unit} label={unit} defaultUnit={unit} showToday={false} />
      ))}
    </div>
  ),
};

/** Three sizes. */
export const Sizes: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "1rem" }}>
      <PeriodNavigator {...args} size="sm" label="Small" />
      <PeriodNavigator {...args} size="md" label="Medium" />
      <PeriodNavigator {...args} size="lg" label="Large" />
    </div>
  ),
};

/** Right to left in the dark scheme. */
export const DarkRtl: Story = {
  args: { units: ["week", "month", "year"] },
  globals: { scheme: "dark", direction: "rtl" },
};

/** The high contrast scheme. */
export const HighContrast: Story = {
  args: { units: ["week", "month", "year"] },
  globals: { scheme: "high-contrast" },
};
