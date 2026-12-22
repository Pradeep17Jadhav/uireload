import type { Meta, StoryObj } from "@storybook/react";

import { Splitter } from "uireload/components/splitter";

const pad = { padding: "1rem" };
const frame = {
  blockSize: "18rem",
  border: "1px solid var(--uir-border)",
  borderRadius: "var(--uir-radius-lg)",
  overflow: "hidden",
};

const meta = {
  title: "Components/Splitter",
  component: Splitter,
  args: {
    style: frame,
    panels: [
      {
        id: "files",
        label: "Files",
        defaultSize: 30,
        minSize: 20,
        collapsible: true,
        content: <div style={pad}>Files</div>,
      },
      { id: "editor", label: "Editor", minSize: 30, content: <div style={pad}>Editor</div> },
    ],
  },
  argTypes: {
    panels: { control: false },
    orientation: { control: "inline-radio", options: ["horizontal", "vertical"] },
  },
} satisfies Meta<typeof Splitter>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Drag the handle, or use the arrow keys on it. Enter closes the first panel, a double press resets. */
export const Default: Story = {};

/** One splitter inside another, for three areas. */
export const Nested: Story = {
  args: {
    panels: [
      { id: "files", label: "Files", defaultSize: 25, content: <div style={pad}>Files</div> },
      {
        id: "work",
        label: "Work",
        content: (
          <Splitter
            orientation="vertical"
            panels={[
              {
                id: "editor",
                label: "Editor",
                defaultSize: 65,
                content: <div style={pad}>Editor</div>,
              },
              {
                id: "terminal",
                label: "Terminal",
                collapsible: true,
                content: <div style={pad}>Terminal</div>,
              },
            ]}
          />
        ),
      },
    ],
  },
};

/** Three panels without grips, and one that cannot be moved. */
export const PlainAndDisabled: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "1.5rem" }}>
      <Splitter
        {...args}
        grip={false}
        panels={["One", "Two", "Three"].map((label) => ({
          id: label,
          label,
          content: <div style={pad}>{label}</div>,
        }))}
      />
      <Splitter {...args} disabled />
    </div>
  ),
};

/** Right to left in the high contrast scheme. */
export const HighContrastRtl: Story = {
  globals: { scheme: "high-contrast", direction: "rtl" },
};
