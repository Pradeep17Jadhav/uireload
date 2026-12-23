import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react";

import { RecordCard } from "uireload/components/record-card";
import { Avatar } from "uireload/components/avatar";
import { Button } from "uireload/components/button";
import { Chip } from "uireload/components/chip";
import { IconButton } from "uireload/components/icon-button";
import { Meter } from "uireload/components/meter";
import MoreVert from "uireload/icons/MoreVert";

const meta = {
  title: "Secondary components/RecordCard",
  component: RecordCard,
  args: {
    title: "Everyday account",
    subtitle: "Ends in 4821",
    value: "€3,240.50",
    valueLabel: "Balance",
    items: [
      { label: "Opened", value: "12 Mar 2024" },
      { label: "Interest", value: "1.2%" },
    ],
  },
  decorators: [
    (Story) => (
      <div style={{ maxInlineSize: "24rem" }}>
        <Story />
      </div>
    ),
  ],
  argTypes: {
    size: { control: "inline-radio", options: ["sm", "md", "lg"] },
    tone: {
      control: "select",
      options: ["primary", "secondary", "success", "warning", "danger", "info", "neutral"],
    },
    columns: { control: "inline-radio", options: [1, 2, 3, 4] },
  },
} satisfies Meta<typeof RecordCard>;

export default meta;
type Story = StoryObj<typeof meta>;

/** A name, the figure that matters, and facts. */
export const Default: Story = {};

/** A picture, a state, a menu button, more content and a footer. */
export const Full: Story = {
  args: {
    leading: <Avatar initials="EA" />,
    status: (
      <Chip size="sm" tone="success">
        Active
      </Chip>
    ),
    actions: (
      <IconButton aria-label="More" size="sm" variant="ghost" tone="neutral">
        <MoreVert />
      </IconButton>
    ),
    children: <Meter label="Spent this month" value={64} size="sm" formatValue={(v) => `${v}%`} />,
    footer: (
      <Button size="sm" variant="outline">
        Send money
      </Button>
    ),
  },
};

/** `href` or `onClick` makes the whole card one target. The controls in it keep working. */
export const Clickable: Story = {
  args: {
    href: "#account",
    tone: "primary",
    actions: (
      <IconButton aria-label="More" size="sm" variant="ghost" tone="neutral">
        <MoreVert />
      </IconButton>
    ),
  },
};

/** `selected` adds a checkbox. */
export const Selectable: Story = {
  render: function Render(args) {
    const [selected, setSelected] = useState(true);
    return <RecordCard {...args} selected={selected} onSelectedChange={setSelected} />;
  },
};

/** While it loads it keeps its shape. */
export const Loading: Story = { args: { loading: true } };

/** Right to left in the dark scheme. */
export const DarkRtl: Story = {
  args: { tone: "primary", selected: true },
  globals: { scheme: "dark", direction: "rtl" },
};

/** The high contrast scheme. */
export const HighContrast: Story = {
  args: { tone: "primary", selected: true, href: "#account" },
  globals: { scheme: "high-contrast" },
};
