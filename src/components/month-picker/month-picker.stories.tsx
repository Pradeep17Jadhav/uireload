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

/** With a value, empty, wrong and disabled. The outline and the focus ring leave a gap for the label, on any page colour. */
export const FloatingLabel: Story = {
  render: () => (
    <div style={{ display: "grid", gap: "1.25rem", maxWidth: "20rem" }}>
      <MonthPicker label="Statement month" floatingLabel fullWidth defaultValue="2026-12" />
      <MonthPicker label="Empty" floatingLabel fullWidth required />
      <MonthPicker label="Invalid" floatingLabel fullWidth invalid defaultValue="2026-12" />
      <MonthPicker label="Disabled" floatingLabel fullWidth disabled defaultValue="2026-12" />
    </div>
  ),
};
