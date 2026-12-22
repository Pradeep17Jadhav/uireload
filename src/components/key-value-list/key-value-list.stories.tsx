import type { Meta, StoryObj } from "@storybook/react";

import { Chip } from "uireload/components/chip";
import { IconButton } from "uireload/components/icon-button";
import { KeyValueList } from "uireload/components/key-value-list";
import CalendarTodayOutlined from "uireload/icons/CalendarTodayOutlined";
import CopyOutlined from "uireload/icons/CopyOutlined";
import PersonOutlined from "uireload/icons/PersonOutlined";

const meta = {
  title: "Secondary components/KeyValueList",
  component: KeyValueList,
  args: {
    items: [
      { label: "Subtotal", value: "$1,240.00" },
      { label: "Discount", value: "-$40.00", tone: "success", description: "Spring sale" },
      { label: "Shipping", value: "$12.50" },
    ],
    total: { label: "Total", value: "$1,212.50" },
  },
  argTypes: {
    items: { control: false },
    total: { control: false },
    layout: { control: "inline-radio", options: ["between", "columns", "stacked"] },
    size: { control: "inline-radio", options: ["sm", "md", "lg"] },
  },
  decorators: [
    (Story) => (
      <div style={{ maxInlineSize: "28rem" }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof KeyValueList>;

export default meta;
type Story = StoryObj<typeof meta>;

/** An order summary, with the amounts lined up at the far end. */
export const Default: Story = {};

/** `layout="columns"` starts every value at the same place, for the details of one thing. */
export const Details: Story = {
  args: {
    layout: "columns",
    dividers: true,
    total: undefined,
    items: [
      { label: "Owner", value: "Asha Rao", icon: <PersonOutlined /> },
      { label: "Created", value: "15 March 2026", icon: <CalendarTodayOutlined /> },
      {
        label: "Account ID",
        value: "ac_8842",
        action: (
          <IconButton size="sm" variant="ghost" aria-label="Copy the account ID">
            <CopyOutlined />
          </IconButton>
        ),
      },
      { label: "Status", value: <Chip size="sm">Active</Chip> },
      { label: "Phone" },
    ],
  },
};

/** `layout="stacked"` in columns, for a wide panel. */
export const Stacked: Story = {
  args: { layout: "stacked", columns: 3, total: undefined },
};

/** The three sizes. */
export const Sizes: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "2rem" }}>
      <KeyValueList {...args} size="sm" />
      <KeyValueList {...args} size="md" />
      <KeyValueList {...args} size="lg" />
    </div>
  ),
};

/** Right to left in the high contrast scheme. */
export const HighContrastRtl: Story = {
  globals: { scheme: "high-contrast", direction: "rtl" },
};
