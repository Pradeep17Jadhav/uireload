import type { Meta, StoryObj } from "@storybook/react";

import { Kbd } from "uireload/components/kbd";

const meta = {
  title: "Components/Kbd",
  component: Kbd,
  args: { keys: "mod+k" },
  argTypes: {
    children: { control: false },
    size: { control: "inline-radio", options: ["sm", "md", "lg"] },
  },
} satisfies Meta<typeof Kbd>;

export default meta;
type Story = StoryObj<typeof meta>;

/** `mod` is ⌘ on a Mac and Ctrl elsewhere. */
export const Default: Story = {};

/** In a sentence it stays with its line. */
export const InText: Story = {
  render: () => (
    <p
      style={{
        color: "var(--uir-text)",
        fontFamily: "var(--uir-font-family)",
        lineHeight: "var(--uir-line-height)",
        maxInlineSize: "24rem",
      }}
    >
      Press <Kbd keys="mod+k" /> to search, <Kbd keys="arrowup" /> and <Kbd keys="arrowdown" /> to
      go through the results, and <Kbd keys="escape" /> to close.
    </p>
  ),
};

/** `children` is one key as you write it. */
export const OwnKey: Story = { args: { keys: undefined, children: "F1" } };

/** Three sizes, with several keys. */
export const Sizes: Story = {
  render: () => (
    <div style={{ alignItems: "center", display: "flex", flexWrap: "wrap", gap: "1rem" }}>
      <Kbd size="sm" keys="ctrl+shift+p" />
      <Kbd size="md" keys="ctrl+shift+p" />
      <Kbd size="lg" keys="ctrl+shift+p" />
    </div>
  ),
};

/** Right to left in the dark scheme. The keys keep their order. */
export const DarkRtl: Story = {
  ...InText,
  globals: { scheme: "dark", direction: "rtl" },
};
