import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react";

import { ColorPicker } from "uireload/components/color-picker";

const row = { alignItems: "flex-start", display: "flex", flexWrap: "wrap", gap: "1.5rem" } as const;
const swatches = [
  { value: "#4f46e5", label: "Indigo" },
  { value: "#0f766e", label: "Teal" },
  { value: "#15803d", label: "Green" },
  { value: "#fde68a", label: "Sand" },
  { value: "#b45309", label: "Amber" },
  { value: "#b91c1c", label: "Red" },
  { value: "#18181b", label: "Ink" },
];

const meta = {
  title: "Components/ColorPicker",
  component: ColorPicker,
  args: { label: "Brand color", defaultValue: "#4f46e5", swatches },
  argTypes: {
    swatches: { control: false },
    size: { control: "inline-radio", options: ["sm", "md", "lg"] },
  },
} satisfies Meta<typeof ColorPicker>;

export default meta;
type Story = StoryObj<typeof meta>;

/** A field that opens the panel. Drag, type a code, or press a swatch. */
export const Default: Story = {};

/** `inline` puts the panel in the page. `alpha` adds a bar for how see-through the colour is. */
export const Inline: Story = {
  args: { inline: true, alpha: true, defaultValue: "#4f46e580", clearable: true },
};

/** `changeDelay` is the least time between two reports during a drag. `0` reports every step. */
export const ChangeDelay: Story = {
  render: function ChangeDelayStory(args) {
    const [color, setColor] = useState<string | null>("#4f46e5");
    return (
      <ColorPicker
        {...args}
        changeDelay={500}
        value={color}
        onValueChange={setColor}
        helperText={`The page has ${color ?? "no color"}`}
      />
    );
  },
};

/** `swatchesOnly` for a fixed set of colours. */
export const SwatchesOnly: Story = { args: { inline: true, swatchesOnly: true } };

/** Three sizes, empty, wrong and disabled. */
export const SizesAndStates: Story = {
  render: (args) => (
    <div style={row}>
      <ColorPicker {...args} size="sm" label="Small" />
      <ColorPicker {...args} size="md" label="Medium" />
      <ColorPicker {...args} size="lg" label="Large" />
      <ColorPicker
        {...args}
        label="Empty"
        defaultValue={null}
        required
        invalid
        helperText="Choose a color"
      />
      <ColorPicker {...args} label="Disabled" disabled />
    </div>
  ),
};

/** Right to left in the high contrast scheme. */
export const HighContrastRtl: Story = {
  args: { inline: true, alpha: true },
  globals: { scheme: "high-contrast", direction: "rtl" },
};

/** `status` is for something that is not an error, with the reason in `helperText`. With `readOnly` the colour is shown, sent with the form, and not changed. */
export const StatusAndReadOnly: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "1rem" }}>
      <ColorPicker
        {...args}
        label="Text color"
        status="warning"
        helperText="Hard to read on white"
        defaultValue="#facc15"
      />
      <ColorPicker {...args} label="Logo color" readOnly helperText="Set by your organisation" />
      <ColorPicker {...args} label="As wide as its place" fullWidth />
    </div>
  ),
};
