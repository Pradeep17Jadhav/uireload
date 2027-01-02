import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react";

import { Badge } from "uireload/components/badge";
import { moveTreeItem, Tree, type TreeItem } from "uireload/components/tree";
import FileTextOutlined from "uireload/icons/FileTextOutlined";
import FolderFilled from "uireload/icons/FolderFilled";
import FolderOutlined from "uireload/icons/FolderOutlined";

const ITEMS: TreeItem[] = [
  {
    id: "finance",
    label: "Finance",
    icon: <FolderOutlined />,
    expandedIcon: <FolderFilled />,
    items: [
      {
        id: "2026",
        label: "2026",
        icon: <FolderOutlined />,
        expandedIcon: <FolderFilled />,
        items: [
          { id: "budget", label: "Budget.xlsx", icon: <FileTextOutlined /> },
          { id: "forecast", label: "Forecast.xlsx", icon: <FileTextOutlined /> },
        ],
      },
      { id: "invoices", label: "Invoices.pdf", icon: <FileTextOutlined /> },
    ],
  },
  {
    id: "design",
    label: "Design",
    icon: <FolderOutlined />,
    expandedIcon: <FolderFilled />,
    endContent: <Badge content={4} variant="soft" />,
    items: [{ id: "logo", label: "Logo.svg", icon: <FileTextOutlined /> }],
  },
  {
    id: "archive",
    label: "Archive",
    icon: <FolderOutlined />,
    disabled: true,
    items: [{ id: "old", label: "Old.zip", icon: <FileTextOutlined /> }],
  },
];

const meta = {
  title: "Components/Tree",
  component: Tree,
  args: { label: "Files", items: ITEMS, defaultExpanded: ["finance", "2026"] },
  argTypes: {
    items: { control: false },
    selectionMode: { control: "inline-radio", options: ["none", "single", "multiple"] },
    size: { control: "inline-radio", options: ["sm", "md", "lg"] },
    tone: {
      control: "select",
      options: ["primary", "secondary", "success", "warning", "danger", "info", "neutral"],
    },
  },
  decorators: [
    (Story) => (
      <div style={{ maxInlineSize: "22rem" }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof Tree>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Folders and files, with one item selected at a time. */
export const Default: Story = { args: { defaultSelected: ["budget"] } };

/** `selectionMode="multiple"` adds boxes. A folder follows what is in it. */
export const Multiple: Story = {
  args: { selectionMode: "multiple", defaultSelected: ["budget"], guides: true },
};

/** Three sizes. `guides` draws a line down from each open folder. */
export const SizesAndGuides: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "1.5rem" }}>
      {(["sm", "md", "lg"] as const).map((size) => (
        <Tree key={size} {...args} size={size} guides label={`Files, ${size}`} />
      ))}
    </div>
  ),
};

/** `hasItems` shows the arrow before the items are there, and `loading` while they are on their way. */
export const Loading: Story = {
  args: {
    items: [{ id: "shared", label: "Shared with me", hasItems: true, loading: true }],
    defaultExpanded: ["shared"],
  },
};

/** Something for a tree with no items. */
export const Empty: Story = { args: { items: [], empty: "No files yet" } };

/** Right to left in the high contrast scheme. */
export const HighContrastRtl: Story = {
  args: { defaultSelected: ["2026"], guides: true },
  globals: { scheme: "high-contrast", direction: "rtl" },
};

/** Drag a row onto, before or after another, or press Alt and an arrow key. */
export const Movable: Story = {
  render: function Movable(args) {
    const [items, setItems] = useState(args.items);
    return (
      <Tree {...args} items={items} onItemMove={(move) => setItems(moveTreeItem(items, move))} />
    );
  },
};

/** `dragHandle` is for a finger, which scrolls everywhere else. */
export const MovableWithHandles: Story = {
  args: { dragHandle: true },
  render: function MovableWithHandles(args) {
    const [items, setItems] = useState(args.items);
    return (
      <Tree {...args} items={items} onItemMove={(move) => setItems(moveTreeItem(items, move))} />
    );
  },
};
