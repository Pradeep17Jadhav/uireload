import type { Meta, StoryObj } from "@storybook/react";

import { Avatar } from "uireload/components/avatar";
import { Button } from "uireload/components/button";
import { Chip } from "uireload/components/chip";
import { PageHeader } from "uireload/components/page-header";
import { TabBar } from "uireload/components/tab-bar";

const meta = {
  title: "Secondary components/PageHeader",
  component: PageHeader,
  args: {
    title: "Order 1042",
    breadcrumbs: [
      { id: "home", label: "Home", href: "#home" },
      { id: "orders", label: "Orders", href: "#orders" },
      { id: "1042", label: "Order 1042" },
    ],
    status: (
      <Chip size="sm" tone="success">
        Paid
      </Chip>
    ),
    description: "Placed on 15 March 2026 by Asha Rao",
    actions: (
      <>
        <Button>Print</Button>
        <Button variant="solid" tone="primary">
          Refund
        </Button>
      </>
    ),
  },
  argTypes: {
    actions: { control: false },
    breadcrumbs: { control: false },
    linkComponent: { control: false },
    media: { control: false },
    status: { control: false },
    size: { control: "inline-radio", options: ["sm", "md", "lg"] },
  },
} satisfies Meta<typeof PageHeader>;

export default meta;
type Story = StoryObj<typeof meta>;

/** The path, the title with its status, and what can be done. */
export const Default: Story = {};

/** An arrow back in place of the path, for a page that opens from a list. */
export const WithBack: Story = {
  args: {
    breadcrumbs: undefined,
    back: { href: "#orders", label: "Back to orders" },
    divider: true,
  },
};

/** A picture, small facts and tabs, for the page of a person or a project. */
export const Profile: Story = {
  args: {
    title: "Asha Rao",
    breadcrumbs: undefined,
    media: <Avatar alt="" initials="AR" tone="primary" size="xl" />,
    status: <Chip size="sm">Admin</Chip>,
    description: "Head of Finance",
    meta: (
      <>
        <span>Bengaluru</span>
        <span>Joined in 2021</span>
      </>
    ),
    actions: <Button>Message</Button>,
    children: (
      <TabBar
        label="Profile"
        items={[
          { value: "overview", label: "Overview" },
          { value: "activity", label: "Activity" },
          { value: "access", label: "Access" },
        ]}
      />
    ),
  },
};

/** The three sizes. */
export const Sizes: Story = {
  args: { breadcrumbs: undefined, titleAs: "h2", divider: true },
  render: (args) => (
    <div>
      <PageHeader {...args} size="sm" title="Small" />
      <PageHeader {...args} size="md" title="Medium" />
      <PageHeader {...args} size="lg" title="Large" />
    </div>
  ),
};

/** Right to left in the high contrast scheme. */
export const HighContrastRtl: Story = {
  args: { back: { href: "#orders" } },
  globals: { scheme: "high-contrast", direction: "rtl" },
};
