import { useState, type ReactNode } from "react";
import type { Meta, StoryObj } from "@storybook/react";

import { Button } from "uireload/components/button";
import { KeyValueList } from "uireload/components/key-value-list";
import { LoadingOverlay, type LoadingOverlayProps } from "uireload/components/loading-overlay";
import { Text } from "uireload/components/text";

const report: ReactNode = (
  <div style={{ padding: "1.25rem", display: "grid", gap: "0.75rem" }}>
    <Text variant="h5" as="h3">
      Sales in March
    </Text>
    <KeyValueList
      items={[
        { label: "North", value: "₹4,20,000" },
        { label: "South", value: "₹3,85,000" },
        { label: "West", value: "₹5,10,000" },
      ]}
    />
  </div>
);

function Page(args: LoadingOverlayProps) {
  const [loading, setLoading] = useState(false);
  return (
    <LoadingOverlay {...args} loading={loading} onCancel={() => setLoading(false)}>
      <Button onClick={() => setLoading(true)}>Import 214 files</Button>
    </LoadingOverlay>
  );
}

// The name "Show code" gives it: the button is only there to start it.
Page.displayName = "LoadingOverlay";

const meta = {
  title: "Components/LoadingOverlay",
  component: LoadingOverlay,
  args: { loading: true, children: report },
  argTypes: {
    backdrop: { control: "inline-radio", options: ["fade", "blur", "dim", "hide"] },
    indicator: {
      control: "select",
      options: [
        "spinner",
        "bar",
        "comet",
        "dual-ring",
        "segments",
        "orbit",
        "dots",
        "bars",
        "pulse",
        "ripple",
        "grid",
      ],
    },
    position: { control: "inline-radio", options: ["center", "start"] },
    size: { control: "inline-radio", options: ["sm", "md", "lg"] },
    children: { control: false },
  },
  decorators: [
    (Story) => (
      <div style={{ inlineSize: "24rem", maxInlineSize: "100%" }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof LoadingOverlay>;

export default meta;
type Story = StoryObj<typeof meta>;

/** What is loaded again stays in sight, pale, and cannot be used meanwhile. */
export const Default: Story = {};

/** `label` and `description` say what is going on, and how long it takes. */
export const WithWords: Story = {
  args: { label: "Counting March again", description: "About ten seconds", backdrop: "blur" },
};

/** `progress` shows how far it is, for work whose end is known. */
export const Progress: Story = {
  args: { progress: 64, label: "Uploading", panel: true, backdrop: "dim" },
};

/** `indicator="bar"` is a line along the top edge, for a table that is loaded often. */
export const Bar: Story = { args: { indicator: "bar" } };

/** `indicator="dots"`, on the ground of the page. */
export const Dots: Story = { args: { indicator: "dots", backdrop: "hide" } };

/** `fullPage` covers everything. Give it `onCancel` where the work can be stopped. */
export const FullPage: Story = {
  args: { label: "Importing", description: "Keep this window open.", fullPage: true },
  render: (args) => <Page {...args} />,
};

/** Right to left in the dark scheme. */
export const DarkRtl: Story = {
  args: { label: "Loading the report", panel: true },
  globals: { scheme: "dark", direction: "rtl" },
};
