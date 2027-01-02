import type { Meta, StoryObj } from "@storybook/react";

import { Breadcrumbs, type BreadcrumbItem } from "uireload/components/breadcrumbs";
import HomeOutlined from "uireload/icons/HomeOutlined";

const ITEMS: BreadcrumbItem[] = [
  { id: "home", label: "Home", href: "#home", icon: <HomeOutlined /> },
  { id: "finance", label: "Finance", href: "#finance" },
  { id: "reports", label: "Reports", href: "#reports" },
  { id: "year", label: "2026", href: "#2026" },
  { id: "quarter", label: "First quarter", href: "#q1" },
  { id: "march", label: "March summary" },
];

const meta = {
  title: "Components/Breadcrumbs",
  component: Breadcrumbs,
  args: { items: ITEMS },
  argTypes: {
    items: { control: false },
    linkComponent: { control: false },
    collapseTo: { control: "inline-radio", options: ["menu", "expand"] },
    size: { control: "inline-radio", options: ["sm", "md", "lg"] },
    underline: { control: "inline-radio", options: ["always", "hover", "none"] },
  },
} satisfies Meta<typeof Breadcrumbs>;

export default meta;
type Story = StoryObj<typeof meta>;

/** The whole path. The last step is the current page. */
export const Default: Story = {};

/** `maxItems` puts the middle steps behind a button that lists them. */
export const Collapsed: Story = { args: { maxItems: 4, itemsAfterCollapse: 2 } };

/** `collapseTo="expand"` opens the path in place. */
export const Expand: Story = { args: { maxItems: 3, collapseTo: "expand" } };

/** `maxItems="auto"` collapses what does not fit. Drag the corner to try it. */
export const FitsItsWidth: Story = {
  args: { maxItems: "auto" },
  render: (args) => (
    <div
      style={{
        border: "1px dashed currentcolor",
        inlineSize: "22rem",
        maxInlineSize: "100%",
        overflow: "auto",
        padding: "0.75rem",
        resize: "horizontal",
      }}
    >
      <Breadcrumbs {...args} />
    </div>
  ),
};

/** Any text or icon as the separator, and the three sizes. */
export const SeparatorsAndSizes: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "1rem" }}>
      <Breadcrumbs {...args} size="sm" separator="/" />
      <Breadcrumbs {...args} size="md" separator="·" underline="always" />
      <Breadcrumbs {...args} size="lg" />
    </div>
  ),
};

/** `structuredData` adds the path for search engines. Nothing looks different: it is in the HTML. */
export const StructuredData: Story = {
  args: { structuredData: { baseUrl: "https://example.com" } },
};

/** Right to left in the high contrast scheme. */
export const HighContrastRtl: Story = {
  args: { maxItems: 4 },
  globals: { scheme: "high-contrast", direction: "rtl" },
};
