import type { Meta, StoryObj } from "@storybook/react";

import { BarList } from "uireload/components/bar-list";
import { Avatar } from "uireload/components/avatar";
import { TrendValue } from "uireload/components/trend-value";

const ITEMS = [
  { id: "rent", label: "Rent", value: 1450 },
  { id: "food", label: "Food", value: 620 },
  { id: "travel", label: "Travel", value: 340 },
  { id: "energy", label: "Energy", value: 180 },
  { id: "books", label: "Books", value: 45 },
];

const meta = {
  title: "Secondary components/BarList",
  component: BarList,
  args: {
    label: "Spending by category",
    items: ITEMS,
    formatValue: (value) =>
      value.toLocaleString("en", { style: "currency", currency: "EUR", maximumFractionDigits: 0 }),
  },
  decorators: [
    (Story) => (
      <div style={{ maxInlineSize: "28rem" }}>
        <Story />
      </div>
    ),
  ],
  argTypes: {
    items: { control: false },
    variant: { control: "inline-radio", options: ["behind", "below"] },
    order: { control: "inline-radio", options: ["value", "none"] },
    size: { control: "inline-radio", options: ["sm", "md", "lg"] },
    tone: {
      control: "select",
      options: ["primary", "secondary", "success", "warning", "danger", "info", "neutral"],
    },
  },
} satisfies Meta<typeof BarList>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Amounts beside each other, the largest first. */
export const Default: Story = {};

/** `variant="below"` draws a thin line under each row, and `showShare` adds its part of the whole. */
export const Below: Story = { args: { variant: "below", showShare: true } };

/** `limit` shows the first ones, with a button for the rest. */
export const Limited: Story = { args: { limit: 3 } };

/** With pictures, a second line and a change. `onItemClick` makes the names buttons. */
export const Rich: Story = {
  args: {
    label: "Visits by country",
    variant: "below",
    size: "lg",
    formatValue: (value) => value.toLocaleString("en"),
    onItemClick: () => undefined,
    items: [
      {
        id: "in",
        label: "India",
        value: 8400,
        description: "Mumbai, Pune",
        icon: <Avatar initials="IN" size="sm" />,
        detail: <TrendValue value={12} size="sm" />,
      },
      {
        id: "de",
        label: "Germany",
        value: 3100,
        description: "Berlin, Hamburg",
        icon: <Avatar initials="DE" size="sm" />,
        detail: <TrendValue value={-3} size="sm" />,
      },
    ],
  },
};

/** Amounts under 0 are in the `danger` colour. */
export const GainsAndLosses: Story = {
  args: {
    label: "Result by product",
    order: "none",
    tone: "success",
    items: [
      { id: "a", label: "Lamps", value: 820 },
      { id: "b", label: "Chairs", value: -310 },
      { id: "c", label: "Desks", value: 460 },
    ],
  },
};

/** Right to left in the dark scheme. */
export const DarkRtl: Story = {
  args: { showShare: true },
  globals: { scheme: "dark", direction: "rtl" },
};

/** The high contrast scheme. */
export const HighContrast: Story = {
  args: { showShare: true },
  globals: { scheme: "high-contrast" },
};
