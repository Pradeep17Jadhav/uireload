import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react";

import { Button } from "uireload/components/button";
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

/** `onInvalidChange` tells the form that what is typed is not a date, so it can wait with saving. Try "31/02/2026". */
export const HoldBackSaving: Story = {
  render: function Render(args) {
    const [invalid, setInvalid] = useState(false);
    return (
      <div style={{ display: "grid", gap: "1rem", justifyItems: "start" }}>
        <DateField
          {...args}
          label="Statement date"
          defaultValue="2026-03-15"
          onInvalidChange={setInvalid}
        />
        <Button variant="solid" disabled={invalid}>
          Save
        </Button>
      </div>
    );
  },
};

/** With a value, empty, wrong and disabled. The outline and the focus ring leave a gap for the label, on any page colour. */
export const FloatingLabel: Story = {
  render: () => (
    <div style={{ display: "grid", gap: "1.25rem", maxWidth: "20rem" }}>
      <DateField label="Payment date" floatingLabel fullWidth defaultValue="2026-12-29" />
      <DateField label="Empty" floatingLabel fullWidth required />
      <DateField label="Invalid" floatingLabel fullWidth invalid defaultValue="2026-12-29" />
      <DateField label="Disabled" floatingLabel fullWidth disabled defaultValue="2026-12-29" />
    </div>
  ),
};
