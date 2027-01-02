import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react";

import { NumberField } from "uireload/components/number-field";

const meta = {
  title: "Components/NumberField",
  component: NumberField,
  args: { label: "Quantity", defaultValue: 2, min: 0, max: 20 },
  argTypes: {
    align: { control: "inline-radio", options: ["start", "center", "end"] },
    controls: { control: "inline-radio", options: ["stacked", "split", "none"] },
    size: { control: "inline-radio", options: ["sm", "md", "lg"] },
    tone: {
      control: "inline-radio",
      options: ["primary", "secondary", "success", "warning", "danger", "info", "neutral"],
    },
  },
} satisfies Meta<typeof NumberField>;

export default meta;
type Story = StoryObj<typeof meta>;

const row = { alignItems: "start", display: "flex", flexWrap: "wrap", gap: "1rem" } as const;

/** Type, press the buttons, or use the arrow keys. Hold a button to repeat. */
export const Default: Story = {};

/** Buttons at the end, on both sides, or none. */
export const Controls: Story = {
  render: (args) => (
    <div style={row}>
      <NumberField {...args} label="Stacked" />
      <NumberField {...args} label="Split" controls="split" align="center" />
      <NumberField {...args} label="None" controls="none" />
    </div>
  ),
};

/** Money, percentages and units, written the way a locale writes them. */
export const Formats: Story = {
  render: () => (
    <div style={row}>
      <NumberField
        label="Budget"
        defaultValue={1250000}
        min={0}
        step={500}
        locale="en-IN"
        format={{ style: "currency", currency: "INR", maximumFractionDigits: 0 }}
      />
      <NumberField
        label="Preis"
        defaultValue={1234.5}
        step={0.5}
        locale="de-DE"
        format={{ style: "currency", currency: "EUR" }}
      />
      <NumberField
        label="Discount"
        defaultValue={0.15}
        min={0}
        max={1}
        step={0.05}
        locale="en"
        format={{ style: "percent" }}
      />
      <NumberField
        label="Weight"
        defaultValue={72.5}
        step={0.5}
        locale="en"
        format={{ style: "unit", unit: "kilogram" }}
      />
    </div>
  ),
};

/** With `clamp={false}` a number out of range stays, and the field says what is wrong. */
export const Limits: Story = {
  render: () => (
    <div style={row}>
      <NumberField label="Kept in range" defaultValue={5} min={1} max={10} helperText="1 to 10" />
      <NumberField label="Checked" defaultValue={14} min={1} max={10} clamp={false} />
      <NumberField label="Steps of 5" defaultValue={10} step={5} snapToStep min={0} />
    </div>
  ),
};

/** Controlled. `null` is an empty field. */
export const Controlled: Story = {
  render: function Render(args) {
    const [value, setValue] = useState<number | null>(3);
    return (
      <NumberField
        {...args}
        value={value}
        onValueChange={setValue}
        helperText={value === null ? "Nothing entered" : `Total ₹${value * 120}`}
      />
    );
  },
};

/** The three sizes, disabled and read only. */
export const SizesAndStates: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "1rem" }}>
      {(["stacked", "split"] as const).map((controls) => (
        <div key={controls} style={row}>
          {(["sm", "md", "lg"] as const).map((size) => (
            <NumberField key={size} {...args} label={size} size={size} controls={controls} />
          ))}
        </div>
      ))}
      <div style={row}>
        <NumberField {...args} label="Disabled" disabled />
        <NumberField {...args} label="Read only" readOnly />
        <NumberField {...args} label="Invalid" invalid required helperText="Not in stock" />
      </div>
    </div>
  ),
};

/** Right to left in the high contrast scheme. */
export const HighContrastRtl: Story = {
  ...Controls,
  globals: { scheme: "high-contrast", direction: "rtl" },
};

/** The label rests in the box until there is a value, beside fields that do the same. */
export const FloatingLabel: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "1.25rem", maxWidth: "20rem" }}>
      <NumberField {...args} label="Quantity" floatingLabel fullWidth defaultValue={2} />
      <NumberField {...args} label="Empty" floatingLabel fullWidth defaultValue={null} />
    </div>
  ),
};
