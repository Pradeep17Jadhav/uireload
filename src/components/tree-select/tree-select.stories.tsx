import type { Meta, StoryObj } from "@storybook/react";

import { Button } from "uireload/components/button";
import { TreeSelect } from "uireload/components/tree-select";

const departments = [
  {
    id: "engineering",
    label: "Engineering",
    items: [
      { id: "web", label: "Web" },
      { id: "mobile", label: "Mobile" },
      {
        id: "platform",
        label: "Platform",
        items: [
          { id: "data", label: "Data" },
          { id: "security", label: "Security" },
        ],
      },
    ],
  },
  {
    id: "design",
    label: "Design",
    items: [
      { id: "product", label: "Product design" },
      { id: "brand", label: "Brand" },
    ],
  },
  { id: "finance", label: "Finance" },
  { id: "legal", label: "Legal", disabled: true },
];

const meta = {
  title: "Components/TreeSelect",
  component: TreeSelect,
  args: { label: "Department", items: departments },
  argTypes: {
    variant: { control: "inline-radio", options: ["outline", "soft"] },
    size: { control: "inline-radio", options: ["sm", "md", "lg"] },
    valueItems: { control: "inline-radio", options: ["top", "leaves", "all"] },
    items: { control: false },
  },
  decorators: [
    (Story) => (
      <div style={{ inlineSize: "20rem", maxInlineSize: "100%" }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof TreeSelect>;

export default meta;
/** Something that is open covers the docs page, so there it gets a frame of its own. */
const ownFrame = (height: number) => ({
  docs: { story: { inline: false, height: `${height}px` } },
});

type Story = StoryObj<typeof meta>;

/** One item of a tree. What is around it is open, so that the choice is in sight. */
export const Default: Story = { args: { defaultValue: ["mobile"], fullWidth: true } };

/** The options, with a search that keeps the way to what it finds. */
export const Open: Story = {
  args: { defaultValue: ["data"], defaultOpen: true, fullWidth: true, guides: true },
  parameters: ownFrame(360),
};

/** `multiple` has a box for each item. One that is whole stands for all that is in it. */
export const Multiple: Story = {
  args: {
    multiple: true,
    defaultValue: ["design", "web"],
    fullWidth: true,
    showSelectAll: true,
    defaultExpanded: "all",
  },
};

/** `maxVisibleChips` keeps the field to one line. */
export const ManyChosen: Story = {
  args: {
    multiple: true,
    maxVisibleChips: 2,
    valueItems: "leaves",
    defaultValue: ["engineering", "finance"],
    fullWidth: true,
  },
};

/** `parentsSelectable={false}` for a choice that has to go to the end, with `showPath` to say where that is. */
export const OnlyTheLastOnes: Story = {
  args: {
    parentsSelectable: false,
    showPath: true,
    defaultValue: ["security"],
    fullWidth: true,
  },
};

/** `footer` holds a button of your own. */
export const WithFooter: Story = {
  args: {
    fullWidth: true,
    footer: (
      <Button size="sm" variant="ghost">
        New department
      </Button>
    ),
  },
};

/** Sizes, a filled field, and the states of any field. */
export const States: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "1.25rem" }}>
      <TreeSelect {...args} fullWidth size="sm" defaultValue={["web"]} />
      <TreeSelect {...args} fullWidth size="lg" variant="filled" defaultValue={["web"]} />
      <TreeSelect {...args} fullWidth required invalid helperText="Choose a department." />
      <TreeSelect {...args} fullWidth disabled defaultValue={["web"]} />
      <TreeSelect {...args} fullWidth loading placeholder="Loading departments" />
    </div>
  ),
};

/** Right to left in the dark scheme. */
export const DarkRtl: Story = {
  args: { multiple: true, defaultValue: ["design", "web"], defaultOpen: true, fullWidth: true },
  globals: { scheme: "dark", direction: "rtl" },
};

/** The label rests in the box until there is a value, beside fields that do the same. */
export const FloatingLabel: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "1.25rem", maxWidth: "20rem" }}>
      <TreeSelect {...args} label="Department" floatingLabel fullWidth defaultValue={["mobile"]} />
      <TreeSelect {...args} label="Empty" floatingLabel fullWidth />
    </div>
  ),
};
