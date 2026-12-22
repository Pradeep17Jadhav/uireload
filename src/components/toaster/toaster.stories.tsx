import { useEffect } from "react";
import type { Meta, StoryObj } from "@storybook/react";

import { Button } from "uireload/components/button";
import { toast, Toaster } from "uireload/components/toaster";

const row = { display: "flex", flexWrap: "wrap", gap: "0.5rem" } as const;

const meta = {
  title: "Components/Toaster",
  component: Toaster,
  argTypes: {
    container: { control: false },
    placement: {
      control: "select",
      options: [
        "top-start",
        "top-center",
        "top-end",
        "bottom-start",
        "bottom-center",
        "bottom-end",
      ],
    },
  },
  decorators: [
    (Story) => {
      useEffect(() => () => toast.dismiss(), []);
      return <Story />;
    },
  ],
} satisfies Meta<typeof Toaster>;

export default meta;
type Story = StoryObj<typeof meta>;

/** `toast` is a function: call it from anywhere. */
export const Default: Story = {
  render: (args) => (
    <>
      <div style={row}>
        <Button onClick={() => toast("Link copied")}>Message</Button>
        <Button onClick={() => toast.success("Report saved")}>Success</Button>
        <Button
          onClick={() =>
            toast.error("Could not save", { description: "You are offline. We will try again." })
          }
        >
          Error
        </Button>
        <Button
          onClick={() =>
            toast("Report archived", {
              action: { label: "Undo", onClick: () => toast("Report restored") },
            })
          }
        >
          With undo
        </Button>
        <Button onClick={() => toast.dismiss()}>Close all</Button>
      </div>
      <Toaster {...args} />
    </>
  ),
};

/** One toast that follows a promise from start to end. */
export const FollowsAPromise: Story = {
  render: (args) => (
    <>
      <Button
        onClick={() =>
          void toast.promise(new Promise((resolve) => setTimeout(resolve, 2000)), {
            loading: "Exporting 1,204 rows",
            success: "Export ready",
            error: "Export failed",
          })
        }
      >
        Export
      </Button>
      <Toaster {...args} />
    </>
  ),
};

function Filled(args: React.ComponentProps<typeof Toaster>) {
  useEffect(() => {
    const stay = { duration: null } as const;
    toast.success("Report saved", { ...stay, description: "Everyone in Finance can see it." });
    toast.warning("Storage is almost full", {
      ...stay,
      action: { label: "Upgrade", onClick: () => undefined },
    });
    toast.error("Could not send 2 emails", stay);
    toast.info("Version 0.5 is available", stay);
    toast("Link copied", stay);
  }, []);
  return <Toaster {...args} />;
}

/** The tones, one above the other. */
export const Tones: Story = {
  args: { max: 5 },
  render: (args) => <Filled {...args} />,
};

/** `tinted` paints the whole toast. */
export const Tinted: Story = {
  args: { max: 5, tinted: true, placement: "top-center" },
  render: (args) => <Filled {...args} />,
};

/** `showProgress` shows the time left. It stops under the pointer. */
export const Progress: Story = {
  args: { showProgress: true },
  render: (args) => (
    <>
      <Button onClick={() => toast.info("Closes by itself")}>Show</Button>
      <Toaster {...args} />
    </>
  ),
};

/** Right to left in the high contrast scheme. */
export const HighContrastRtl: Story = {
  args: { max: 5 },
  render: (args) => <Filled {...args} />,
  globals: { scheme: "high-contrast", direction: "rtl" },
};
