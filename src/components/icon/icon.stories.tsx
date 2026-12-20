/**
 * Icon stories: the generic wrapper and createIcon.
 */

import type { Meta, StoryObj } from "@storybook/react";

import { Icon, createIcon } from "uireload/components/icon";

const Candles = createIcon(
  "Candles",
  <>
    <path
      d="M7 3.5v17M17 3.5v17"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
    />
    <rect x="4.5" y="7" width="5" height="9" rx="1" />
    <rect x="14.5" y="9.5" width="5" height="6" rx="1" />
  </>
);

const meta = {
  title: "Components/Icon",
  component: Icon,
  argTypes: {
    variant: { control: "inline-radio", options: ["filled", "outlined"] },
    size: { control: "inline-radio", options: ["sm", "md", "lg", "2rem", "3rem"] },
  },
  args: { variant: "outlined", size: "3rem" },
} satisfies Meta<typeof Icon>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: (args) => (
    <div style={{ display: "flex", gap: "1.5rem", alignItems: "center" }}>
      <Icon {...args}>
        <path d="M4 17 9.5 11.5l4 4L20 9" />
        <path d="M15 9h5v5" />
      </Icon>
      <Candles size={args.size} />
    </div>
  ),
};
