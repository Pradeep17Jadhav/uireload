import type { Meta, StoryObj } from "@storybook/react";

import { Button } from "uireload/components/button";
import { Checkbox } from "uireload/components/checkbox";
import { ConfirmPopover } from "uireload/components/confirm-popover";

const meta = {
  title: "Secondary components/ConfirmPopover",
  component: ConfirmPopover,
  args: {
    title: "Send it now?",
    description: "14 people get an email.",
    confirmLabel: "Send",
    children: <Button>Send</Button>,
  },
  argTypes: {
    placement: { control: "inline-radio", options: ["top", "bottom", "start", "end"] },
    actionsAlign: { control: "inline-radio", options: ["end", "fill"] },
    tone: {
      control: "inline-radio",
      options: ["primary", "secondary", "success", "warning", "danger", "info", "neutral"],
    },
    children: { control: false },
  },
  decorators: [
    (Story) => (
      <div style={{ display: "grid", placeItems: "center", minBlockSize: "15rem" }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof ConfirmPopover>;

export default meta;
/** Something that is open covers the docs page, so there it gets a frame of its own. */
const ownFrame = (height: number) => ({
  docs: { story: { inline: false, height: `${height}px` } },
});

type Story = StoryObj<typeof meta>;

/** It opens beside the button inside it, and asks before the step is done. */
export const Default: Story = {};

/** `tone="danger"` starts with the focus on Cancel. */
export const Danger: Story = {
  args: {
    defaultOpen: true,
    tone: "danger",
    title: "Remove Asha from the team?",
    description: "They lose access at once.",
    confirmLabel: "Remove",
    children: (
      <Button variant="outline" tone="danger">
        Remove
      </Button>
    ),
  },
  parameters: ownFrame(320),
};

/** A promise from `onConfirm` keeps it open and busy. This one fails, and can be tried again. */
export const WaitsAndFails: Story = {
  args: {
    errorText: "Could not send. Try again.",
    onConfirm: () =>
      new Promise((_, reject) => {
        setTimeout(() => reject(new Error("offline")), 1200);
      }),
  },
};

/** `content` takes something to choose along with it. */
export const WithChoice: Story = {
  args: {
    title: "Archive this project?",
    description: undefined,
    content: <Checkbox size="sm" label="Tell everyone in it" defaultChecked />,
    confirmLabel: "Archive",
    actionsAlign: "fill",
    children: <Button variant="outline">Archive</Button>,
  },
};

/** `skip` does the step at once, when there is nothing to lose. */
export const NothingToAsk: Story = {
  args: { skip: true, children: <Button variant="ghost">Clear the empty form</Button> },
};

/** Right to left in the dark scheme, at the end of its button. */
export const DarkRtl: Story = {
  args: { defaultOpen: true, placement: "bottom", tone: "warning" },
  globals: { scheme: "dark", direction: "rtl" },
};
