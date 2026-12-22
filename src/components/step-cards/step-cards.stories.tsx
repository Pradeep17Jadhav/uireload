import type { Meta, StoryObj } from "@storybook/react";

import { StepCards } from "uireload/components/step-cards";
import BoltOutlined from "uireload/icons/BoltOutlined";
import CloudDownloadOutlined from "uireload/icons/CloudDownloadOutlined";
import KeyboardOutlined from "uireload/icons/KeyboardOutlined";

const meta = {
  title: "Secondary components/StepCards",
  component: StepCards,
  args: {
    items: [
      {
        title: "Download and open",
        description: "The installer is 90 MB. It asks for no account and no card.",
      },
      {
        title: "Pick a shortcut",
        description: "Hold it to talk, release it to stop. You can change it later.",
      },
      {
        title: "Start talking",
        description: "The text is typed into whichever app you were using.",
      },
    ],
  },
  argTypes: {
    titleAs: { control: false },
    columns: { control: "inline-radio", options: [1, 2, 3, 4] },
    tone: {
      control: "inline-radio",
      options: ["primary", "secondary", "success", "warning", "danger", "info", "neutral"],
    },
  },
} satisfies Meta<typeof StepCards>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Three numbered cards. */
export const Default: Story = {};

/** An icon at the far end of the number's row. */
export const WithIcons: Story = {
  args: {
    tone: "info",
    items: [
      { title: "Download", description: "One file.", icon: <CloudDownloadOutlined /> },
      { title: "Set a shortcut", description: "Any two keys.", icon: <KeyboardOutlined /> },
      { title: "Go", description: "That is all.", icon: <BoltOutlined /> },
    ],
  },
};

/** `start` continues a sequence from an earlier list. */
export const Continued: Story = {
  args: { start: 4 },
};

/** Two columns, for longer steps. */
export const TwoColumns: Story = {
  args: { columns: 2 },
};

/** High contrast and right to left. */
export const HighContrastRtl: Story = {
  globals: { scheme: "high-contrast", direction: "rtl" },
};
