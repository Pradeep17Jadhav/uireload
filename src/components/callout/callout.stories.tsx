import type { Meta, StoryObj } from "@storybook/react";

import { Callout } from "uireload/components/callout";
import { Link } from "uireload/components/link";
import BoltOutlined from "uireload/icons/BoltOutlined";

const column = { display: "grid", gap: "1rem", maxInlineSize: "36rem" } as const;

const meta = {
  title: "Secondary components/Callout",
  component: Callout,
  args: {
    title: "Good to know",
    children: "Exchange rates are taken from the day of the invoice, not from today.",
  },
  argTypes: {
    actions: { control: false },
    icon: { control: false },
    size: { control: "inline-radio", options: ["sm", "md", "lg"] },
    variant: { control: "inline-radio", options: ["soft", "outline", "line"] },
  },
  decorators: [
    (Story) => (
      <div style={column}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof Callout>;

export default meta;
type Story = StoryObj<typeof meta>;

/** A note with a title. */
export const Default: Story = {};

/** The tones that say how much it matters, each with its own icon. */
export const Tones: Story = {
  render: () => (
    <>
      <Callout tone="success" title="Tip">
        Press / to search from anywhere.
      </Callout>
      <Callout tone="warning" title="Back up first">
        The import replaces every invoice from this month.
      </Callout>
      <Callout tone="danger" title="This cannot be undone">
        Deleting a workspace removes its files as well.
      </Callout>
      <Callout tone="neutral">A plain aside, with no icon.</Callout>
    </>
  ),
};

/** An outline, and a line for the middle of an article. */
export const Variants: Story = {
  render: (args) => (
    <>
      <Callout {...args} variant="outline" />
      <Callout {...args} variant="line" />
    </>
  ),
};

/** Three sizes, an icon of its own, and a link under the text. */
export const SizesAndActions: Story = {
  render: (args) => (
    <>
      <Callout {...args} size="sm" />
      <Callout
        {...args}
        size="lg"
        tone="primary"
        icon={<BoltOutlined />}
        actions={<Link href="#rates">See the rates</Link>}
      />
    </>
  ),
};

/** Right to left in the high contrast scheme. */
export const HighContrastRtl: Story = {
  args: { variant: "line" },
  globals: { scheme: "high-contrast", direction: "rtl" },
};
