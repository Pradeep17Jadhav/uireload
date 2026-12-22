import type { Meta, StoryObj } from "@storybook/react";

import { BreakdownBar } from "uireload/components/breakdown-bar";
import { Button } from "uireload/components/button";
import { MediaFeature } from "uireload/components/media-feature";
import { Tile } from "uireload/components/tile";
import { Timeline } from "uireload/components/timeline";

const meta = {
  title: "Secondary components/MediaFeature",
  component: MediaFeature,
  args: {
    items: [
      {
        eyebrow: "Spending",
        title: "See where the money goes",
        description: "Every payment is sorted the moment it comes in, with nothing to set up.",
        points: ["By category and by month", "Rules of your own", "Works with any bank"],
        actions: (
          <Button variant="solid" tone="primary">
            Try it
          </Button>
        ),
        media: (
          <Tile padding="lg" outlined>
            <BreakdownBar
              label="March"
              summary="$2,400"
              items={[
                { label: "Rent", value: 1200 },
                { label: "Food", value: 520 },
                { label: "Travel", value: 430 },
              ]}
            />
          </Tile>
        ),
      },
      {
        eyebrow: "Payments",
        title: "Know what comes next",
        description: "Bills are found in your history and shown before they are due.",
        media: (
          <Tile padding="lg" outlined>
            <Timeline
              label="Bills"
              items={[
                { title: "Electricity paid", time: "Yesterday", tone: "success" },
                { title: "Rent is due", time: "Tomorrow", state: "current" },
                { title: "Insurance", time: "In a week", state: "upcoming" },
              ]}
            />
          </Tile>
        ),
      },
    ],
  },
  argTypes: {
    items: { control: false },
    mediaSide: { control: "inline-radio", options: ["alternate", "start", "end"] },
    size: { control: "inline-radio", options: ["sm", "md", "lg"] },
  },
} satisfies Meta<typeof MediaFeature>;

export default meta;
type Story = StoryObj<typeof meta>;

/** The pictures change sides with each row. */
export const Default: Story = {};

/** `mediaSide="start"` keeps them on one side, and `size="sm"` suits a page inside an app. */
export const OneSide: Story = { args: { mediaSide: "start", size: "sm", align: "start" } };

/** Right to left in the high contrast scheme. */
export const HighContrastRtl: Story = {
  globals: { scheme: "high-contrast", direction: "rtl" },
};
