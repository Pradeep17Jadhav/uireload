import type { Meta, StoryObj } from "@storybook/react";

import { BottomNav } from "uireload/components/bottom-nav";
import HomeFilled from "uireload/icons/HomeFilled";
import HomeOutlined from "uireload/icons/HomeOutlined";
import InboxFilled from "uireload/icons/InboxFilled";
import InboxOutlined from "uireload/icons/InboxOutlined";
import PersonFilled from "uireload/icons/PersonFilled";
import PersonOutlined from "uireload/icons/PersonOutlined";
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
      <div style={{ inlineSize: "min(40rem, 90vw)" }}>
        <Story />
      </div>
    ),
  ],
};

/** Right to left in the high contrast scheme. */
export const HighContrastRtl: Story = {
  globals: { scheme: "high-contrast", direction: "rtl" },
};
