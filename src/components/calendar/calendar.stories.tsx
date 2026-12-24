import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react";

import { TrendValue } from "uireload/components/trend-value";
import { Calendar, type CalendarMark } from "uireload/components/calendar";

const meta = {
  title: "Components/Calendar",
  component: Calendar,
  args: { defaultValue: "2026-03-07", locale: "en-GB" },
  argTypes: {
    granularity: { control: "inline-radio", options: ["day", "month"] },
    openTo: { control: "inline-radio", options: ["day", "month", "year"] },
  },
} satisfies Meta<typeof Calendar>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const WithRange: Story = {
  args: { min: "2026-03-05", max: "2026-03-25", shouldDisableDate: (iso) => iso.endsWith("-14") },
};

export const Months: Story = { args: { granularity: "month", defaultValue: "2026-03" } };

export const Controlled: Story = {
  render: function Render(args) {
    const [value, setValue] = useState<string | null>("2026-03-07");
    return (
      <div>
        <Calendar {...args} value={value} onValueChange={setValue} />
        <p>
          Selected: <code>{value}</code>
        </p>
      </div>
    );
  },
};

const MARKS: CalendarMark[] = [
  { label: "Holiday", tone: "danger", look: "fill", dates: ["2026-03-04", "2026-03-19"] },
  {
    label: "Bills due",
    tone: "warning",
    dates: [{ date: "2026-03-10", note: "Rent" }, "2026-03-25"],
  },
  { label: "Office closed", tone: "info", look: "ring", dates: ["2026-03-28"] },
];

/** `marks` gives days a dot, a colour or a ring, and writes what each one means under the days. */
export const Marks: Story = { args: { marks: MARKS } };

/** `selectionMode="multiple"` chooses several days. */
export const SeveralDays: Story = {
  args: {
    selectionMode: "multiple",
    defaultDates: ["2026-03-03", "2026-03-12", "2026-03-17"],
    maxDates: 5,
  },
};

/** `selectionMode="range"` chooses a period, here over two months side by side. */
export const Period: Story = {
  args: {
    selectionMode: "range",
    defaultRange: { start: "2026-03-23", end: "2026-04-08" },
    months: 2,
  },
};

const TOTALS: Record<string, number> = {
  "2026-03-03": 240,
  "2026-03-04": -85,
  "2026-03-10": 1320,
  "2026-03-17": 60,
  "2026-03-26": -410,
};

/** `layout="board"` fills the page, `renderDay` puts something in each day, and `renderWeek` after each week. */
export const Board: Story = {
  parameters: { layout: "padded" },
  args: {
    layout: "board",
    defaultValue: "2026-03-10",
    weekStartsOn: 1,
    renderDay: (date) => {
      const total = TOTALS[date];
      return total === undefined ? null : (
        <TrendValue value={total} format="number" sign="symbol" variant="soft" size="sm" />
      );
    },
    renderWeek: ({ start, end }) =>
      Object.entries(TOTALS)
        .filter(([date]) => date >= start && date <= end)
        .reduce((sum, [, total]) => sum + total, 0),
    weekLabel: "Total",
  },
};

/** A stay: prices under the days, at least two nights, and booked days that can still be the day of leaving. */
export const HotelStay: Story = {
  args: {
    selectionMode: "range",
    rangeUnit: "nights",
    minDays: 2,
    allowDisabledInside: false,
    defaultRange: { start: "2026-03-06", end: "2026-03-10" },
    shouldDisableDate: (date) => date >= "2026-03-14" && date <= "2026-03-17",
    renderDay: (date) => (new Date(date).getUTCDay() % 6 === 0 ? "€140" : "€95"),
  },
};

/** `showWeekNumbers` writes the number of each week, `showToday` adds a way back to today, and `size` changes the days. */
export const WeekNumbersAndToday: Story = {
  render: () => (
    <div style={{ alignItems: "flex-start", display: "flex", flexWrap: "wrap", gap: "1rem" }}>
      {(["sm", "md", "lg"] as const).map((size) => (
        <Calendar
          key={size}
          aria-label={size}
          size={size}
          showWeekNumbers
          showToday
          defaultValue="2026-03-11"
        />
      ))}
    </div>
  ),
};

/** `strength` makes the colour of a day paler or stronger, as for how much was earned on it. */
export const Strengths: Story = {
  args: {
    defaultValue: "2026-03-20",
    marks: [
      {
        label: "Profit",
        tone: "success",
        look: "fill",
        dates: [
          { date: "2026-03-02", strength: 0.2, note: "120" },
          { date: "2026-03-03", strength: 0.6, note: "410" },
          { date: "2026-03-05", strength: 1, note: "780" },
        ],
      },
      {
        label: "Loss",
        tone: "danger",
        look: "fill",
        dates: [
          { date: "2026-03-04", strength: 0.4, note: "-260" },
          { date: "2026-03-09", strength: 0.9, note: "-700" },
        ],
      },
    ],
  },
};
