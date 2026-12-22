import type { Meta, StoryObj } from "@storybook/react";

import { PresetSlider } from "uireload/components/preset-slider";

const meta = {
  title: "Secondary components/PresetSlider",
  component: PresetSlider,
  args: {
    label: "Loan amount",
    min: 1000,
    max: 50000,
    step: 500,
    defaultValue: 10000,
    presets: [5000, 10000, 25000, 50000],
    format: { style: "currency", currency: "USD", maximumFractionDigits: 0 },
  },
  argTypes: {
    presets: { control: false },
    size: { control: "inline-radio", options: ["sm", "md", "lg"] },
  },
  decorators: [
    (Story) => (
      <div style={{ display: "grid", gap: "2rem", maxInlineSize: "32rem" }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof PresetSlider>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Drag, type, or press one of the ready amounts. */
export const Default: Story = {};

/** Names on the presets, a unit after the number, and help under the slider. */
export const NamedPresets: Story = {
  args: {
    label: "Term",
    min: 6,
    max: 60,
    step: 6,
    defaultValue: 24,
    format: undefined,
    endAdornment: "mo",
    helperText: "A longer term costs more in all.",
    presets: [
      { value: 12, label: "1 year" },
      { value: 24, label: "2 years" },
      { value: 60, label: "5 years" },
    ],
  },
};

/** Without the field, in small and large, and disabled. */
export const SizesAndStates: Story = {
  render: (args) => (
    <>
      <PresetSlider {...args} size="sm" label="Small" showInput={false} />
      <PresetSlider {...args} size="lg" label="Large" />
      <PresetSlider {...args} label="Disabled" disabled />
    </>
  ),
};

/** Right to left in the high contrast scheme. */
export const HighContrastRtl: Story = {
  globals: { scheme: "high-contrast", direction: "rtl" },
};
