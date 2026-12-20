import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react";

import { Button } from "uireload/components/button";
import { Collapse } from "uireload/components/collapse";

const meta = {
  title: "Components/Collapse",
  component: Collapse,
  args: { in: true, orientation: "vertical", unmountOnExit: false },
  argTypes: { orientation: { control: "inline-radio", options: ["vertical", "horizontal"] } },
} satisfies Meta<typeof Collapse>;

export default meta;
type Story = StoryObj<typeof meta>;

const panel = {
  border: "1px solid var(--uir-border)",
  borderRadius: "var(--uir-radius-md)",
  padding: "1rem",
  marginBlockStart: "0.75rem",
  fontFamily: "var(--uir-font-family)",
  color: "var(--uir-text)",
  maxWidth: "28rem",
};

export const Default: Story = {
  render: function Render(args) {
    const [open, setOpen] = useState(args.in);
    return (
      <div style={{ padding: "2rem" }}>
        <Button
          aria-expanded={open}
          aria-controls="collapse-demo"
          onClick={() => setOpen((v) => !v)}
        >
          {open ? "Hide" : "Show"} monthly breakdown
        </Button>
        <Collapse {...args} id="collapse-demo" in={open}>
          <div style={panel}>
            Twelve monthly instalments: principal rises and interest falls each month as the balance
            shrinks.
          </div>
        </Collapse>
      </div>
    );
  },
};

export const PartlyCollapsed: Story = {
  args: { in: false, collapsedSize: 48 },
  render: (args) => (
    <div style={{ padding: "2rem" }}>
      <Collapse {...args}>
        <div style={panel}>
          A preview line stays visible when collapsed. The rest of this text is hidden until the
          panel opens, and cannot be reached by keyboard.
        </div>
      </Collapse>
    </div>
  ),
};
