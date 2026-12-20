import type { Meta, StoryObj } from "@storybook/react";

import { MonthPicker } from "uireload/components/month-picker";

const meta = {
  title: "Components/MonthPicker",
  component: MonthPicker,
  args: { id: "statement", label: "Statement month", defaultValue: "2026-03", locale: "en-GB" },
} satisfies Meta<typeof MonthPicker>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: (args) => (
    <div style={{ maxWidth: "20rem", padding: "2rem", minBlockSize: "22rem" }}>
      <MonthPicker {...args} fullWidth />
    </div>
  ),
};

export const OpenToYear: Story = { ...Default, args: { openTo: "year", max: "2026-06" } };
