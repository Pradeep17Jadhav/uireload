import type { Meta, StoryObj } from "@storybook/react";

import { FormField } from "uireload/components/form-field";
import { Select } from "uireload/components/select";
import { Textbox } from "uireload/components/textbox";

const meta = {
  title: "Components/FormField",
  component: FormField,
  args: { label: "Email", helperText: "We never share it", required: false, invalid: false },
  argTypes: { layout: { control: "inline-radio", options: ["stacked", "inline"] } },
} satisfies Meta<typeof FormField>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: (args) => (
    <div style={{ maxWidth: "24rem", padding: "2rem" }}>
      <FormField {...args}>
        <Textbox type="email" fullWidth />
      </FormField>
    </div>
  ),
};

export const WithSelect: Story = {
  args: { label: "Status", helperText: "Shown on the card" },
  render: (args) => (
    <div style={{ maxWidth: "24rem", padding: "2rem" }}>
      <FormField {...args}>
        <Select
          fullWidth
          options={[
            { value: "a", label: "Active" },
            { value: "p", label: "Paused" },
          ]}
        />
      </FormField>
    </div>
  ),
};

export const CustomControl: Story = {
  args: { label: "Colour", helperText: "Any CSS colour" },
  render: (args) => (
    <div style={{ maxWidth: "24rem", padding: "2rem" }}>
      <FormField {...args}>{(field) => <input {...field} type="color" />}</FormField>
    </div>
  ),
};
