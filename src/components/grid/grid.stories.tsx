import type { Meta, StoryObj } from "@storybook/react";

import { Grid } from "uireload/components/grid";
import { Tile } from "uireload/components/tile";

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

/** With `minItemWidth` the grid decides how many columns fit. There are no breakpoints to choose. */
export const AsManyAsFit: Story = {
  render: () => (
    <Grid container minItemWidth={160} spacing={1}>
      {["Rome", "Oslo", "Lima", "Kyoto", "Cairo", "Quito"].map((city) => (
        <Tile key={city}>{city}</Tile>
      ))}
    </Grid>
  ),
};

/** A smaller gap on a phone, and a larger one from `md` up. The items still fill each row exactly. */
export const ResponsiveSpacing: Story = {
  render: () => (
    <Grid container spacing={{ xs: 1, md: 3 }}>
      {[1, 2, 3, 4].map((n) => (
        <Grid key={n} size={{ xs: 6, md: 3 }}>
          <div style={cell}>{n}</div>
        </Grid>
      ))}
    </Grid>
  ),
};
