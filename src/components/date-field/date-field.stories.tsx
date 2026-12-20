import type { Meta, StoryObj } from "@storybook/react";

import { DateField } from "uireload/components/date-field";

const meta = {
  title: "Components/DateField",
  component: DateField,
  args: {
    id: "payment-date",
    label: "Payment date",
    defaultValue: "2026-03-07",
    helperText: "When the money left your account",
    locale: "en-GB",
  },
  argTypes: { size: { control: "inline-radio", options: ["sm", "md", "lg"] } },
} satisfies Meta<typeof DateField>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: (args) => (
    <div style={{ maxWidth: "20rem", padding: "2rem", minBlockSize: "26rem" }}>
      <DateField {...args} fullWidth />
    </div>
  ),
};

export const Empty: Story = { ...Default, args: { defaultValue: null, helperText: undefined } };

export const IsoFormat: Story = { ...Default, args: { format: "YYYY-MM-DD" } };

export const Invalid: Story = {
  ...Default,
  args: { invalid: true, helperText: "Payment date is required" },
};
