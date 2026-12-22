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
        title: "Create a project",
        description: "Give it a name and a due date. You can change both later.",
      },
      {
        title: "Add the tasks",
        description: "Type them in, or import a spreadsheet you already have.",
      },
      {
        title: "Invite the team",
        description: "Each person sees the tasks that belong to them first.",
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
      { title: "Export", description: "One file.", icon: <CloudDownloadOutlined /> },
      { title: "Edit", description: "In any editor.", icon: <KeyboardOutlined /> },
      { title: "Import", description: "That is all.", icon: <BoltOutlined /> },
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
