import type { Meta, StoryObj } from "@storybook/react";

import { Carousel } from "uireload/components/carousel";
import { Text } from "uireload/components/text";
import { Tile } from "uireload/components/tile";

const TONES = ["primary", "success", "warning", "info", "danger", "secondary"];
const pictures = TONES.map((tone, at) => (
  <div
    key={tone}
    style={{
      alignItems: "center",
      background: `var(--uir-${tone}-soft)`,
      blockSize: "14rem",
      color: `var(--uir-${tone}-on-soft)`,
      display: "flex",
      fontSize: "2rem",
      justifyContent: "center",
    }}
  >
    {at + 1}
  </div>
));

const meta = {
  title: "Components/Carousel",
  component: Carousel,
  args: { label: "Photos of the room", children: pictures },
  argTypes: {
    children: { control: false },
    arrows: { control: "inline-radio", options: ["inside", "outside", "none"] },
  },
  decorators: [
    (Story) => (
      <div style={{ maxInlineSize: "44rem" }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof Carousel>;

export default meta;
type Story = StoryObj<typeof meta>;

/** One slide at a time. Swipe, or use the arrows and dots. */
export const Default: Story = {};

/** Three cards in view, and fewer where they would get narrower than `minSlideWidth`. */
export const Cards: Story = {
  args: {
    label: "Related articles",
    slidesPerView: 3,
    minSlideWidth: "12rem",
    arrows: "outside",
    children: ["Budgets", "Invoices", "Reports", "Taxes", "Payroll"].map((title) => (
      <Tile key={title}>
        <Text variant="h5">{title}</Text>
        <Text tone="muted">A short guide in five steps.</Text>
      </Tile>
    )),
  },
};

/** `slidesPerView={1.2}` lets the next slide peek in, which says that there is more. */
export const Peek: Story = { args: { slidesPerView: 1.2, arrows: "none" } };

/** Moves on by itself, with a button to stop it. It also waits for a pointer or focus. */
export const AutoPlay: Story = { args: { autoPlay: 4000, loop: true } };

/** `indicator` draws the positions as dots, as bars that share a line, or as words for a long row of slides. */
export const Indicators: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "var(--uir-space-xl)" }}>
      {(["dots", "bars", "count"] as const).map((indicator) => (
        <Carousel key={indicator} {...args} label={indicator} indicator={indicator} />
      ))}
    </div>
  ),
};

/** Right to left in the high contrast scheme. */
export const HighContrastRtl: Story = {
  globals: { scheme: "high-contrast", direction: "rtl" },
};
