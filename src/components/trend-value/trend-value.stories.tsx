import type { Meta, StoryObj } from "@storybook/react";

import { TrendValue } from "uireload/components/trend-value";

const meta = {
  title: "Components/TrendValue",
  component: TrendValue,
  args: { value: 4.2 },
  argTypes: {
    format: { control: "inline-radio", options: ["number", "percent", "currency"] },
    sign: { control: "inline-radio", options: ["arrow", "symbol", "both"] },
    variant: { control: "inline-radio", options: ["text", "soft", "solid", "outline"] },
    tone: {
      control: "select",
      options: ["primary", "secondary", "success", "warning", "danger", "info", "neutral"],
    },
    size: { control: "inline-radio", options: ["sm", "md", "lg", "inherit"] },
  },
} satisfies Meta<typeof TrendValue>;

export default meta;
type Story = StoryObj<typeof meta>;

/** A change in percent, green when it goes up. */
export const Default: Story = {};

/** Up, down, no change, and not known. */
export const Directions: Story = {
  render: (args) => (
    <div style={{ display: "flex", flexWrap: "wrap", gap: "1.5rem", alignItems: "center" }}>
      <TrendValue {...args} value={4.2} />
      <TrendValue {...args} value={-1.75} />
      <TrendValue {...args} value={0} />
      <TrendValue {...args} value={null} />
    </div>
  ),
};

/** Percent, plain numbers and money, and your own words with `formatValue`. */
export const Formats: Story = {
  render: (args) => (
    <div style={{ display: "flex", flexWrap: "wrap", gap: "1.5rem", alignItems: "center" }}>
      <TrendValue {...args} value={12.5} />
      <TrendValue {...args} value={-38} format="number" />
      <TrendValue {...args} value={1250.5} format="currency" currency="EUR" />
      <TrendValue {...args} value={3} formatValue={(amount) => `${amount} points`} />
    </div>
  ),
};

/** An arrow, a plus or minus, or both. */
export const Signs: Story = {
  render: (args) => (
    <div style={{ display: "flex", flexWrap: "wrap", gap: "1.5rem", alignItems: "center" }}>
      <TrendValue {...args} sign="arrow" />
      <TrendValue {...args} sign="symbol" />
      <TrendValue {...args} sign="both" />
    </div>
  ),
};

/** `lowerIsBetter` is for costs and errors: down is green. */
export const LowerIsBetter: Story = {
  render: (args) => (
    <div style={{ display: "flex", flexWrap: "wrap", gap: "1.5rem", alignItems: "center" }}>
      <TrendValue {...args} value={-8} lowerIsBetter caption="errors since May" />
      <TrendValue {...args} value={8} lowerIsBetter caption="costs since May" />
    </div>
  ),
};

/** Text, and three kinds of label, from quiet to loud. */
export const Looks: Story = {
  render: (args) => (
    <div style={{ display: "flex", flexWrap: "wrap", gap: "1.5rem", alignItems: "center" }}>
      {(["text", "outline", "soft", "solid"] as const).map((variant) => (
        <TrendValue key={variant} {...args} variant={variant} />
      ))}
      {(["text", "outline", "soft", "solid"] as const).map((variant) => (
        <TrendValue key={variant} {...args} variant={variant} value={-4.2} />
      ))}
    </div>
  ),
};

/** On a tinted ground, and in three sizes. */
export const SoftAndSizes: Story = {
  render: (args) => (
    <div style={{ display: "flex", flexWrap: "wrap", gap: "1.5rem", alignItems: "center" }}>
      <TrendValue {...args} variant="soft" size="sm" />
      <TrendValue {...args} variant="soft" />
      <TrendValue {...args} variant="soft" size="lg" value={-4.2} />
    </div>
  ),
};

/** Right to left in the dark scheme. */
export const DarkRtl: Story = {
  args: { variant: "soft", caption: "since May" },
  globals: { scheme: "dark", direction: "rtl" },
};

/** The high contrast scheme. */
export const HighContrast: Story = {
  args: { variant: "soft", value: -4.2, caption: "since May" },
  globals: { scheme: "high-contrast" },
};
