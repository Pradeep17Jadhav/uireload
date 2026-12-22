import type { Meta, StoryObj } from "@storybook/react";

import { StatGroup } from "uireload/components/stat-group";
import { Text } from "uireload/components/text";
import { Tile } from "uireload/components/tile";
import BoltOutlined from "uireload/icons/BoltOutlined";
import CloudOutlined from "uireload/icons/CloudOutlined";
import LockOutlined from "uireload/icons/LockOutlined";

const meta = {
  title: "Secondary components/StatGroup",
  component: StatGroup,
  args: {
    items: [
      { value: "18", label: "built-in tools" },
      { value: "2", label: "ways to dictate" },
      { value: "0", label: "accounts required" },
      { value: "100%", label: "on your computer" },
    ],
  },
  argTypes: {
    layout: { control: "inline-radio", options: ["joined", "plain"] },
    align: { control: "inline-radio", options: ["start", "center"] },
    columns: { control: "inline-radio", options: [1, 2, 3, 4] },
    size: { control: "inline-radio", options: ["sm", "md", "lg"] },
    tone: {
      control: "inline-radio",
      options: ["primary", "secondary", "success", "warning", "danger", "info", "neutral"],
    },
  },
} satisfies Meta<typeof StatGroup>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Four figures in one frame. */
export const Default: Story = {};

/** Icons sit before the figure, and a description under the label. */
export const WithIcons: Story = {
  args: {
    align: "start",
    tone: "primary",
    items: [
      { value: "120 ms", label: "Response", description: "Median", icon: <BoltOutlined /> },
      { value: "99.98%", label: "Uptime", description: "Last 90 days", icon: <CloudOutlined /> },
      { value: "0", label: "Open incidents", description: "Since March", icon: <LockOutlined /> },
    ],
  },
};

/** `plain` has no frame, for a strip inside another surface. */
export const Plain: Story = {
  args: { layout: "plain", align: "start", size: "sm" },
  render: (args) => (
    <Tile>
      <Text variant="h4" gutterBottom>
        This week
      </Text>
      <StatGroup {...args} />
    </Tile>
  ),
};

/** Every size. */
export const Sizes: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "1rem" }}>
      {(["sm", "md", "lg"] as const).map((size) => (
        <StatGroup key={size} {...args} size={size} />
      ))}
    </div>
  ),
};

/** The strip follows its own width: two columns here, with the odd last figure on a row of its own. */
export const Narrow: Story = {
  args: {
    items: [
      { value: "₹12.4L", label: "Invested" },
      { value: "₹15.1L", label: "Current value" },
      { value: "21.8%", label: "Return" },
    ],
  },
  render: (args) => (
    <div style={{ maxWidth: "22rem" }}>
      <StatGroup {...args} />
    </div>
  ),
};

/** High contrast and right to left. */
export const HighContrastRtl: Story = {
  globals: { scheme: "high-contrast", direction: "rtl" },
};
