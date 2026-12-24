import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react";

import { CalendarHeatmap } from "uireload/components/calendar-heatmap";
import { Text } from "uireload/components/text";

/** The same days each time, so that pictures of this story can be compared. */
const ACTIVITY = Array.from({ length: 300 }, (_, index) => {
  const date = new Date(Date.UTC(2026, 0, 3 + index)).toISOString().slice(0, 10);
  return { date, value: (index * index * 7 + index * 3) % 11 };
}).filter((day) => day.value > 2);

const RESULTS = ACTIVITY.map((day, index) => ({
  date: day.date,
  value: (day.value - 6) * 120,
  label: `${(index % 4) + 1} sales`,
}));

const meta = {
  title: "Components/CalendarHeatmap",
  component: CalendarHeatmap,
  args: { label: "Lessons in 2026", days: ACTIVITY, from: "2026-01-01", to: "2026-12-31" },
  argTypes: {
    days: { control: false },
    scale: { control: "inline-radio", options: ["sequential", "diverging"] },
    size: { control: "inline-radio", options: ["sm", "md", "lg"] },
    levels: { control: "inline-radio", options: [2, 3, 4, 5] },
  },
} satisfies Meta<typeof CalendarHeatmap>;

export default meta;
type Story = StoryObj<typeof meta>;

/** A year of days. The stronger the colour, the more. */
export const Default: Story = {};

/** `diverging` has one colour for more than 0 and one for less, as for profit and loss. */
export const Diverging: Story = {
  args: {
    label: "Profit in 2026",
    days: RESULTS,
    scale: "diverging",
    formatValue: (value) => `€${value}`,
  },
};

/** One quarter with large squares. */
export const OneQuarter: Story = { args: { from: "2026-04-01", to: "2026-06-30", size: "lg" } };

/** `onDayClick` makes the days buttons. */
export const Clickable: Story = {
  args: { from: "2026-07-01" },
  render: function Render(args) {
    const [day, setDay] = useState("Choose a day");
    return (
      <div style={{ display: "grid", gap: "1rem" }}>
        <CalendarHeatmap
          {...args}
          onDayClick={(date, entry) => setDay(`${date}: ${entry?.value ?? "nothing"}`)}
        />
        <Text>{day}</Text>
      </div>
    );
  },
};

/** Right to left in the dark scheme. */
export const DarkRtl: Story = {
  args: { days: RESULTS, scale: "diverging" },
  globals: { scheme: "dark", direction: "rtl" },
};

/** The high contrast scheme. */
export const HighContrast: Story = {
  args: { days: RESULTS, scale: "diverging" },
  globals: { scheme: "high-contrast" },
};

/** `showMonthTotals` sets the months apart and writes under each name what its days add up to. `splitMonths` alone only sets them apart. */
export const MonthTotals: Story = {
  args: { label: "Profit", scale: "diverging", days: RESULTS, showMonthTotals: true },
};
