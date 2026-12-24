import type { Meta, StoryObj } from "@storybook/react";

import { Avatar } from "uireload/components/avatar";
import { Badge } from "uireload/components/badge";
import { IconButton } from "uireload/components/icon-button";
import NotificationsOutlined from "uireload/icons/NotificationsOutlined";

const TONES = ["primary", "secondary", "success", "warning", "danger", "info", "neutral"] as const;
const row = { alignItems: "center", display: "flex", flexWrap: "wrap", gap: "1.75rem" } as const;

const meta = {
  title: "Components/Badge",
  component: Badge,
  args: {
    content: 3,
    label: "3 unread notifications",
    children: (
      <IconButton aria-label="Notifications" variant="outline" tone="neutral">
        <NotificationsOutlined />
      </IconButton>
    ),
  },
  argTypes: {
    children: { control: false },
    size: { control: "inline-radio", options: ["sm", "md", "lg"] },
    variant: { control: "inline-radio", options: ["outline", "soft", "solid"] },
    tone: { control: "inline-radio", options: TONES },
    overlap: { control: "inline-radio", options: ["rectangular", "circular"] },
    placement: {
      control: "select",
      options: ["top-start", "top-end", "bottom-start", "bottom-end"],
    },
  },
} satisfies Meta<typeof Badge>;

export default meta;
type Story = StoryObj<typeof meta>;

/** A count on the corner of a button. */
export const Default: Story = {};

/** On its own, in every tone and variant. */
export const Standalone: Story = {
  render: () => (
    <div style={{ display: "grid", gap: "1rem" }}>
      {(["solid", "soft", "outline"] as const).map((variant) => (
        <div key={variant} style={{ ...row, gap: "0.75rem" }}>
          {TONES.map((tone) => (
            <Badge key={tone} content={12} tone={tone} variant={variant} />
          ))}
          <Badge content="New" variant={variant} tone="primary" />
        </div>
      ))}
    </div>
  ),
};

/** A number above `max` is cut, `0` is hidden unless `showZero` is set, and a dot carries no number. */
export const Counts: Story = {
  render: (args) => (
    <div style={row}>
      <Badge {...args} content={128} label="128 unread notifications" />
      <Badge {...args} content={1280} max={999} label="1280 unread notifications" />
      <Badge {...args} content={0} showZero tone="neutral" label="No unread notifications" />
      <Badge {...args} dot label="New notifications" />
      <Badge {...args} dot pulse tone="success" label="Live" />
    </div>
  ),
};

/** Every corner, and `overlap="circular"` for a round edge. */
export const Placement: Story = {
  render: () => (
    <div style={row}>
      {(["top-start", "top-end", "bottom-start", "bottom-end"] as const).map((placement) => (
        <Badge key={placement} content={4} placement={placement}>
          <Avatar initials="AR" variant="rounded" size="lg" />
        </Badge>
      ))}
      <Badge dot tone="success" overlap="circular" placement="bottom-end" label="Online">
        <Avatar initials="VS" size="lg" />
      </Badge>
    </div>
  ),
};

/** The three sizes. */
export const Sizes: Story = {
  render: (args) => (
    <div style={row}>
      {(["sm", "md", "lg"] as const).map((size) => (
        <Badge key={size} {...args} size={size} />
      ))}
    </div>
  ),
};

/** `shape` changes the corners: a pill, rounded or square. A dot follows it too. */
export const Shapes: Story = {
  render: () => (
    <div style={{ alignItems: "center", display: "flex", flexWrap: "wrap", gap: "1rem" }}>
      {(["pill", "rounded", "square"] as const).map((shape) => (
        <Badge key={shape} content="New" shape={shape} tone="primary" />
      ))}
      {(["pill", "rounded", "square"] as const).map((shape) => (
        <Badge key={shape} content={8} shape={shape} label="8 unread">
          <Avatar initials="AR" variant={shape === "pill" ? "circular" : shape} size="lg" />
        </Badge>
      ))}
      {(["pill", "square"] as const).map((shape) => (
        <Badge key={shape} dot shape={shape} tone="success" label="Active" />
      ))}
    </div>
  ),
};

/** Right to left in the high contrast scheme. */
export const HighContrastRtl: Story = {
  ...Counts,
  globals: { scheme: "high-contrast", direction: "rtl" },
};
