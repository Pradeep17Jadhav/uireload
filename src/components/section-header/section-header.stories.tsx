import type { Meta, StoryObj } from "@storybook/react";

import { Button } from "uireload/components/button";
import { SectionHeader } from "uireload/components/section-header";

const meta = {
  title: "Secondary components/SectionHeader",
  component: SectionHeader,
  args: {
    eyebrow: "Planning",
    title: "Plan the week in one place, and see what is late at a glance",
    description: "Tasks, dates and owners stay together, for one person or a whole team.",
  },
  argTypes: {
    titleAs: { control: false },
    layout: { control: "inline-radio", options: ["stacked", "split"] },
    align: { control: "inline-radio", options: ["start", "center"] },
    size: { control: "inline-radio", options: ["sm", "md", "lg"] },
    tone: {
      control: "inline-radio",
      options: ["primary", "secondary", "success", "warning", "danger", "info", "neutral"],
    },
  },
} satisfies Meta<typeof SectionHeader>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Eyebrow, heading and description. */
export const Default: Story = {};

/** Centred, for the top of a marketing page. */
export const Centered: Story = {
  args: {
    align: "center",
    size: "lg",
    titleAs: "h1",
    actions: (
      <>
        <Button variant="solid" tone="primary">
          Create a project
        </Button>
        <Button variant="outline">See an example</Button>
      </>
    ),
  },
};

/** `split` puts the actions at the end of the row, and under the text on a narrow screen. */
export const Split: Story = {
  args: {
    layout: "split",
    eyebrow: undefined,
    title: "Recent orders",
    description: "Everything from the last 30 days.",
    size: "sm",
    actions: <Button size="sm">View all</Button>,
  },
};

/** Every size. The heading's rank does not change with it. */
export const Sizes: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "2.5rem" }}>
      {(["sm", "md", "lg"] as const).map((size) => (
        <SectionHeader key={size} {...args} size={size} />
      ))}
    </div>
  ),
};

/** High contrast and right to left. */
export const HighContrastRtl: Story = {
  globals: { scheme: "high-contrast", direction: "rtl" },
};
