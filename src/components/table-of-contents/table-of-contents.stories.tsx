import { useRef } from "react";
import type { Meta, StoryObj } from "@storybook/react";

import { TableOfContents } from "uireload/components/table-of-contents";
import { Text } from "uireload/components/text";

const meta = {
  title: "Secondary components/TableOfContents",
  component: TableOfContents,
  args: {
    items: [
      { id: "toc-start", label: "Getting started" },
      { id: "toc-install", label: "Install", level: 2 },
      { id: "toc-setup", label: "Set up the theme", level: 2 },
      { id: "toc-use", label: "Use a component" },
      { id: "toc-help", label: "Get help" },
    ],
  },
  argTypes: {
    content: { control: false },
    items: { control: false },
    size: { control: "inline-radio", options: ["sm", "md", "lg"] },
  },
  decorators: [
    (Story) => (
      <div style={{ maxInlineSize: "40rem" }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof TableOfContents>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Headings as data, in two levels. */
export const Default: Story = { args: { active: "toc-install" } };

/** `content` reads the headings from the page. Scroll the text to see the mark move. */
export const FromContent: Story = {
  args: { items: undefined, sticky: true, title: "In this guide" },
  render: function Render(args) {
    const content = useRef<HTMLDivElement>(null);
    return (
      <div
        /* Room for the keyboard to scroll it. */
        tabIndex={0}
        role="region"
        aria-label="Guide"
        style={{ blockSize: "18rem", display: "flex", gap: "1rem", overflow: "auto" }}
      >
        <div ref={content} style={{ flex: "1 1 9rem" }}>
          {["Plan", "Build", "Test", "Release"].map((name) => (
            <section key={name}>
              <Text as="h2" variant="h4" id={`guide-${name.toLowerCase()}`}>
                {name}
              </Text>
              <Text gutterBottom>
                Write down what has to be true at the end of this step, and who decides that it is.
                Keep it short enough to read again before the next one.
              </Text>
              <Text gutterBottom>
                Leave out what everyone knows. Link to the rest, and give each link a sentence that
                says why it is worth opening.
              </Text>
            </section>
          ))}
        </div>
        <div style={{ flex: "none", inlineSize: "7rem" }}>
          <TableOfContents {...args} content={content} />
        </div>
      </div>
    );
  },
};

/** The three sizes, without the line. */
export const Sizes: Story = {
  args: { active: "toc-use", line: false },
  render: (args) => (
    <div style={{ display: "flex", flexWrap: "wrap", gap: "2rem" }}>
      <TableOfContents {...args} size="sm" title="Small" />
      <TableOfContents {...args} size="md" title="Medium" />
      <TableOfContents {...args} size="lg" title="Large" />
    </div>
  ),
};

/** Right to left in the high contrast scheme. */
export const HighContrastRtl: Story = {
  args: { active: "toc-install" },
  globals: { scheme: "high-contrast", direction: "rtl" },
};
