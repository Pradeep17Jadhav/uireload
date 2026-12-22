import type { Meta, StoryObj } from "@storybook/react";

import { CheckList } from "uireload/components/check-list";
import HeartOutlined from "uireload/icons/HeartOutlined";

const meta = {
  title: "Secondary components/CheckList",
  component: CheckList,
  args: {
    items: [
      "Unlimited dictation",
      "All 18 tools",
      "Two devices",
      "Every update for as long as you use it",
    ],
  },
  argTypes: {
    orientation: { control: "inline-radio", options: ["vertical", "horizontal"] },
    columns: { control: "inline-radio", options: [1, 2, 3] },
    size: { control: "inline-radio", options: ["sm", "md", "lg"] },
    tone: {
      control: "inline-radio",
      options: ["primary", "secondary", "success", "warning", "danger", "info", "neutral"],
    },
  },
} satisfies Meta<typeof CheckList>;

export default meta;
type Story = StoryObj<typeof meta>;

/** One line each. */
export const Default: Story = {};

/** Two columns, with a second line on some items. */
export const WithDescriptions: Story = {
  args: {
    columns: 2,
    items: [
      { content: "Runs offline", description: "No connection after the first download." },
      { content: "No account", description: "Nothing to sign up for." },
      { content: "Export your history", description: "As plain text or a spreadsheet." },
      { content: "Email support", description: "A reply within two working days." },
    ],
  },
};

/** `horizontal` runs the items along one line that wraps, for the small print under a button. */
export const Horizontal: Story = {
  args: {
    orientation: "horizontal",
    size: "sm",
    items: ["No card needed", "Cancel any time", "30-day refund"],
  },
};

/** Another icon and tone. */
export const CustomIcon: Story = {
  args: { icon: <HeartOutlined />, tone: "danger" },
};

/** High contrast and right to left. */
export const HighContrastRtl: Story = {
  globals: { scheme: "high-contrast", direction: "rtl" },
};
