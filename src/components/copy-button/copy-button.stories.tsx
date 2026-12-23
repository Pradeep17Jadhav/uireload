import type { Meta, StoryObj } from "@storybook/react";

import { CopyButton } from "uireload/components/copy-button";

const meta = {
  title: "Secondary components/CopyButton",
  component: CopyButton,
  args: { value: "npm install uireload" },
  argTypes: {
    display: { control: "inline-radio", options: ["icon", "button", "field"] },
    size: { control: "inline-radio", options: ["sm", "md", "lg"] },
  },
} satisfies Meta<typeof CopyButton>;

export default meta;
type Story = StoryObj<typeof meta>;

/** An icon, to put beside what it copies. It shows a tick for two seconds. */
export const Default: Story = {};

/** `display="button"` has words too, for the main thing on a page. */
export const WithWords: Story = {
  args: { display: "button", label: "Copy link", value: "https://example.com/r/8f2k" },
};

/** `display="field"` shows the text itself, and cuts a long one short. */
export const Field: Story = {
  args: {
    display: "field",
    label: "Copy link",
    value: "https://example.com/reports/2026/march/sales-by-region?view=table&sort=desc",
  },
  render: (args) => (
    <div style={{ inlineSize: "20rem", maxInlineSize: "100%" }}>
      <CopyButton {...args} fullWidth />
    </div>
  ),
};

/** A function for `value` fetches the text when it is asked for. The button is busy until then. */
export const Fetched: Story = {
  args: {
    display: "button",
    label: "Copy key",
    value: () => new Promise((resolve) => setTimeout(() => resolve("sk-2407"), 1200)),
  },
};

/** The looks of `Button`, in every size. */
export const Variants: Story = {
  render: (args) => (
    <div style={{ display: "flex", flexWrap: "wrap", gap: "0.75rem", alignItems: "center" }}>
      <CopyButton {...args} display="button" variant="solid" tone="primary" size="sm" />
      <CopyButton {...args} display="button" variant="soft" tone="success" size="md" />
      <CopyButton {...args} display="button" variant="outline" tone="neutral" size="lg" />
      <CopyButton {...args} variant="outline" size="sm" />
      <CopyButton {...args} variant="soft" />
      <CopyButton {...args} variant="solid" size="lg" />
    </div>
  ),
};

/** Right to left in the dark scheme. */
export const DarkRtl: Story = {
  args: { display: "field" },
  globals: { scheme: "dark", direction: "rtl" },
};
