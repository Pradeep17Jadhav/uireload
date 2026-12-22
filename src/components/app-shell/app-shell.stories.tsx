import type { Meta, StoryObj } from "@storybook/react";

import { AppShell } from "uireload/components/app-shell";
import { Avatar } from "uireload/components/avatar";
import { PageHeader } from "uireload/components/page-header";
import { Text } from "uireload/components/text";
import DashboardOutlined from "uireload/icons/DashboardOutlined";
import InboxOutlined from "uireload/icons/InboxOutlined";
import SettingsOutlined from "uireload/icons/SettingsOutlined";
import UsersOutlined from "uireload/icons/UsersOutlined";

const meta = {
  title: "Secondary components/AppShell",
  component: AppShell,
  parameters: { layout: "fullscreen" },
  args: {
    height: "32rem",
    header: (
      <>
        <Text as="strong" style={{ flex: 1 }}>
          Acme
        </Text>
        <Avatar alt="Asha Rao" initials="AR" size="sm" />
      </>
    ),
    nav: {
      label: "Main",
      current: "dashboard",
      collapsible: true,
      items: [
        { id: "dashboard", label: "Dashboard", icon: <DashboardOutlined />, href: "#dashboard" },
        { id: "orders", label: "Orders", icon: <InboxOutlined />, href: "#orders", badge: 4 },
        { id: "people", label: "People", icon: <UsersOutlined />, href: "#people" },
      ],
      footerItems: [
        { id: "settings", label: "Settings", icon: <SettingsOutlined />, href: "#settings" },
      ],
    },
    children: (
      <>
        <PageHeader title="Dashboard" description="What happened since yesterday" size="sm" />
        {Array.from({ length: 6 }, (_, index) => (
          <Text key={index} gutterBottom>
            The page scrolls inside the frame, so the top bar and the sidebar stay where they are.
          </Text>
        ))}
      </>
    ),
  },
  argTypes: {
    aside: { control: false },
    children: { control: false },
    footer: { control: false },
    header: { control: false },
    nav: { control: false },
    sidebar: { control: false },
    collapseBelow: { control: "inline-radio", options: ["sm", "md", "lg", "xl"] },
    span: { control: "inline-radio", options: ["header", "sidebar"] },
  },
} satisfies Meta<typeof AppShell>;

export default meta;
type Story = StoryObj<typeof meta>;

/** A top bar, a sidebar and the page. Make the window narrow to turn the sidebar into a drawer. */
export const Default: Story = {};

/** `span="sidebar"` runs the sidebar up to the top. An aside and a footer frame the page. */
export const SidebarFirst: Story = {
  args: {
    span: "sidebar",
    aside: <Text>Select an order to see its details here.</Text>,
    footer: <Text tone="muted">All changes saved</Text>,
  },
};

/** `collapseBelow="xl"` shows the drawer on most screens. Open it with the button in the top bar. */
export const WithDrawer: Story = { args: { collapseBelow: "xl" } };

/** Right to left in the high contrast scheme. */
export const HighContrastRtl: Story = {
  globals: { scheme: "high-contrast", direction: "rtl" },
};
