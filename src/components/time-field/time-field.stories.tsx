import type { Meta, StoryObj } from "@storybook/react";

import { TimeField } from "uireload/components/time-field";

const row = { alignItems: "start", display: "flex", flexWrap: "wrap", gap: "1rem" } as const;

const meta = {
  title: "Components/TimeField",
  component: TimeField,
  args: { label: "Starts at", defaultValue: "09:30" },
  argTypes: {
    size: { control: "inline-radio", options: ["sm", "md", "lg"] },
    minuteStep: { control: { type: "number", min: 1, max: 30 } },
  },
} satisfies Meta<typeof TimeField>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Type a time in any common form, such as `930` or `9.30`, or pick one. */
export const Default: Story = {};

/** `hour12` shows AM and PM. With a `locale` the clock follows the language. */
export const TwelveHours: Story = {
  render: (args) => (
    <div style={row}>
      <TimeField {...args} label="12 hours" hour12 locale="en-US" />
      <TimeField {...args} label="German" locale="de-DE" />
      <TimeField {...args} label="Korean" locale="ko-KR" />
    </div>
  ),
};

/** `min` and `max` limit what can be typed or picked. */
export const Limits: Story = {
  args: {
    label: "Delivery",
    defaultValue: null,
    min: "08:00",
    max: "18:00",
    minuteStep: 15,
    openTo: "12:00",
    helperText: "Between 08:00 and 18:00",
  },
};

/** `seconds` adds a third column, for logs and races. */
export const Seconds: Story = {
  args: { label: "Finished", defaultValue: "02:14:09", seconds: true },
};

/** The three sizes, and a field that is wrong, read-only or disabled. */
export const SizesAndStates: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "1rem" }}>
      <div style={row}>
        <TimeField {...args} label="Small" size="sm" />
        <TimeField {...args} label="Medium" />
        <TimeField {...args} label="Large" size="lg" />
      </div>
      <div style={row}>
        <TimeField {...args} label="Invalid" invalid helperText="The office is closed" />
        <TimeField {...args} label="Read-only" readOnly />
        <TimeField {...args} label="Disabled" disabled />
      </div>
    </div>
  ),
};

/** `shouldDisableTime` turns off times that are taken. An hour that is taken whole is off as well. */
export const BookedTimes: Story = {
  args: {
    label: "Appointment",
    min: "09:00",
    max: "17:00",
    minuteStep: 30,
    defaultValue: "10:30",
    shouldDisableTime: (time) => ["09:30", "10:00", "12:00", "12:30"].includes(time),
  },
};

/** Right to left in the high contrast scheme. */
export const HighContrastRtl: Story = {
  args: { required: true },
  globals: { scheme: "high-contrast", direction: "rtl" },
};

/** With a value, empty, wrong and disabled. The outline and the focus ring leave a gap for the label, on any page colour. */
export const FloatingLabel: Story = {
  render: () => (
    <div style={{ display: "grid", gap: "1.25rem", maxWidth: "20rem" }}>
      <TimeField label="Starts at" floatingLabel fullWidth defaultValue="10:30" />
      <TimeField label="Empty" floatingLabel fullWidth required />
      <TimeField label="Invalid" floatingLabel fullWidth invalid defaultValue="10:30" />
      <TimeField label="Disabled" floatingLabel fullWidth disabled defaultValue="10:30" />
    </div>
  ),
};

/** `clearable` adds a button that empties the field while it has a value. */
export const Clearable: Story = {
  args: { clearable: true, defaultValue: "14:30" },
};
