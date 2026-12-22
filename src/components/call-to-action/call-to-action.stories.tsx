import type { Meta, StoryObj } from "@storybook/react";

import { Button } from "uireload/components/button";
import { CallToAction } from "uireload/components/call-to-action";
import { CheckList } from "uireload/components/check-list";

const meta = {
  title: "Secondary components/CallToAction",
  component: CallToAction,
  args: {
    eyebrow: "Free for small teams",
    title: "Plan your next project with us",
    description: "Start with an example, and replace it with your own tasks.",
    actions: (
      <>
        <Button variant="solid" tone="primary">
          Get started
        </Button>
        <Button variant="ghost" tone="primary">
          Read the guide
        </Button>
      </>
    ),
  },
  argTypes: {
    titleAs: { control: false },
    layout: { control: "inline-radio", options: ["stacked", "split"] },
    variant: { control: "inline-radio", options: ["ghost", "outline", "soft", "solid"] },
    size: { control: "inline-radio", options: ["sm", "md", "lg"] },
    tone: {
      control: "inline-radio",
      options: ["primary", "secondary", "success", "warning", "danger", "info", "neutral"],
    },
  },
} satisfies Meta<typeof CallToAction>;

export default meta;
type Story = StoryObj<typeof meta>;

/** A soft band, centred. */
export const Default: Story = {};

/** `split` puts the actions at the end of the row. */
export const Split: Story = {
  args: { layout: "split", eyebrow: undefined, variant: "outline", size: "sm" },
};

/** Small print under the actions. */
export const WithFootnote: Story = {
  args: {
    size: "lg",
    footnote: (
      <CheckList
        orientation="horizontal"
        size="sm"
        items={["No set-up", "Unlimited viewers", "Export any time"]}
      />
    ),
  },
};

/** Every variant. On `solid`, use a button that stands out against the fill. */
export const Variants: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "1rem" }}>
      {(["ghost", "outline", "soft", "solid"] as const).map((variant) => (
        <CallToAction
          key={variant}
          {...args}
          variant={variant}
          title={variant}
          actions={<Button variant={variant === "solid" ? "soft" : "solid"}>Get started</Button>}
        />
      ))}
    </div>
  ),
};

/** High contrast and right to left. */
export const HighContrastRtl: Story = {
  globals: { scheme: "high-contrast", direction: "rtl" },
};
