import type { Meta, StoryObj } from "@storybook/react";

import { Badge } from "uireload/components/badge";
import { ThemeSwitch } from "uireload/components/theme-switch";
import { UserMenu } from "uireload/components/user-menu";
import CreditCardOutlined from "uireload/icons/CreditCardOutlined";
import PersonOutlined from "uireload/icons/PersonOutlined";
import SettingsOutlined from "uireload/icons/SettingsOutlined";

const meta = {
  title: "Secondary components/UserMenu",
  component: UserMenu,
  args: {
    user: { name: "Asha Rao", detail: "asha@example.com" },
    items: [
      { id: "profile", label: "Your profile", icon: <PersonOutlined />, href: "#profile" },
      { id: "settings", label: "Settings", icon: <SettingsOutlined />, href: "#settings" },
      {
        id: "billing",
        label: "Billing",
        description: "Pro plan",
        icon: <CreditCardOutlined />,
        badge: <Badge content={1} tone="danger" label="1 unpaid invoice" />,
      },
    ],
    onSignOut: () => undefined,
  },
  argTypes: {
    children: { control: false },
    items: { control: false },
    linkComponent: { control: false },
    user: { control: false },
    align: { control: "inline-radio", options: ["start", "end"] },
    size: { control: "inline-radio", options: ["sm", "md", "lg"] },
  },
  decorators: [
    (Story) => (
      <div style={{ display: "flex", justifyContent: "flex-end", minBlockSize: "24rem" }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof UserMenu>;

export default meta;
type Story = StoryObj<typeof meta>;

/** The picture alone, for the end of a top bar. */
export const Default: Story = {};

/** With the name in view, a control of your own in the panel, and small print. */
export const WithNameAndContent: Story = {
  args: {
    showName: true,
    defaultOpen: true,
    children: <ThemeSwitch storageKey="uireload-story-scheme" size="sm" />,
    footer: "Version 4.2.0",
  },
};

/** The three sizes. */
export const Sizes: Story = {
  render: (args) => (
    <div style={{ alignItems: "center", display: "flex", flexWrap: "wrap", gap: "1rem" }}>
      <UserMenu {...args} size="sm" showName />
      <UserMenu {...args} size="md" showName />
      <UserMenu {...args} size="lg" showName />
    </div>
  ),
};

/** Right to left in the high contrast scheme. */
export const HighContrastRtl: Story = {
  args: { showName: true, defaultOpen: true },
  globals: { scheme: "high-contrast", direction: "rtl" },
};
