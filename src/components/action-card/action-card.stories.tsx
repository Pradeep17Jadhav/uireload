import type { Meta, StoryObj } from "@storybook/react";

import { ActionCard, type ActionCardProps } from "uireload/components/action-card";
import { Chip } from "uireload/components/chip";
import BoltOutlined from "uireload/icons/BoltOutlined";
import ClockOutlined from "uireload/icons/ClockOutlined";
import LockOutlined from "uireload/icons/LockOutlined";

const meta = {
  title: "Secondary components/ActionCard",
  component: ActionCard,
  args: {
    title: "Read the setup guide",
    description: "Install it, pick a shortcut and dictate your first sentence.",
    href: "#guide",
    icon: <BoltOutlined />,
  },
  argTypes: {
    titleAs: { control: false },
    linkComponent: { control: false },
    orientation: { control: "inline-radio", options: ["horizontal", "vertical"] },
    tone: {
      control: "inline-radio",
      options: ["primary", "secondary", "success", "warning", "danger", "info", "neutral"],
    },
  },
} satisfies Meta<typeof ActionCard>;

export default meta;
type Story = StoryObj<typeof meta>;

const row = {
  display: "grid",
  gap: "1rem",
  gridTemplateColumns: "repeat(auto-fit, minmax(15rem, 1fr))",
};

const single = (args: ActionCardProps) => (
  <div style={{ maxWidth: "26rem" }}>
    <ActionCard {...args} />
  </div>
);

const several = (args: ActionCardProps) => (
  <div style={row}>
    <ActionCard {...args} />
    <ActionCard
      {...args}
      tone="success"
      icon={<LockOutlined />}
      title="Privacy"
      description="What is stored, where, and how to remove it."
    />
    <ActionCard
      {...args}
      tone="warning"
      icon={<ClockOutlined />}
      title="Release history"
      description="What changed in each version."
    />
  </div>
);

/** A card that leads to another page. The whole card is clickable. */
export const Default: Story = { render: single };

/** A row of cards matches in height. */
export const Row: Story = { render: several };

/** `vertical` puts the icon above the text. */
export const Vertical: Story = {
  args: { orientation: "vertical" },
  render: several,
};

/** Without `href` the card is a button: for opening a dialog, or starting something. */
export const AsButton: Story = {
  args: {
    href: undefined,
    title: "Start a new sheet",
    description: "Opens an empty sheet in this window.",
    onClick: () => {},
    arrow: false,
  },
  render: single,
};

/** More content sits under the description. */
export const WithContent: Story = {
  args: { children: <Chip size="sm">4 minute read</Chip> },
  render: single,
};

/** High contrast and right to left. */
export const HighContrastRtl: Story = {
  globals: { scheme: "high-contrast", direction: "rtl" },
};
