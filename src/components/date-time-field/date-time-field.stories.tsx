import type { Meta, StoryObj } from "@storybook/react";

import { DateTimeField } from "uireload/components/date-time-field";

const row = { alignItems: "start", display: "flex", flexWrap: "wrap", gap: "1rem" } as const;

const meta = {
  title: "Components/DateTimeField",
  component: DateTimeField,
  args: { label: "Publish on", defaultValue: "2026-03-15T14:30" },
  argTypes: {
    size: { control: "inline-radio", options: ["sm", "md", "lg"] },
    minuteStep: { control: { type: "number", min: 1, max: 30 } },
  },
} satisfies Meta<typeof DateTimeField>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Type both parts, or open the calendar with the clock beside it. */
export const Default: Story = {};

/** `format` sets the date, and `hour12` the clock. */
export const Formats: Story = {
  render: (args) => (
    <div style={row}>
      <DateTimeField {...args} label="English" format="MMM D YYYY" hour12 locale="en-US" />
      <DateTimeField {...args} label="German" format="DD.MM.YYYY" locale="de-DE" />
      <DateTimeField {...args} label="With seconds" format="YYYY-MM-DD" seconds />
    </div>
  ),
};

/** A limit can have a time. Here the first day starts at 10:00, and Sundays are off. */
export const Limits: Story = {
  args: {
    label: "Appointment",
    defaultValue: null,
    min: "2026-03-10T10:00",
    max: "2026-03-31T17:00",
    minuteStep: 15,
    helperText: "10 to 31 March, not on Sundays",
    shouldDisableDate: (date) => new Date(`${date}T00:00:00Z`).getUTCDay() === 0,
  },
};

/** The three sizes, and a field that is wrong or disabled. */
export const SizesAndStates: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "1rem" }}>
      <div style={row}>
        <DateTimeField {...args} label="Small" size="sm" />
        <DateTimeField {...args} label="Medium" />
        <DateTimeField {...args} label="Large" size="lg" />
      </div>
      <div style={row}>
        <DateTimeField {...args} label="Invalid" invalid helperText="That slot is taken" />
        <DateTimeField {...args} label="Disabled" disabled />
      </div>
    </div>
  ),
};

/** Right to left in the high contrast scheme. */
export const HighContrastRtl: Story = {
  globals: { scheme: "high-contrast", direction: "rtl" },
};

/** With a value, empty, wrong and disabled. The outline and the focus ring leave a gap for the label, on any page colour. */
export const FloatingLabel: Story = {
  render: () => (
    <div style={{ display: "grid", gap: "1.25rem", maxWidth: "20rem" }}>
      <DateTimeField label="Publish on" floatingLabel fullWidth defaultValue="2026-12-29T10:30" />
      <DateTimeField label="Empty" floatingLabel fullWidth required />
      <DateTimeField
        label="Invalid"
        floatingLabel
        fullWidth
        invalid
        defaultValue="2026-12-29T10:30"
      />
      <DateTimeField
        label="Disabled"
        floatingLabel
        fullWidth
        disabled
        defaultValue="2026-12-29T10:30"
      />
    </div>
  ),
};

/** `clearable` adds a button that empties the field while it has a value. */
export const Clearable: Story = {
  args: { clearable: true, defaultValue: "2026-03-15T14:30" },
};

/** `presets` are buttons under the calendar. `showWeekNumbers` and `renderDay` add to the calendar what `DateField` can show. */
export const Presets: Story = {
  args: {
    label: "Send",
    showWeekNumbers: true,
    presets: [
      { label: "Monday morning", value: "2026-03-16T09:00" },
      { label: "End of the month", value: "2026-03-31T17:00" },
    ],
    renderDay: (date) => (date.endsWith("-16") ? "Busy" : null),
  },
};
