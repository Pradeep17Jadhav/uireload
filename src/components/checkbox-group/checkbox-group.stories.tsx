import type { Meta, StoryObj } from "@storybook/react";

import { CheckboxGroup } from "uireload/components/checkbox-group";

const topics = [
  { value: "releases", label: "Releases", description: "About once a month" },
  { value: "events", label: "Events", description: "Near you, and online" },
  { value: "tips", label: "Tips", description: "One a week" },
  { value: "offers", label: "Offers", description: "Not in your country yet", disabled: true },
];

const meta = {
  title: "Components/CheckboxGroup",
  component: CheckboxGroup,
  args: { label: "Send me news about", options: topics, defaultValue: ["releases"] },
  argTypes: {
    variant: { control: "inline-radio", options: ["plain", "card", "chip"] },
    orientation: { control: "inline-radio", options: ["vertical", "horizontal"] },
    size: { control: "inline-radio", options: ["sm", "md", "lg"] },
  },
} satisfies Meta<typeof CheckboxGroup>;

export default meta;
type Story = StoryObj<typeof meta>;

/** One question with several answers, and one list of values for them all. */
export const Default: Story = {};

/** `variant="card"` gives each answer a box that can be pressed anywhere. Use it for a choice that needs explaining. */
export const Cards: Story = { args: { variant: "card", columns: 2 } };

/** `variant="chip"` is short, for filters above a list. */
export const Chips: Story = {
  args: {
    variant: "chip",
    orientation: "horizontal",
    label: "Size",
    options: ["XS", "S", "M", "L", "XL"].map((value) => ({ value, label: value })),
    defaultValue: ["M", "L"],
  },
};

/** `selectAll` adds a box for all of them. It is half checked while only some are. */
export const SelectAll: Story = { args: { selectAll: true } };

/** `maxSelected` turns the others off once that many are checked. Say so in `helperText`. */
export const AtMostTwo: Story = {
  args: { maxSelected: 2, helperText: "Choose up to two.", defaultValue: ["releases", "tips"] },
};

/** `invalid` with the reason in `helperText`, after someone tried to go on without an answer. */
export const Invalid: Story = {
  args: { required: true, invalid: true, defaultValue: [], helperText: "Choose at least one." },
};

/** Small, medium and large. */
export const Sizes: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "1.5rem" }}>
      {(["sm", "md", "lg"] as const).map((size) => (
        <CheckboxGroup {...args} key={size} size={size} label={size} orientation="horizontal" />
      ))}
    </div>
  ),
};

/** Right to left in the dark scheme. */
export const DarkRtl: Story = {
  args: { variant: "card", selectAll: true },
  globals: { scheme: "dark", direction: "rtl" },
};
