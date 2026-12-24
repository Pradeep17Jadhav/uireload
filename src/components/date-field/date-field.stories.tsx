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

/** Days that mean something are marked in the calendar, with a legend under it. */
export const Marks: Story = {
  ...Default,
  args: {
    marks: [
      { label: "Holiday", tone: "danger", look: "fill", dates: ["2026-03-04", "2026-03-19"] },
      { label: "Payday", tone: "success", dates: ["2026-03-31"] },
    ],
  },
};

/** Quick choices under the calendar, week numbers, and a button that empties the field. */
export const QuickChoices: Story = {
  args: {
    label: "Due date",
    defaultValue: "2026-03-12",
    clearable: true,
    showWeekNumbers: true,
    presets: [
      { label: "Tomorrow", date: "2026-03-12" },
      { label: "Next Monday", date: "2026-03-16" },
      { label: "End of the month", date: "2026-03-31" },
    ],
  },
};

/** `renderDay` with the cheapest flight of each day. Sundays have none. */
export const PriceUnderEachDay: Story = {
  args: {
    label: "Departure",
    defaultValue: "2026-03-12",
    shouldDisableDate: (date) => new Date(date).getUTCDay() === 0,
    renderDay: (date) =>
      new Date(date).getUTCDay() === 0 ? null : `€${49 + ((Number(date.slice(8)) * 7) % 40)}`,
  },
};
