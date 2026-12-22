import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react";

import { Avatar } from "uireload/components/avatar";
import { Button } from "uireload/components/button";
import { NotificationList } from "uireload/components/notification-list";
import CreditCardOutlined from "uireload/icons/CreditCardOutlined";
import FileDownloadOutlined from "uireload/icons/FileDownloadOutlined";
import WarningOutlined from "uireload/icons/WarningOutlined";

const meta = {
  title: "Secondary components/NotificationList",
  component: NotificationList,
  args: {
    items: [
      {
        id: "1",
        group: "Today",
        title: "Ben asked to join Finance",
        time: "5 minutes ago",
        media: <Avatar alt="" initials="BC" size="sm" tone="info" />,
        unread: true,
        actions: (
          <>
            <Button size="sm" variant="solid" tone="primary">
              Accept
            </Button>
            <Button size="sm">Decline</Button>
          </>
        ),
      },
      {
        id: "2",
        group: "Today",
        title: "Invoice 1042 was paid",
        description: "$1,240.00 from Acme Industries",
        time: "2 hours ago",
        icon: <CreditCardOutlined />,
        tone: "success",
        unread: true,
        href: "#invoice",
      },
      {
        id: "3",
        group: "Earlier",
        title: "A backup failed",
        description: "It will be tried again tonight.",
        time: "Yesterday",
        icon: <WarningOutlined />,
        tone: "danger",
        href: "#backup",
      },
      {
        id: "4",
        group: "Earlier",
        title: "Your export is ready",
        time: "Monday",
        icon: <FileDownloadOutlined />,
        href: "#export",
      },
    ],
  },
  argTypes: {
    items: { control: false },
    emptyState: { control: false },
    footer: { control: false },
    headerActions: { control: false },
    linkComponent: { control: false },
  },
  decorators: [
    (Story) => (
      <div style={{ maxInlineSize: "28rem" }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof NotificationList>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Read and unread, in groups, with something to do for one of them. */
export const Default: Story = {};

/** With the buttons that change the list. Dismiss a few, or mark them as read. */
export const Interactive: Story = {
  render: function Render(args) {
    const [items, setItems] = useState(args.items);
    return (
      <NotificationList
        {...args}
        items={items}
        onRead={(id) =>
          setItems(items.map((item) => (item.id === id ? { ...item, unread: false } : item)))
        }
        onReadAll={() => setItems(items.map((item) => ({ ...item, unread: false })))}
        onDismiss={(id) => setItems(items.filter((item) => item.id !== id))}
      />
    );
  },
};

/** `maxHeight` makes the list scroll between the heading and the footer. */
export const Scrolling: Story = {
  args: {
    maxHeight: 320,
    footer: (
      <Button variant="ghost" size="sm" fullWidth>
        See all
      </Button>
    ),
  },
};

/** Loading, and with nothing in it. */
export const LoadingAndEmpty: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "2rem" }}>
      <NotificationList {...args} loading />
      <NotificationList {...args} items={[]} title="Mentions" />
    </div>
  ),
};

/** Right to left in the high contrast scheme. */
export const HighContrastRtl: Story = {
  args: { onDismiss: () => undefined },
  globals: { scheme: "high-contrast", direction: "rtl" },
};
