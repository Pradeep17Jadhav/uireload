import type { Meta, StoryObj } from "@storybook/react";

import { Button } from "uireload/components/button";
import { EmptyState } from "uireload/components/empty-state";
import InboxOutlined from "uireload/icons/InboxOutlined";
import Search from "uireload/icons/Search";

const meta = {
  title: "Secondary components/EmptyState",
  component: EmptyState,
  args: {
    icon: <InboxOutlined />,
    title: "No invoices yet",
    description: "Invoices you send will show up here, with who has paid and who has not.",
    actions: <Button variant="solid">New invoice</Button>,
  },
  argTypes: {
    actions: { control: false },
    icon: { control: false },
    media: { control: false },
    titleAs: { control: false },
    align: { control: "inline-radio", options: ["start", "center"] },
    layout: { control: "inline-radio", options: ["stacked", "inline"] },
    size: { control: "inline-radio", options: ["sm", "md", "lg"] },
    variant: { control: "inline-radio", options: ["ghost", "outline", "soft"] },
    tone: {
      control: "inline-radio",
      options: ["primary", "secondary", "success", "warning", "danger", "info", "neutral"],
    },
  },
} satisfies Meta<typeof EmptyState>;

export default meta;
type Story = StoryObj<typeof meta>;

/** What is missing, why, and one way out. */
export const Default: Story = {};

/** On the page, in a dashed frame and in a filled one. */
export const Variants: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "1rem" }}>
      {(["ghost", "outline", "soft"] as const).map((variant) => (
        <EmptyState key={variant} {...args} variant={variant} tone="primary" />
      ))}
    </div>
  ),
};

/** A search without results: `announce` reads it out, and `children` holds suggestions. */
export const NoResults: Story = {
  args: {
    announce: true,
    variant: "outline",
    icon: <Search />,
    title: "Nothing matches “invioce”",
    description: "Check the spelling, or try fewer words.",
    children: "Popular: invoices, payments, tax",
    actions: <Button>Clear search</Button>,
  },
};

/** `layout="inline"` for a short panel. */
export const Inline: Story = {
  args: { layout: "inline", size: "sm", variant: "soft" },
};

/** The three sizes. */
export const Sizes: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "1rem" }}>
      {(["sm", "md", "lg"] as const).map((size) => (
        <EmptyState key={size} {...args} size={size} variant="outline" />
      ))}
    </div>
  ),
};

/** Right to left in the high contrast scheme. */
export const HighContrastRtl: Story = {
  args: { variant: "outline", align: "start" },
  globals: { scheme: "high-contrast", direction: "rtl" },
};
