import type { Meta, StoryObj } from "@storybook/react";

import { Link } from "uireload/components/link";
import { PageFooter } from "uireload/components/page-footer";

const meta = {
  title: "Secondary components/PageFooter",
  component: PageFooter,
  args: {
    brand: "Gloomp",
    description: "Dictation and small tools that stay on your computer.",
    groups: [
      {
        title: "Product",
        links: [
          { label: "Dictation", href: "#dictation" },
          { label: "Tools", href: "#tools" },
          { label: "Pricing", href: "#pricing" },
        ],
      },
      {
        title: "Help",
        links: [
          { label: "Setup guide", href: "#guide" },
          { label: "Release history", href: "#releases" },
          { label: "Status", href: "#status", external: true },
        ],
      },
      {
        title: "Legal",
        links: [
          { label: "Privacy", href: "#privacy" },
          { label: "Terms", href: "#terms" },
        ],
      },
    ],
    bottomStart: "© 2026 Gloomp",
    bottomEnd: "Made in Pune",
  },
  parameters: { layout: "fullscreen" },
  argTypes: {
    titleAs: { control: false },
    linkComponent: { control: false },
  },
} satisfies Meta<typeof PageFooter>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Brand, three columns of links and a last row. */
export const Default: Story = {};

/** One row is enough for a small site. */
export const Compact: Story = {
  args: {
    brand: undefined,
    description: undefined,
    groups: [],
    bottomEnd: (
      <>
        <Link href="#privacy" size="sm" tone="neutral">
          Privacy
        </Link>
        <Link href="#terms" size="sm" tone="neutral">
          Terms
        </Link>
      </>
    ),
  },
};

/** The columns wrap under the brand on a phone. */
export const Narrow: Story = {
  render: (args) => (
    <div style={{ maxWidth: "22rem" }}>
      <PageFooter {...args} />
    </div>
  ),
};

/** High contrast and right to left. */
export const HighContrastRtl: Story = {
  globals: { scheme: "high-contrast", direction: "rtl" },
};
