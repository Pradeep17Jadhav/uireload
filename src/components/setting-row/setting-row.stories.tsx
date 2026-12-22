import type { Meta, StoryObj } from "@storybook/react";

import { Button } from "uireload/components/button";
import { Chip } from "uireload/components/chip";
import { Select } from "uireload/components/select";
import { SettingRow } from "uireload/components/setting-row";
import { Switch } from "uireload/components/switch";
import { Textbox } from "uireload/components/textbox";
import LockOutlined from "uireload/icons/LockOutlined";
import MailOutlined from "uireload/icons/MailOutlined";
import NotificationsOutlined from "uireload/icons/NotificationsOutlined";

const meta = {
  title: "Secondary components/SettingRow",
  component: SettingRow,
  args: {
    label: "Weekly summary",
    description: "An email every Monday morning with what changed",
    children: <Switch defaultChecked />,
  },
  argTypes: {
    badge: { control: false },
    children: { control: false },
    icon: { control: false },
    layout: { control: "inline-radio", options: ["inline", "stacked"] },
    size: { control: "inline-radio", options: ["sm", "md", "lg"] },
  },
  decorators: [
    (Story) => (
      <div style={{ maxInlineSize: "40rem" }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof SettingRow>;

export default meta;
type Story = StoryObj<typeof meta>;

/** A name, what it does, and a switch. */
export const Default: Story = {};

/** A settings page, with different controls. The line under the last row is left out. */
export const Page: Story = {
  render: () => (
    <div>
      <SettingRow
        icon={<MailOutlined />}
        label="Weekly summary"
        description="An email every Monday morning"
      >
        <Switch defaultChecked />
      </SettingRow>
      <SettingRow
        icon={<NotificationsOutlined />}
        label="Remind me"
        description="Before a bill is due"
        badge={<Chip size="sm">New</Chip>}
      >
        <Select
          defaultValue="1"
          options={[
            { value: "1", label: "1 day before" },
            { value: "3", label: "3 days before" },
          ]}
        />
      </SettingRow>
      <SettingRow
        icon={<LockOutlined />}
        label="Password"
        description="Last changed three months ago"
      >
        <Button>Change</Button>
      </SettingRow>
    </div>
  ),
};

/** `layout="stacked"` gives a wide control its own line. */
export const Stacked: Story = {
  args: {
    layout: "stacked",
    label: "Public address",
    description: "Where people find your page",
    children: <Textbox defaultValue="https://example.com/acme" fullWidth />,
  },
};

/** With an error, and disabled. */
export const States: Story = {
  render: (args) => (
    <div>
      <SettingRow {...args} label="Currency" error="Choose a currency first">
        <Select options={[{ value: "inr", label: "Rupee" }]} />
      </SettingRow>
      <SettingRow {...args} disabled />
    </div>
  ),
};

/** Right to left in the high contrast scheme. */
export const HighContrastRtl: Story = {
  args: { icon: <MailOutlined /> },
  globals: { scheme: "high-contrast", direction: "rtl" },
};
