import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react";

import { Button } from "uireload/components/button";
import { DateRangeField } from "uireload/components/date-range-field";

const PRESETS = [
  { label: "First quarter", range: { start: "2026-01-01", end: "2026-03-31" } },
  { label: "March", range: { start: "2026-03-01", end: "2026-03-31" } },
  { label: "Two weeks", range: { start: "2026-03-09", end: "2026-03-22" } },
];

const NAMED = [
  { ...PRESETS[0]!, id: "quarter" },
  { ...PRESETS[1]!, id: "march" },
  { ...PRESETS[2]!, id: "two-weeks" },
];

const DAY = 86_400_000;
const priceOf = (date: string): number => (new Date(date).getUTCDay() % 6 === 0 ? 140 : 95);
/** Every night of a stay, without the day of leaving. */
const totalOf = ({ start, end }: { start: string; end: string }): number => {
  let sum = 0;
  for (let at = Date.parse(start); at < Date.parse(end); at += DAY) {
    sum += priceOf(new Date(at).toISOString());
  }
  return sum;
};

const meta = {
  title: "Components/DateRangeField",
  component: DateRangeField,
  args: {
    label: "Period",
    defaultValue: { start: "2026-03-09", end: "2026-04-14" },
    locale: "en-GB",
  },
  argTypes: {
    presets: { control: false },
    months: { control: "inline-radio", options: [1, 2] },
    size: { control: "inline-radio", options: ["sm", "md", "lg"] },
  },
} satisfies Meta<typeof DateRangeField>;

export default meta;
type Story = StoryObj<typeof meta>;

const column = { display: "grid", gap: "1rem", justifyItems: "start" } as const;

/** Type both dates, or pick them from two months side by side. */
export const Default: Story = {};

/** Named ranges beside the calendar. */
export const Presets: Story = { args: { presets: PRESETS } };

/** `requireApply` holds the choice until the button is pressed. */
export const WithApply: Story = { args: { presets: PRESETS, requireApply: true, months: 1 } };

/** Limits on the dates, on the length, and on single days. Weekends are off here. */
export const Limits: Story = {
  render: (args) => (
    <div style={column}>
      <DateRangeField
        {...args}
        label="Leave"
        defaultValue={{ start: "2026-03-09", end: "2026-03-12" }}
        min="2026-01-01"
        max="2026-12-31"
        maxDays={14}
        allowDisabledInside
        shouldDisableDate={(date) => [0, 6].includes(new Date(date).getUTCDay())}
        helperText="Up to 14 days, starting and ending on a weekday"
      />
      <DateRangeField
        {...args}
        label="Too long"
        defaultValue={{ start: "2026-03-09", end: "2026-04-14" }}
        maxDays={14}
      />
    </div>
  ),
};

/** Sizes, formats and states. */
export const SizesAndStates: Story = {
  render: (args) => (
    <div style={column}>
      {(["sm", "md", "lg"] as const).map((size) => (
        <DateRangeField key={size} {...args} label={size} size={size} />
      ))}
      <DateRangeField {...args} label="Another format" format="D MMM YYYY" separator="to" />
      <DateRangeField {...args} label="Empty" defaultValue={null} required />
      <DateRangeField {...args} label="Disabled" disabled />
    </div>
  ),
};

/** A stay: prices under the days, booked days that can still be the day of leaving, the number of nights and the total. */
export const HotelBooking: Story = {
  args: {
    label: "Your stay",
    startLabel: "Arrival",
    endLabel: "Departure",
    defaultValue: { start: "2026-03-06", end: "2026-03-10" },
    rangeUnit: "nights",
    minDays: 2,
    maxDays: 14,
    showLength: true,
    shouldDisableDate: (date) => date >= "2026-03-14" && date <= "2026-03-17",
    renderDay: (date) => `€${priceOf(date)}`,
    footer: (range) => (range === null ? null : <strong>{`€${totalOf(range)} in total`}</strong>),
  },
};

/** Right to left in the high contrast scheme. */
export const HighContrastRtl: Story = {
  args: { presets: PRESETS },
  globals: { scheme: "high-contrast", direction: "rtl" },
};

/** `onPresetChange` says which preset it is, so save its `id`. `defaultPreset` works its dates out again. */
export const SavedPreset: Story = {
  render: function SavedPreset(args) {
    const [saved, setSaved] = useState<string | null>("march");
    return (
      <div style={{ display: "grid", gap: "0.75rem", justifyItems: "start" }}>
        <DateRangeField
          {...args}
          presets={NAMED}
          defaultValue={undefined}
          defaultPreset="march"
          showPreset
          onPresetChange={setSaved}
        />
        <span>Saved: {saved ?? "dates of your own"}</span>
      </div>
    );
  },
};

/** `onInvalidChange` tells the form that the dates cannot be used, so it can wait with saving. Try "31/02/2026". */
export const HoldBackSaving: Story = {
  render: function HoldBackSaving(args) {
    const [invalid, setInvalid] = useState(false);
    return (
      <div style={{ display: "grid", gap: "0.75rem", justifyItems: "start" }}>
        <DateRangeField {...args} onInvalidChange={setInvalid} />
        <Button variant="solid" disabled={invalid}>
          Save
        </Button>
      </div>
    );
  },
};

/** The label rests in the box until there is a value, beside fields that do the same. */
export const FloatingLabel: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "1.25rem", maxWidth: "20rem" }}>
      <DateRangeField
        {...args}
        label="Period"
        floatingLabel
        fullWidth
        defaultValue={{ start: "2026-03-09", end: "2026-04-14" }}
      />
      <DateRangeField {...args} label="Empty" floatingLabel fullWidth defaultValue={null} />
    </div>
  ),
};
