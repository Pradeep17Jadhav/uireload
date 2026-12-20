import type { Meta, StoryObj } from "@storybook/react";

import { Grid } from "uireload/components/grid";

const cell = {
  background: "var(--uir-primary-wash)",
  border: "1px solid var(--uir-border)",
  borderRadius: "var(--uir-radius-sm)",
  padding: "0.75rem",
  textAlign: "center" as const,
  fontFamily: "var(--uir-font-family)",
  color: "var(--uir-text)",
};

const meta = {
  title: "Components/Grid",
  component: Grid,
  args: { container: true, spacing: 2, columns: 12 },
} satisfies Meta<typeof Grid>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: (args) => (
    <div style={{ padding: "2rem" }}>
      <Grid {...args}>
        <Grid size={{ xs: 12, md: 8 }}>
          <div style={cell}>xs 12 · md 8</div>
        </Grid>
        <Grid size={{ xs: 12, md: 4 }}>
          <div style={cell}>xs 12 · md 4</div>
        </Grid>
        {[1, 2, 3, 4].map((n) => (
          <Grid key={n} size={{ xs: 6, sm: 3 }}>
            <div style={cell}>xs 6 · sm 3</div>
          </Grid>
        ))}
        <Grid size="grow">
          <div style={cell}>grow</div>
        </Grid>
        <Grid size="auto">
          <div style={cell}>auto width</div>
        </Grid>
        <Grid size={4} offset={{ md: 2 }}>
          <div style={cell}>4, offset md 2</div>
        </Grid>
      </Grid>
    </div>
  ),
};

export const LegacyShorthand: Story = {
  render: () => (
    <div style={{ padding: "2rem" }}>
      <Grid container spacing={2} alignItems="center">
        <Grid item xs>
          <div style={cell}>item xs (grow)</div>
        </Grid>
        <Grid item>
          <div style={cell}>item</div>
        </Grid>
      </Grid>
    </div>
  ),
};
