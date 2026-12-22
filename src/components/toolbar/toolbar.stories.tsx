import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react";

import { Toolbar, type ToolbarEntry, type ToolbarProps } from "uireload/components/toolbar";
import AddIcon from "uireload/icons/Add";
import CopyOutlined from "uireload/icons/CopyOutlined";
import DeleteOutlined from "uireload/icons/DeleteOutlined";
import DownloadIcon from "uireload/icons/Download";
import EditOutlined from "uireload/icons/EditOutlined";
import FormatBold from "uireload/icons/FormatBold";
import FormatItalic from "uireload/icons/FormatItalic";
import FormatUnderlined from "uireload/icons/FormatUnderlined";
import RedoIcon from "uireload/icons/Redo";
import ShareOutlined from "uireload/icons/ShareOutlined";
import UndoIcon from "uireload/icons/Undo";

const FILE: ToolbarEntry[] = [
  { id: "new", label: "New", icon: <AddIcon />, showLabel: true },
  { id: "edit", label: "Edit", icon: <EditOutlined />, showLabel: true },
  { type: "separator" },
  { id: "copy", label: "Copy", icon: <CopyOutlined />, showLabel: true },
  {
    id: "export",
    label: "Export",
    icon: <DownloadIcon />,
    showLabel: true,
    items: [
      { id: "pdf", label: "PDF" },
      { id: "csv", label: "CSV" },
    ],
  },
  { type: "separator" },
  { id: "delete", label: "Delete", icon: <DeleteOutlined />, showLabel: true, tone: "danger" },
  { type: "spacer" },
  {
    id: "share",
    label: "Share",
    icon: <ShareOutlined />,
    showLabel: true,
    variant: "solid",
    tone: "primary",
    overflow: "never",
  },
];

/** Bold, italic and underline are switches, so their state lives here. */
function Editor(props: Partial<ToolbarProps>) {
  const [on, setOn] = useState<string[]>(["bold"]);
  const toggle = (id: string, label: string, icon: React.ReactNode): ToolbarEntry => ({
    id,
    label,
    icon,
    pressed: on.includes(id),
    onSelect: () =>
      setOn((now) => (now.includes(id) ? now.filter((entry) => entry !== id) : [...now, id])),
  });
  return (
    <Toolbar
      label="Text formatting"
      frame="outline"
      {...props}
      items={[
        { id: "undo", label: "Undo", icon: <UndoIcon /> },
        { id: "redo", label: "Redo", icon: <RedoIcon />, disabled: true },
        { type: "separator" },
        toggle("bold", "Bold", <FormatBold />),
        toggle("italic", "Italic", <FormatItalic />),
        toggle("underline", "Underline", <FormatUnderlined />),
      ]}
    />
  );
}

const meta = {
  title: "Components/Toolbar",
  component: Toolbar,
  args: { label: "File", items: FILE },
  argTypes: {
    items: { control: false },
    frame: { control: "inline-radio", options: ["plain", "outline", "soft"] },
    size: { control: "inline-radio", options: ["sm", "md", "lg"] },
    variant: { control: "inline-radio", options: ["ghost", "outline", "soft", "solid"] },
  },
} satisfies Meta<typeof Toolbar>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Actions with text, one of them with a menu, and the main one at the far end. */
export const Default: Story = {};

/** Icons alone, with switches that stay on. Each icon takes its name from `label`. */
export const Switches: Story = { render: () => <Editor /> };

/** What does not fit moves into a menu. Drag the corner to try it. */
export const Collapses: Story = {
  args: { frame: "soft" },
  render: (args) => (
    <div
      style={{
        inlineSize: "20rem",
        maxInlineSize: "100%",
        overflow: "auto",
        padding: "0.5rem",
        resize: "horizontal",
      }}
    >
      <Toolbar {...args} />
    </div>
  ),
};

/** `collapse={false}` lets the actions wrap instead. */
export const Wraps: Story = { args: { collapse: false, size: "sm", frame: "outline" } };

/** Right to left in the high contrast scheme. */
export const HighContrastRtl: Story = {
  args: { frame: "outline" },
  globals: { scheme: "high-contrast", direction: "rtl" },
};
