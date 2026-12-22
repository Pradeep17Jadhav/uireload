import type { Meta, StoryObj } from "@storybook/react";

import { ProgressRing } from "uireload/components/progress-ring";
import { Text } from "uireload/components/text";
import CheckCircleFilled from "uireload/icons/CheckCircleFilled";

const row = { alignItems: "center", display: "flex", flexWrap: "wrap", gap: "1.5rem" } as const;
const TONES = ["primary", "secondary", "success", "warning", "danger", "info", "neutral"] as const;

const meta = {
  title: "Components/ProgressRing",
  component: ProgressRing,
  args: { label: "Storage used", value: 72, showValue: true },
  argTypes: {
    value: { control: { type: "range", min: 0, max: 100 } },
    size: { control: "inline-radio", options: ["sm", "md", "lg"] },
    thickness: { control: "inline-radio", options: ["thin", "regular", "thick"] },
    shape: { control: "inline-radio", options: ["ring", "gauge"] },
    tone: { control: "select", options: TONES },
    children: { control: false },
  },
} satisfies Meta<typeof ProgressRing>;

export default meta;
type Story = StoryObj<typeof meta>;

/** The value as a share of the ring, with the percentage inside. */
export const Default: Story = {};

/** Three named sizes, and any other as a number of pixels. */
export const Sizes: Story = {
  render: (args) => (
    <div style={row}>
      <ProgressRing {...args} size="sm" />
      <ProgressRing {...args} size="md" />
      <ProgressRing {...args} size="lg" />
      <ProgressRing {...args} size={140} />
    </div>
  ),
};

/** `shape="gauge"` leaves the bottom open. `valueLabel` puts the value in your own words. */
export const Gauge: Story = {
  args: { shape: "gauge", size: "lg", thickness: "thick", label: "Goal", valueLabel: "18 of 25" },
};

/** Seven tones and three line widths. */
export const TonesAndThickness: Story = {
  render: (args) => (
    <div style={row}>
      {TONES.map((tone, index) => (
        <ProgressRing
          key={tone}
          {...args}
          tone={tone}
          value={40 + index * 8}
          thickness={(["thin", "regular", "thick"] as const)[index % 3]}
        />
      ))}
    </div>
  ),
};

/** Anything small can go in the middle: an icon when it is done, or a number with a caption. */
export const OwnContent: Story = {
  render: (args) => (
    <div style={row}>
      <ProgressRing {...args} value={100} tone="success" label="Backup" valueLabel="Done">
        <CheckCircleFilled size="lg" />
      </ProgressRing>
      <ProgressRing {...args} size={128} value={6} max={8} label="Hours logged" valueLabel="6 of 8">
        6 h
        <Text as="span" tone="muted" style={{ fontSize: "0.75rem" }}>
          of 8 h
        </Text>
      </ProgressRing>
    </div>
  ),
};

/** Right to left in the high contrast scheme, where the ring fills the other way round. */
export const HighContrastRtl: Story = {
  args: { size: "lg" },
  globals: { scheme: "high-contrast", direction: "rtl" },
};
