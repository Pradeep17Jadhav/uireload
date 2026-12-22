import type { Meta, StoryObj } from "@storybook/react";

import { ExpandableText } from "uireload/components/expandable-text";

const LONG =
  "The room was larger than in the pictures, with a view of the river. Breakfast was served until " +
  "eleven, and the staff found us a crib within minutes. The only downside was the noise from the " +
  "street on Friday night, which the front desk had warned us about. We asked for a room at the back " +
  "for the second night and got one without any fuss. We would stay here again.";

const meta = {
  title: "Components/ExpandableText",
  component: ExpandableText,
  args: { children: LONG },
  decorators: [
    (Story) => (
      <div style={{ maxInlineSize: "28rem" }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof ExpandableText>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Three lines, and a button for the rest. */
export const Default: Story = {};

/** `fade` in place of dots, after two lines, with a text of its own on the button. */
export const Fade: Story = {
  args: { fade: true, lines: 2, moreLabel: "Read the review", hideLess: true },
};

/** Text that fits gets no button. */
export const Short: Story = { args: { children: "We would stay here again." } };

/** Right to left in the high contrast scheme. */
export const HighContrastRtl: Story = {
  globals: { scheme: "high-contrast", direction: "rtl" },
};
