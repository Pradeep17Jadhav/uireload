import type { Meta, StoryObj } from "@storybook/react";

import { HeatmapChart } from "uireload/components/heatmap-chart";

const weekdays = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const hours = Array.from({ length: 24 }, (_, hour) => `${String(hour).padStart(2, "0")}:00`);
const visits = weekdays.map((_, day) =>
  hours.map((__, hour) =>
    Math.round(
      Math.max(0, Math.sin(((hour - 6) / 24) * Math.PI * 1.6)) * (day > 4 ? 34 : 60) +
        ((day * 7 + hour * 5) % 9)
    )
  )
);

const meta = {
  title: "Charts/HeatmapChart",
  component: HeatmapChart,
  args: {
    label: "Visits by weekday and hour",
    rows: weekdays,
    columns: hours,
    values: visits,
  },
  argTypes: {
    rows: { control: false },
    columns: { control: false },
    values: { control: false },
    scale: { control: "inline-radio", options: ["sequential", "diverging"] },
    tone: {
      control: "select",
      options: ["primary", "secondary", "success", "warning", "danger", "info", "neutral"],
    },
  },
} satisfies Meta<typeof HeatmapChart>;

export default meta;
type Story = StoryObj<typeof meta>;

/** The stronger the colour, the larger the value. The arrow keys go from square to square. */
export const Default: Story = {};

/** `scale="diverging"` has a second colour for values below 0. `null` leaves a place empty. */
export const ProfitAndLoss: Story = {
  args: {
    label: "Profit by weekday and time",
    scale: "diverging",
    rows: weekdays.slice(0, 5),
    columns: ["Morning", "Noon", "Afternoon", "Evening"],
    values: [
      [120, -40, 310, 60],
      [-210, 90, 150, null],
      [80, 260, -120, -30],
      [340, 20, 70, 180],
      [-90, null, 230, -260],
    ],
    showValues: true,
    formatValue: (value) => (value < 0 ? `-€${-value}` : `€${value}`),
  },
};

/** `rowTitle` and `columnTitle` say what the names are, and `renderDetail` adds to the tooltip. */
export const TitlesAndDetail: Story = {
  args: {
    rowTitle: "Weekday",
    columnTitle: "Hour",
    tone: "info",
    renderDetail: (row) => (row > 4 ? "Weekend" : "Working day"),
  },
};

/** Without values. */
export const Empty: Story = { args: { values: [] } };

/** `dataTable` adds the numbers as a table. With `"hidden"` only screen readers and search engines get it. */
export const NumbersAsTable: Story = { args: { dataTable: "visible" } };

/** Right to left in the dark scheme. */
export const DarkRtl: Story = {
  globals: { scheme: "dark", direction: "rtl" },
};

/** The high contrast scheme. */
export const HighContrast: Story = {
  globals: { scheme: "high-contrast" },
};
