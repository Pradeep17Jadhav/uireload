import type { Meta, StoryObj } from "@storybook/react";

import { ScatterChart } from "uireload/components/scatter-chart";

/** Numbers that look random, and are the same each time. */
const noise = (index: number): number => {
  const wave = Math.sin(index * 12.9898) * 43758.5453;
  return wave - Math.floor(wave);
};
const flats = (count: number, seed: number, rate: number) =>
  Array.from({ length: count }, (_, index) => {
    const size = Math.round(30 + noise(index + seed) * 90);
    return { x: size, y: Math.round(size * rate + (noise(index * 3 + seed) - 0.5) * 420) };
  });

const rent = [
  { label: "City", points: flats(40, 1, 16) },
  { label: "Suburb", points: flats(40, 500, 11) },
];

const meta = {
  title: "Charts/ScatterChart",
  component: ScatterChart,
  args: {
    label: "Rent by size",
    xTitle: "Size",
    yTitle: "Rent",
    formatX: (value) => `${value} m²`,
    formatY: (value) => `€${value}`,
    series: rent,
  },
  argTypes: {
    series: { control: false },
    legend: { control: "inline-radio", options: ["top", "bottom", "none"] },
  },
} satisfies Meta<typeof ScatterChart>;

export default meta;
type Story = StoryObj<typeof meta>;

/** The point nearest to the pointer shows its values. The arrow keys go from left to right. */
export const Default: Story = {};

/** `lines` draws dashed lines between two places, such as where the plan and the result are the same. */
export const PlanAndResult: Story = {
  args: {
    label: "Planned and real hours",
    xTitle: "Planned",
    yTitle: "Real",
    formatX: (value) => `${value} h`,
    formatY: (value) => `${value} h`,
    xMin: 0,
    yMin: 0,
    lines: [{ from: { x: 0, y: 0 }, to: { x: 40, y: 40 }, label: "As planned" }],
    series: [
      {
        label: "Tasks",
        points: Array.from({ length: 24 }, (_, index) => {
          const planned = 3 + Math.round(noise(index + 40) * 34);
          return {
            x: planned,
            y: Math.max(1, Math.round(planned * (0.7 + noise(index + 90) * 0.7))),
            label: `Task ${index + 1}`,
          };
        }),
      },
    ],
  },
};

/** `negativeTone` colours the points below 0. */
export const ProfitAndLoss: Story = {
  args: {
    label: "Profit by hours held",
    xTitle: "Hours held",
    yTitle: "Profit",
    formatX: (value) => `${value} h`,
    series: [
      {
        label: "Trades",
        tone: "success",
        negativeTone: "danger",
        points: Array.from({ length: 60 }, (_, index) => ({
          x: Math.round(noise(index) * 48),
          y: Math.round((noise(index + 7) - 0.45) * 900),
        })),
      },
    ],
  },
};

const cloud = [{ label: "Readings", points: flats(5000, 9, 13) }];

/** 5,000 points. Above 500 they are drawn as one shape, which stays fast. */
export const ManyPoints: Story = {
  args: { label: "Readings", series: cloud },
};

/** Without points. */
export const Empty: Story = { args: { series: [] } };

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
