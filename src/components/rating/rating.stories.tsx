import type { Meta, StoryObj } from "@storybook/react";

import { FormField } from "uireload/components/form-field";
import { Rating } from "uireload/components/rating";
import FavoriteFilled from "uireload/icons/FavoriteFilled";
import FavoriteOutlined from "uireload/icons/FavoriteOutlined";

const column = { display: "grid", gap: "1rem", justifyItems: "start" } as const;
const WORDS = ["Poor", "Fair", "Good", "Very good", "Excellent"];

const meta = {
  title: "Components/Rating",
  component: Rating,
  args: { label: "Delivery", defaultValue: 3 },
  argTypes: {
    children: { control: false },
    emptyIcon: { control: false },
    icon: { control: false },
    size: { control: "inline-radio", options: ["sm", "md", "lg"] },
    tone: {
      control: "select",
      options: ["neutral", "primary", "secondary", "success", "warning", "danger", "info"],
    },
  },
} satisfies Meta<typeof Rating>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Press a star, or use the arrow keys. Press the same star again to clear it. */
export const Default: Story = {};

/** `readOnly` shows a score. Any fraction is drawn as it is. */
export const ReadOnly: Story = {
  args: { readOnly: true, value: 4.3, showValue: true, label: "Average", children: "(1,284)" },
};

/** `precision={0.5}` gives half stars, and `getValueText` puts the value in words. */
export const HalfStarsAndWords: Story = {
  render: (args) => (
    <div style={column}>
      <Rating {...args} precision={0.5} defaultValue={2.5} showValue />
      <Rating
        {...args}
        label="Service"
        showValue
        getValueText={(value) => (value === null ? "Not rated" : (WORDS[value - 1] ?? ""))}
      />
    </div>
  ),
};

/** Another icon and colour, more of them, and the three sizes. */
export const IconsAndSizes: Story = {
  render: (args) => (
    <div style={column}>
      <Rating {...args} size="sm" label="Small" />
      <Rating {...args} size="md" label="Medium" />
      <Rating {...args} size="lg" label="Large" />
      <Rating
        {...args}
        label="Hearts"
        tone="danger"
        icon={<FavoriteFilled />}
        emptyIcon={<FavoriteOutlined />}
      />
      <Rating {...args} label="Out of ten" max={10} defaultValue={7} tone="primary" />
      <Rating {...args} label="Disabled" disabled />
    </div>
  ),
};

/** In a `FormField`, which names it and says what is wrong. */
export const InAField: Story = {
  render: () => (
    <FormField label="How was the food?" helperText="Choose a rating" invalid required>
      <Rating name="food" />
    </FormField>
  ),
};

/** Right to left in the high contrast scheme. */
export const HighContrastRtl: Story = {
  args: { precision: 0.5, defaultValue: 3.5 },
  globals: { scheme: "high-contrast", direction: "rtl" },
};
