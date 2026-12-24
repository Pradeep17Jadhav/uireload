import type { Meta, StoryObj } from "@storybook/react";

import { SplitButton } from "uireload/components/split-button";
import DownloadIcon from "uireload/icons/Download";

const VARIANTS = ["ghost", "outline", "soft", "solid"] as const;

const meta = {
  title: "Components/SplitButton",
  component: SplitButton,
  args: {
    children: "Save",
    variant: "solid",
    tone: "primary",
    items: [
      { id: "draft", label: "Save as draft" },
      { id: "close", label: "Save and close" },
      { type: "separator" },
      { id: "template", label: "Save as a template", description: "Everyone can reuse it" },
    ],
  },
  argTypes: {
    items: { control: false },
    startIcon: { control: false },
    placement: { control: "inline-radio", options: ["top", "bottom", "start", "end"] },
    size: { control: "inline-radio", options: ["sm", "md", "lg"] },
    variant: { control: "inline-radio", options: VARIANTS },
    tone: {
      control: "select",
      options: ["primary", "secondary", "success", "warning", "danger", "info", "neutral"],
    },
  },
} satisfies Meta<typeof SplitButton>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Press the text to save, or the arrow for another way to do it. */
export const Default: Story = {};

/** The same four looks as `Button`. */
export const Variants: Story = {
  render: (args) => (
    <div style={{ display: "flex", flexWrap: "wrap", gap: "1rem" }}>
      {VARIANTS.map((variant) => (
        <SplitButton key={variant} {...args} variant={variant} menuLabel={`More ${variant}`} />
      ))}
    </div>
  ),
};

/** Three sizes, with an icon. */
export const Sizes: Story = {
  render: (args) => (
    <div style={{ alignItems: "center", display: "flex", flexWrap: "wrap", gap: "1rem" }}>
      {(["sm", "md", "lg"] as const).map((size) => (
        <SplitButton
          key={size}
          {...args}
          variant="outline"
          tone="neutral"
          size={size}
          startIcon={<DownloadIcon />}
          menuLabel={`Other formats, ${size}`}
        >
          Download
        </SplitButton>
      ))}
    </div>
  ),
};

/** Loading locks both halves. `menuDisabled` locks only the arrow. */
export const LoadingAndDisabled: Story = {
  render: (args) => (
    <div style={{ display: "flex", flexWrap: "wrap", gap: "1rem" }}>
      <SplitButton {...args} loading />
      <SplitButton {...args} menuDisabled />
      <SplitButton {...args} disabled />
    </div>
  ),
};

/** `shape` changes the outer corners of the two buttons. */
export const Shapes: Story = {
  render: (args) => (
    <div style={{ alignItems: "center", display: "flex", flexWrap: "wrap", gap: "1rem" }}>
      <SplitButton {...args} shape="rounded" />
      <SplitButton {...args} shape="pill" />
      <SplitButton {...args} shape="square" />
    </div>
  ),
};

/** Right to left in the high contrast scheme. */
export const HighContrastRtl: Story = {
  globals: { scheme: "high-contrast", direction: "rtl" },
};
