import type { Meta, StoryObj } from "@storybook/react";

import { Button } from "uireload/components/button";
import { ButtonGroup } from "uireload/components/button-group";
import { IconButton } from "uireload/components/icon-button";
import CopyOutlined from "uireload/icons/CopyOutlined";
import DeleteOutlined from "uireload/icons/DeleteOutlined";
import EditOutlined from "uireload/icons/EditOutlined";

const VARIANTS = ["ghost", "outline", "soft", "solid"] as const;

const meta = {
  title: "Components/ButtonGroup",
  component: ButtonGroup,
  args: {
    label: "Export",
    variant: "outline",
    children: (
      <>
        <Button>PDF</Button>
        <Button>CSV</Button>
        <Button>Print</Button>
      </>
    ),
  },
  argTypes: {
    children: { control: false },
    orientation: { control: "inline-radio", options: ["horizontal", "vertical"] },
    size: { control: "inline-radio", options: ["sm", "md", "lg"] },
    variant: { control: "inline-radio", options: VARIANTS },
    tone: {
      control: "select",
      options: ["primary", "secondary", "success", "warning", "danger", "info", "neutral"],
    },
  },
} satisfies Meta<typeof ButtonGroup>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Three actions in one shape. */
export const Default: Story = {};

/** Set the look once, on the group. Filled looks get a thin line between the buttons. */
export const Variants: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "1rem", justifyItems: "start" }}>
      {VARIANTS.map((variant) => (
        <ButtonGroup key={variant} {...args} variant={variant} tone="primary" label={variant} />
      ))}
    </div>
  ),
};

/** Icon buttons join in the same way. Give each one a name. */
export const Icons: Story = {
  args: {
    label: "Row actions",
    size: "sm",
    children: (
      <>
        <IconButton aria-label="Edit">
          <EditOutlined />
        </IconButton>
        <IconButton aria-label="Copy">
          <CopyOutlined />
        </IconButton>
        <IconButton aria-label="Delete" tone="danger">
          <DeleteOutlined />
        </IconButton>
      </>
    ),
  },
};

/** Stacked, for a narrow column. */
export const Vertical: Story = { args: { orientation: "vertical" } };

/** `attached={false}` keeps the buttons apart and lets them wrap. `fullWidth` shares the width evenly. */
export const ApartAndFullWidth: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "1rem", maxInlineSize: "24rem" }}>
      <ButtonGroup {...args} attached={false} />
      <ButtonGroup {...args} fullWidth />
    </div>
  ),
};

/** Disabled as a whole. */
export const Disabled: Story = { args: { disabled: true } };

/** `shape` changes the corners of the group, or of each button when they stand apart. */
export const Shapes: Story = {
  render: () => (
    <div style={{ alignItems: "center", display: "flex", flexWrap: "wrap", gap: "1rem" }}>
      <ButtonGroup shape="pill" label="View">
        <Button>Day</Button>
        <Button>Week</Button>
        <Button>Month</Button>
      </ButtonGroup>
      <ButtonGroup shape="pill" attached={false} label="Actions">
        <Button>Share</Button>
        <Button>Export</Button>
      </ButtonGroup>
      <ButtonGroup shape="square" label="Order">
        <Button>First</Button>
        <Button>Last</Button>
      </ButtonGroup>
    </div>
  ),
};

/** Right to left in the high contrast scheme. */
export const HighContrastRtl: Story = {
  globals: { scheme: "high-contrast", direction: "rtl" },
};
