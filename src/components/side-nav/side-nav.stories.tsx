import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react";

import { Avatar } from "uireload/components/avatar";
import { Badge } from "uireload/components/badge";
import { SideNav, type SideNavEntry } from "uireload/components/side-nav";
import DashboardOutlined from "uireload/icons/DashboardOutlined";
import FolderOutlined from "uireload/icons/FolderOutlined";
import InboxOutlined from "uireload/icons/InboxOutlined";
import SettingsOutlined from "uireload/icons/SettingsOutlined";
import UsersOutlined from "uireload/icons/UsersOutlined";

const ITEMS: SideNavEntry[] = [
  { id: "dashboard", label: "Dashboard", icon: <DashboardOutlined /> },
  {
    id: "inbox",
    label: "Inbox",
    icon: <InboxOutlined />,
    badge: <Badge content={4} label="4 unread" />,
  },
  {
    type: "group",
    id: "work",
    label: "Work",
    items: [
      {
        id: "projects",
        label: "Projects",
        icon: <FolderOutlined />,
        items: [
          { id: "active", label: "Active" },
          {
            id: "archive",
            label: "Archive",
            items: [
              { id: "archive-2026", label: "2026" },
              { id: "archive-2025", label: "2025" },
            ],
          },
          { id: "templates", label: "Templates" },
        ],
      },
      { id: "people", label: "People", icon: <UsersOutlined /> },
    ],
  },
];

const FOOTER: SideNavEntry[] = [{ id: "settings", label: "Settings", icon: <SettingsOutlined /> }];

const meta = {
  title: "Components/SideNav",
  component: SideNav,
  args: { items: ITEMS, footerItems: FOOTER, current: "active", collapsible: true },
  argTypes: {
    items: { control: false },
    footerItems: { control: false },
    linkComponent: { control: false },
    size: { control: "inline-radio", options: ["sm", "md", "lg"] },
    variant: { control: "inline-radio", options: ["soft", "solid", "line"] },
    tone: {
      control: "inline-radio",
      options: ["primary", "secondary", "success", "warning", "danger", "info", "neutral"],
    },
  },
  render: function Render(args) {
    const [current, setCurrent] = useState(args.current);
    return (
      <div style={{ blockSize: "34rem" }}>
        <SideNav {...args} current={current} onNavigate={setCurrent} />
      </div>
    );
  },
} satisfies Meta<typeof SideNav>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Groups, nested items, a badge and a pinned item. The parents of the current item open by themselves. */
export const Default: Story = {};

/** Icons only. Items get a tooltip, and nested ones open beside the nav. */
export const Collapsed: Story = { args: { defaultCollapsed: true } };

/** The current item filled softly, strongly, or with a line. */
export const Variants: Story = {
  render: (args) => (
    <div style={{ blockSize: "28rem", display: "flex", flexWrap: "wrap", gap: "1rem" }}>
      {(["soft", "solid", "line"] as const).map((variant) => (
        <SideNav key={variant} {...args} label={variant} variant={variant} collapsible={false} />
      ))}
    </div>
  ),
};

/** A header and a footer that know whether the nav is collapsed. */
export const HeaderAndFooter: Story = {
  args: {
    header: (collapsed) => <strong>{collapsed ? "A" : "Acme Finance"}</strong>,
    footer: (collapsed) => (
      <div style={{ alignItems: "center", display: "flex", gap: "0.625rem" }}>
        <Avatar initials="AR" />
        {collapsed ? null : "Asha Rao"}
      </div>
    ),
  },
};

/** The three sizes. */
export const Sizes: Story = {
  render: (args) => (
    <div style={{ blockSize: "30rem", display: "flex", flexWrap: "wrap", gap: "1rem" }}>
      {(["sm", "md", "lg"] as const).map((size) => (
        <SideNav key={size} {...args} label={size} size={size} />
      ))}
    </div>
  ),
};

/** Right to left in the high contrast scheme. */
export const HighContrastRtl: Story = {
  globals: { scheme: "high-contrast", direction: "rtl" },
};
