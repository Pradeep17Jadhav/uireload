import type { Meta, StoryObj } from "@storybook/react";

import { FeatureList } from "uireload/components/feature-list";
import BoltOutlined from "uireload/icons/BoltOutlined";
import CloudOffOutlined from "uireload/icons/CloudOffOutlined";
import DevicesOutlined from "uireload/icons/DevicesOutlined";
import KeyboardOutlined from "uireload/icons/KeyboardOutlined";
import LockOutlined from "uireload/icons/LockOutlined";
import ShieldOutlined from "uireload/icons/ShieldOutlined";

const meta = {
  title: "Secondary components/FeatureList",
  component: FeatureList,
  args: {
    columns: 3,
    items: [
      {
        title: "Access by role",
        description: "Choose who can view, comment and edit in each project.",
        icon: <LockOutlined />,
      },
      {
        title: "Keyboard first",
        description: "Every action has a shortcut, and you can change them.",
        icon: <KeyboardOutlined />,
      },
      {
        title: "Changes sync later",
        description: "Keep editing without a connection. Your changes are sent when it returns.",
        icon: <CloudOffOutlined />,
      },
      {
        title: "Quick to open",
        description: "A project with thousands of tasks opens as fast as an empty one.",
        icon: <BoltOutlined />,
      },
      {
        title: "Full history",
        description: "See who changed what, and go back to any version.",
        icon: <ShieldOutlined />,
      },
      {
        title: "On every screen",
        description: "The same project on a phone, a tablet and a desktop.",
        icon: <DevicesOutlined />,
      },
    ],
  },
  argTypes: {
    titleAs: { control: false },
    layout: { control: "inline-radio", options: ["inline", "card"] },
    columns: { control: "inline-radio", options: [1, 2, 3, 4] },
    tone: {
      control: "inline-radio",
      options: ["primary", "secondary", "success", "warning", "danger", "info", "neutral"],
    },
  },
} satisfies Meta<typeof FeatureList>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Icon beside the text, with no frame. */
export const Default: Story = {};

/** `card` gives each point its own tile. Tiles in a row match in height. */
export const Cards: Story = {
  args: { layout: "card" },
};

/** A single column, for a sidebar or a sheet. */
export const OneColumn: Story = {
  args: { columns: 1 },
  render: (args) => (
    <div style={{ maxWidth: "24rem" }}>
      <FeatureList {...args} items={args.items.slice(0, 3)} />
    </div>
  ),
};

/** The tone colours the icons only. */
export const Tones: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "1.5rem" }}>
      {(["success", "warning", "neutral"] as const).map((tone) => (
        <FeatureList key={tone} {...args} items={args.items.slice(0, 3)} tone={tone} />
      ))}
    </div>
  ),
};

/** High contrast and right to left. */
export const HighContrastRtl: Story = {
  globals: { scheme: "high-contrast", direction: "rtl" },
};
