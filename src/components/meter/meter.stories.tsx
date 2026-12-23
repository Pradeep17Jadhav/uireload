import type { Meta, StoryObj } from "@storybook/react";

import { Meter } from "uireload/components/meter";

const HEALTH = [
  { upTo: 60, tone: "success", label: "Healthy" },
  { upTo: 85, tone: "warning", label: "Nearly full" },
  { upTo: 100, tone: "danger", label: "Full" },
] as const;

const meta = {
  title: "Components/Meter",
  component: Meter,
  args: { label: "Storage", value: 72 },
  decorators: [
    (Story) => (
      <div style={{ maxInlineSize: "22rem" }}>
        <Story />
      </div>
    ),
  ],
  argTypes: {
    variant: { control: "inline-radio", options: ["bar", "marker", "gauge"] },
    tone: {
      control: "select",
      options: ["primary", "secondary", "success", "warning", "danger", "info", "neutral"],
    },
    size: { control: "inline-radio", options: ["sm", "md", "lg"] },
  },
} satisfies Meta<typeof Meter>;

export default meta;
type Story = StoryObj<typeof meta>;

/** A level on a scale from 0 to 100. */
export const Default: Story = {};

/** `zones` colour the parts of the scale, and say what each one means. */
export const Zones: Story = { args: { zones: HEALTH, showRange: true } };

/** A mark on the whole scale, here for a price between its lowest and highest. */
export const Marker: Story = {
  args: {
    label: "Price in the last year",
    variant: "marker",
    min: 84,
    max: 212,
    value: 163,
    showRange: true,
    formatValue: (value) => `€${value}`,
  },
};

/** Half a circle, for a dashboard. */
export const Gauge: Story = { args: { variant: "gauge", zones: HEALTH, showRange: true } };

/** `target` draws a line, such as a goal or a limit. */
export const Target: Story = {
  args: {
    label: "Savings",
    value: 5200,
    max: 10000,
    target: 8000,
    targetLabel: "Goal",
    tone: "success",
    formatValue: (value) => `€${value}`,
    caption: "€2800 to go",
  },
};

/** Three sizes. */
export const Sizes: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "1.5rem" }}>
      <Meter {...args} size="sm" label="Small" />
      <Meter {...args} size="md" label="Medium" />
      <Meter {...args} size="lg" label="Large" />
    </div>
  ),
};

/** Right to left in the dark scheme. */
export const DarkRtl: Story = {
  args: { zones: HEALTH, target: 80, showRange: true },
  globals: { scheme: "dark", direction: "rtl" },
};

/** The high contrast scheme. */
export const HighContrast: Story = {
  args: { zones: HEALTH, target: 80, variant: "marker", showRange: true },
  globals: { scheme: "high-contrast" },
};
