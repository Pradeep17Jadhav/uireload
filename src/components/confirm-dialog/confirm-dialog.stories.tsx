import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react";

import { Button } from "uireload/components/button";
import { ConfirmDialog, type ConfirmDialogProps } from "uireload/components/confirm-dialog";

function Demo({ trigger, ...args }: ConfirmDialogProps & { trigger: string }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button tone={args.tone} onClick={() => setOpen(true)}>
        {trigger}
      </Button>
      <ConfirmDialog {...args} open={open} onOpenChange={setOpen} />
    </>
  );
}

const meta = {
  title: "Secondary components/ConfirmDialog",
  component: ConfirmDialog,
  args: {
    title: "Publish the March report?",
    description: "Everyone in Finance gets an email with a link to it.",
    confirmLabel: "Publish",
  },
  argTypes: {
    align: { control: "inline-radio", options: ["start", "center"] },
    size: { control: "inline-radio", options: ["sm", "md", "lg"] },
    tone: {
      control: "inline-radio",
      options: ["primary", "secondary", "success", "warning", "danger", "info", "neutral"],
    },
  },
  render: (args) => <Demo {...args} trigger="Publish" />,
} satisfies Meta<typeof ConfirmDialog>;

export default meta;
type Story = StoryObj<typeof meta>;

/** A question, a way on and a way out. */
export const Default: Story = {};

/** `tone="danger"` starts with the focus on Cancel. */
export const Danger: Story = {
  args: {
    tone: "danger",
    title: "Delete the March report?",
    description: "It is removed for everyone. This cannot be undone.",
    confirmLabel: "Delete",
  },
  render: (args) => <Demo {...args} trigger="Delete" />,
};

/** A promise keeps the dialog busy. This one fails, and the dialog stays open to try again. */
export const WaitsAndFails: Story = {
  args: {
    onConfirm: () =>
      new Promise((_, reject) => {
        setTimeout(() => reject(new Error("offline")), 1200);
      }),
    errorText: "Could not publish. Check your connection and try again.",
  },
};

/** The name has to be typed first. */
export const TypeToConfirm: Story = {
  args: {
    tone: "danger",
    title: "Delete the Finance workspace?",
    description: "All 214 reports in it are deleted too.",
    confirmLabel: "Delete workspace",
    requireText: "finance",
  },
  render: (args) => <Demo {...args} trigger="Delete workspace" />,
};

/** Centred, and with one button for a notice. */
export const Centred: Story = {
  args: {
    align: "center",
    tone: "success",
    hideCancel: true,
    title: "Payment received",
    description: "The receipt is in your inbox.",
    confirmLabel: "Done",
  },
  render: (args) => <Demo {...args} trigger="Pay" />,
};

/** Right to left in the high contrast scheme. */
export const HighContrastRtl: Story = {
  args: { defaultOpen: true, tone: "danger" },
  render: (args) => <ConfirmDialog {...args} />,
  globals: { scheme: "high-contrast", direction: "rtl" },
};
