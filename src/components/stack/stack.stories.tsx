import type { Meta, StoryObj } from "@storybook/react";

import { Divider } from "uireload/components/divider";
import { Stack } from "uireload/components/stack";
import { Tile } from "uireload/components/tile";

const item = {
  background: "var(--uir-surface)",
  border: "1px solid var(--uir-border)",
  borderRadius: "var(--uir-radius-sm)",
  padding: "0.75rem 1rem",
  fontFamily: "var(--uir-font-family)",
  color: "var(--uir-text)",
};

const meta = {
  title: "Components/Stack",
  component: Stack,
  args: { direction: "row", spacing: 2, wrap: false, stackBelowSm: false },
  argTypes: {
    direction: {
      control: "inline-radio",
      options: ["row", "row-reverse", "column", "column-reverse"],
    },
  },
} satisfies Meta<typeof Stack>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: (args) => (
    <div style={{ padding: "2rem 0" }}>
      <Stack {...args}>
        <div style={item}>One</div>
        <div style={item}>Two</div>
        <div style={item}>Three</div>
      </Stack>
    </div>
  ),
};

export const WithDividers: Story = {
  args: { direction: "column", spacing: 1.5 },
  render: (args) => (
    <div style={{ padding: "2rem", maxWidth: "20rem" }}>
      <Stack {...args} divider={<Divider />}>
        <div style={item}>Income</div>
        <div style={item}>Deductions</div>
        <div style={item}>Tax</div>
      </Stack>
    </div>
  ),
};

/** A `direction` and a `spacing` for each width of the window. Make the window narrower to see them change. */
export const ForEachWidth: Story = {
  render: () => (
    <Stack direction={{ xs: "column", sm: "row" }} spacing={{ xs: 0.5, md: 2 }}>
      <Tile>One</Tile>
      <Tile>Two</Tile>
      <Tile>Three</Tile>
    </Stack>
  ),
};
