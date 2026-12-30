import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react";

import { BottomNav } from "uireload/components/bottom-nav";
import { Drawer } from "uireload/components/drawer";
import HomeFilled from "uireload/icons/HomeFilled";
import HomeOutlined from "uireload/icons/HomeOutlined";
import InboxFilled from "uireload/icons/InboxFilled";
import InboxOutlined from "uireload/icons/InboxOutlined";
import PersonFilled from "uireload/icons/PersonFilled";
import PersonOutlined from "uireload/icons/PersonOutlined";
import Menu from "uireload/icons/Menu";
import SearchIcon from "uireload/icons/Search";

const meta = {
  title: "Components/BottomNav",
  component: BottomNav,
  args: {
    position: "static",
    defaultCurrent: "home",
    items: [
      { id: "home", label: "Home", icon: <HomeOutlined />, currentIcon: <HomeFilled /> },
      { id: "search", label: "Search", icon: <SearchIcon /> },
      {
        id: "inbox",
        label: "Inbox",
        icon: <InboxOutlined />,
        currentIcon: <InboxFilled />,
        badge: 3,
        badgeLabel: "3 unread",
      },
      {
        id: "you",
        label: "You",
        icon: <PersonOutlined />,
        currentIcon: <PersonFilled />,
        badge: true,
        badgeLabel: "something new",
      },
    ],
  },
  argTypes: {
    items: { control: false },
    linkComponent: { control: false },
    labels: { control: "inline-radio", options: ["always", "current", "never"] },
    position: { control: "inline-radio", options: ["fixed", "sticky", "static"] },
  },
  decorators: [
    (Story) => (
      <div style={{ maxInlineSize: "24rem" }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof BottomNav>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Four places, with a number and a dot on two of them. */
export const Default: Story = {};

/** Names only for the current place, or for none of them. They are still read out. */
export const Labels: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "1.5rem" }}>
      <BottomNav {...args} label="Current only" labels="current" />
      <BottomNav {...args} label="No names" labels="never" />
    </div>
  ),
};

/** `inline` puts the icon beside the name, for a phone on its side or a tablet. */
export const Inline: Story = {
  args: { inline: true, tone: "success" },
  decorators: [
    (Story) => (
      <div style={{ inlineSize: "min(40rem, 80vw)" }}>
        <Story />
      </div>
    ),
  ],
};

/** Right to left in the high contrast scheme. */
export const HighContrastRtl: Story = {
  globals: { scheme: "high-contrast", direction: "rtl" },
};

/** An item with `onSelect` does something and leads nowhere, such as "More" that opens a `Drawer` with the other places. */
export const MoreAction: Story = {
  render: function Render(args) {
    const [open, setOpen] = useState(false);
    return (
      <>
        <BottomNav
          {...args}
          items={[
            ...args.items.slice(0, 3),
            {
              id: "more",
              label: "More",
              icon: <Menu />,
              expanded: open,
              onSelect: () => setOpen(true),
            },
          ]}
        />
        <Drawer modal open={open} onClose={() => setOpen(false)} placement="block-end" title="More">
          Settings, help and the rest
        </Drawer>
      </>
    );
  },
};

/** `variant` marks the current place with a tint, a full colour, or a line at the top of the bar. */
export const Looks: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "var(--uir-space-lg)" }}>
      {(["soft", "solid", "line"] as const).map((variant) => (
        <BottomNav key={variant} {...args} label={variant} position="static" variant={variant} />
      ))}
    </div>
  ),
};
