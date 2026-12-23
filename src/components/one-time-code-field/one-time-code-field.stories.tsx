import type { Meta, StoryObj } from "@storybook/react";

import { OneTimeCodeField } from "uireload/components/one-time-code-field";

const meta = {
  title: "Components/OneTimeCodeField",
  component: OneTimeCodeField,
  args: { label: "Code", helperText: "We sent it to the phone ending in 42." },
  argTypes: {
    variant: { control: "inline-radio", options: ["outline", "filled", "underline"] },
    size: { control: "inline-radio", options: ["sm", "md", "lg"] },
  },
} satisfies Meta<typeof OneTimeCodeField>;

export default meta;
type Story = StoryObj<typeof meta>;

/** A box for each of six digits. A code can be pasted whole, and a phone fills it in from the message. */
export const Default: Story = { args: { defaultValue: "24" } };

/** `groups` puts a sign between the parts, as the code is written in the message. */
export const Groups: Story = { args: { groups: [3, 3], defaultValue: "2407" } };

/** `mask` hides what is typed, for a PIN. */
export const Pin: Story = {
  args: { label: "PIN", length: 4, mask: true, defaultValue: "24", helperText: undefined },
};

/** `allowed="letters-and-digits"` with `uppercase`, for an invitation or a licence. */
export const Letters: Story = {
  args: {
    label: "Invitation",
    length: 8,
    groups: [4, 4],
    allowed: "letters-and-digits",
    uppercase: true,
    defaultValue: "UIR24",
    helperText: undefined,
  },
};

/** Boxes with a line, filled, and with a line below only. */
export const Variants: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "1.5rem" }}>
      {(["outline", "filled", "underline"] as const).map((variant) => (
        <OneTimeCodeField
          {...args}
          key={variant}
          variant={variant}
          label={variant}
          helperText={undefined}
          defaultValue="240"
        />
      ))}
    </div>
  ),
};

/** Small, medium and large. */
export const Sizes: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "1.5rem" }}>
      {(["sm", "md", "lg"] as const).map((size) => (
        <OneTimeCodeField
          {...args}
          key={size}
          size={size}
          label={size}
          helperText={undefined}
          defaultValue="240"
        />
      ))}
    </div>
  ),
};

/** `invalid` with the reason in `helperText`, and `status` for a code that was right. */
export const Results: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "1.5rem" }}>
      <OneTimeCodeField
        {...args}
        defaultValue="240719"
        invalid
        helperText="That code is not right."
      />
      <OneTimeCodeField {...args} defaultValue="240718" status="success" helperText="That is it." />
      <OneTimeCodeField {...args} defaultValue="240718" disabled helperText={undefined} />
    </div>
  ),
};

/** Right to left in the dark scheme. The code still reads from left to right. */
export const DarkRtl: Story = {
  args: { groups: [3, 3], defaultValue: "2407" },
  globals: { scheme: "dark", direction: "rtl" },
};
