import type { Meta, StoryObj } from "@storybook/react";

import { Avatar } from "uireload/components/avatar";
import { AvatarGroup } from "uireload/components/avatar-group";

const PEOPLE = [
  ["Asha Rao", "AR", "primary"],
  ["Ben Cole", "BC", "success"],
  ["Chen Wu", "CW", "warning"],
  ["Dina Roy", "DR", "info"],
  ["Eli Fox", "EF", "danger"],
  ["Fay Lund", "FL", "secondary"],
] as const;

const avatars = PEOPLE.map(([name, initials, tone]) => (
  <Avatar key={name} alt={name} initials={initials} tone={tone} />
));

const meta = {
  title: "Components/AvatarGroup",
  component: AvatarGroup,
  args: { label: "Reviewers", max: 4, children: avatars },
  argTypes: {
    children: { control: false },
    size: { control: "inline-radio", options: ["xs", "sm", "md", "lg", "xl"] },
    shape: { control: "inline-radio", options: ["circular", "rounded", "square"] },
    overlap: { control: "inline-radio", options: ["none", "loose", "normal", "tight"] },
    stacking: { control: "inline-radio", options: ["first", "last"] },
  },
} satisfies Meta<typeof AvatarGroup>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Four people, and a count of the rest. */
export const Default: Story = {};

/** The group sets the size of every avatar in it. */
export const Sizes: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "1rem", justifyItems: "start" }}>
      {(["xs", "sm", "md", "lg"] as const).map((size) => (
        <AvatarGroup
          key={size}
          {...args}
          size={size}
          overlap={size === "xs" ? "loose" : "normal"}
          label={`Size ${size}`}
        />
      ))}
    </div>
  ),
};

/** Rounded shapes, and `overlap="none"` for a plain row. */
export const ShapesAndOverlap: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "1rem", justifyItems: "start" }}>
      <AvatarGroup {...args} shape="rounded" label="Rounded" />
      <AvatarGroup {...args} overlap="tight" stacking="first" label="Tight, first on top" />
      <AvatarGroup {...args} overlap="none" label="Side by side" />
    </div>
  ),
};

/** `total` counts people you did not load, and `onMoreClick` makes the count a button. */
export const MoreButton: Story = {
  args: { max: 3, total: 128, onMoreClick: () => undefined },
};

/** Right to left in the high contrast scheme. */
export const HighContrastRtl: Story = {
  globals: { scheme: "high-contrast", direction: "rtl" },
};
