import type { Meta, StoryObj } from "@storybook/react";

import { Box } from "uireload/components/box";

const meta = {
  title: "Components/Box",
  component: Box,
  args: { display: "flex", alignItems: "center", gap: 1, p: 2 },
} satisfies Meta<typeof Box>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: (args) => (
    <div
      style={{ padding: "2rem", fontFamily: "var(--uir-font-family)", color: "var(--uir-text)" }}
    >
      <Box
        {...args}
        style={{ border: "1px solid var(--uir-border)", borderRadius: "var(--uir-radius-md)" }}
      >
        <span aria-hidden="true">₹</span>
        <span>INR — Indian rupee</span>
      </Box>
    </div>
  ),
};
