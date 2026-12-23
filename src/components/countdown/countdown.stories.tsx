import type { Meta, StoryObj } from "@storybook/react";

import { Countdown } from "uireload/components/countdown";

const HOUR = 3600;

const meta = {
  title: "Components/Countdown",
  component: Countdown,
  args: { seconds: 2 * HOUR + 5 * 60 + 9 },
  argTypes: {
    variant: { control: "inline-radio", options: ["clock", "words", "boxes", "ring"] },
    direction: { control: "inline-radio", options: ["down", "up"] },
    unitNames: { control: "inline-radio", options: ["long", "short", "narrow"] },
    size: { control: "inline-radio", options: ["sm", "md", "lg"] },
    tone: {
      control: "inline-radio",
      options: ["primary", "secondary", "success", "warning", "danger", "info", "neutral"],
    },
  },
} satisfies Meta<typeof Countdown>;

export default meta;
type Story = StoryObj<typeof meta>;

/** A clock in the size you ask for. Each digit moves in as it changes. */
export const Default: Story = {};

/** `variant="boxes"` for a launch or the end of an offer, with the names of the units. */
export const Boxes: Story = {
  args: {
    variant: "boxes",
    tone: "primary",
    label: "Offer ends in",
    seconds: 3 * 24 * HOUR + 4 * HOUR + 59,
  },
};

/** `variant="words"` reads as a sentence. The names come from the browser, in the language of the page. */
export const Words: Story = {
  args: { variant: "words", label: "Next train in", labelPosition: "start" },
};

/** `variant="ring"` empties as the time goes, for a question in a quiz or a code that runs out. */
export const Ring: Story = { args: { variant: "ring", size: "lg", tone: "primary", seconds: 45 } };

/** From `urgentBelow` seconds on, it takes another colour. */
export const NearlyOver: Story = {
  args: { seconds: 25, urgentBelow: 30, label: "Your seats are held for", size: "lg" },
};

/** `finishedContent` takes its place at the end, and `onFinish` tells you. */
export const Finished: Story = {
  args: { seconds: 0, label: "Offer ends in", finishedContent: "This offer has ended." },
};

/** `direction="up"` counts the time since a moment. */
export const Since: Story = {
  args: { direction: "up", label: "On the call for", seconds: 0, labelPosition: "start" },
};

/** Boxes in every size and a few tones. */
export const Sizes: Story = {
  render: () => (
    <div style={{ display: "grid", gap: "1.5rem" }}>
      <Countdown variant="boxes" size="sm" seconds={HOUR * 5} unitNames="short" />
      <Countdown variant="boxes" size="md" seconds={HOUR * 5} tone="success" separator=":" />
      <Countdown variant="boxes" size="lg" seconds={HOUR * 5} tone="danger" />
    </div>
  ),
};

/** Right to left in the dark scheme, in Arabic. */
export const DarkRtl: Story = {
  args: { variant: "boxes", tone: "primary", locale: "ar", seconds: 3 * 24 * HOUR + 90 },
  globals: { scheme: "dark", direction: "rtl" },
};
