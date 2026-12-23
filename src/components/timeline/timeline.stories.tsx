import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react";

import { Avatar } from "uireload/components/avatar";
import { CheckList } from "uireload/components/check-list";
import { Chip } from "uireload/components/chip";
import { Timeline, type TimelineItem } from "uireload/components/timeline";
import CartOutlined from "uireload/icons/CartOutlined";
import CheckIcon from "uireload/icons/Check";
import CreditCardOutlined from "uireload/icons/CreditCardOutlined";
import HomeOutlined from "uireload/icons/HomeOutlined";
import TruckOutlined from "uireload/icons/TruckOutlined";

const meta = {
  title: "Secondary components/Timeline",
  component: Timeline,
  args: {
    label: "Order history",
    items: [
      {
        title: "Ordered",
        time: "12 March, 09:14",
        dateTime: "2026-03-12T09:14",
        icon: <CartOutlined />,
      },
      {
        title: "Paid",
        time: "12 March, 09:15",
        dateTime: "2026-03-12T09:15",
        description: "Visa ending in 4242",
        icon: <CreditCardOutlined />,
        tone: "success",
      },
      {
        title: "On its way",
        time: "14 March, 18:02",
        dateTime: "2026-03-14T18:02",
        description: "Left the warehouse in Pune",
        icon: <TruckOutlined />,
        state: "current",
      },
      { title: "Delivered", time: "16 March", icon: <HomeOutlined />, state: "upcoming" },
    ],
  },
  argTypes: {
    items: { control: false },
    layout: { control: "inline-radio", options: ["start", "split", "alternate"] },
    size: { control: "inline-radio", options: ["sm", "md", "lg"] },
  },
} satisfies Meta<typeof Timeline>;

export default meta;
type Story = StoryObj<typeof meta>;

/** What has happened, what is happening and what comes next. */
export const Default: Story = {};

/** A version history: a number beside each title, and the changes under it. */
export const Versions: Story = {
  args: {
    label: "Releases",
    layout: "split",
    titleAs: "h3",
    items: [
      {
        title: "Dark mode",
        badge: <Chip size="sm">2.4</Chip>,
        time: "15 March 2026",
        dateTime: "2026-03-15",
        content: <CheckList size="sm" items={["Follows the system", "Every chart redrawn"]} />,
      },
      {
        title: "Faster search",
        badge: <Chip size="sm">2.3</Chip>,
        time: "2 March 2026",
        dateTime: "2026-03-02",
        description: "Results appear while you type.",
      },
    ],
  },
};

/** `layout="alternate"` goes from side to side when there is width for it. */
export const Alternate: Story = { args: { layout: "alternate" } };

/** Plain dots in small type, and faces in place of markers. */
export const DotsAndMarkers: Story = {
  render: () => (
    <div style={{ display: "grid", gap: "2rem" }}>
      <Timeline
        size="sm"
        label="Log"
        items={[
          { title: "Backup finished", time: "02:14", tone: "success" },
          { title: "Backup failed", time: "Yesterday", tone: "danger" },
          { title: "Backup finished", time: "Monday", tone: "success" },
        ]}
      />
      <Timeline
        label="Activity"
        items={[
          {
            title: "Asha approved the budget",
            time: "1 hour ago",
            marker: <Avatar alt="" initials="AR" size="sm" tone="primary" />,
          },
          { title: "Checks passed", time: "2 hours ago", icon: <CheckIcon />, tone: "success" },
          {
            title: "Ben added a comment",
            time: "Yesterday",
            marker: <Avatar alt="" initials="BC" size="sm" tone="info" />,
          },
        ]}
      />
    </div>
  ),
};

/** Right to left in the high contrast scheme. */
export const HighContrastRtl: Story = {
  globals: { scheme: "high-contrast", direction: "rtl" },
};

const ACTIVITY: TimelineItem[] = [
  { title: "Asha closed the ticket", time: "16:20", dateTime: "2026-03-15T16:20" },
  { title: "Ben sent a new part", time: "11:05", dateTime: "2026-03-15T11:05" },
  { title: "Mia wrote a note", time: "17:45", dateTime: "2026-03-14T17:45" },
  { title: "Ben took over", time: "09:30", dateTime: "2026-03-14T09:30" },
  { title: "Zoe opened the ticket", time: "15:10", dateTime: "2026-03-12T15:10" },
];

/** `groupBy` puts a heading over each day, month or year. `onLoadMore` brings the ones before. */
export const Groups: Story = {
  args: { label: "Activity", items: ACTIVITY, groupBy: "day", locale: "en-GB" },
  render: function Groups(args) {
    const [count, setCount] = useState(3);
    const [loading, setLoading] = useState(false);
    const more = () => {
      setLoading(true);
      setTimeout(() => {
        setCount(ACTIVITY.length);
        setLoading(false);
      }, 900);
    };
    return (
      <Timeline
        {...args}
        items={ACTIVITY.slice(0, count)}
        loadingMore={loading}
        onLoadMore={count < ACTIVITY.length ? more : undefined}
      />
    );
  },
};

/** `orientation="horizontal"` puts the events side by side, and scrolls when they do not fit. */
export const Horizontal: Story = { args: { orientation: "horizontal" } };
