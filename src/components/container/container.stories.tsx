import type { Meta, StoryObj } from "@storybook/react";

import { Container } from "uireload/components/container";

const content = {
  background: "var(--uir-surface-sunken)",
  borderRadius: "var(--uir-radius-md)",
  color: "var(--uir-text)",
  fontFamily: "var(--uir-font-family)",
  padding: "1rem",
};

const meta = {
  title: "Components/Container",
  component: Container,
  args: { maxWidth: "lg", disableGutters: false },
  argTypes: {
    maxWidth: { control: "inline-radio", options: ["xs", "sm", "md", "lg", "xl", "none"] },
  },
} satisfies Meta<typeof Container>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: (args) => (
    <Container {...args}>
      <div style={content}>Centred, and never wider than the chosen step.</div>
    </Container>
  ),
};

export const Widths: Story = {
  render: () => (
    <div style={{ display: "grid", gap: "1rem" }}>
      {(["xs", "sm", "md"] as const).map((width) => (
        <Container key={width} maxWidth={width}>
          <div style={content}>{width}</div>
        </Container>
      ))}
    </div>
  ),
};
