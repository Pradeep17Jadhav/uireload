import type { Meta, StoryObj } from "@storybook/react";

import { ThemeSwitch } from "uireload/components/theme-switch";

const row = { alignItems: "center", display: "flex", flexWrap: "wrap", gap: "1.5rem" } as const;

const meta = {
  title: "Secondary components/ThemeSwitch",
  component: ThemeSwitch,
  /* A key of its own, so the stories do not change a choice saved by an app on the same address. */
  args: { storageKey: "uireload-story-scheme" },
  argTypes: {
    appearance: { control: "inline-radio", options: ["segmented", "menu", "toggle"] },
    size: { control: "inline-radio", options: ["sm", "md", "lg"] },
    variant: { control: "inline-radio", options: ["ghost", "outline", "soft", "solid"] },
  },
} satisfies Meta<typeof ThemeSwitch>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Every choice in view. It changes the scheme of this page. */
export const Default: Story = {};

/** With the names written out, for a settings page. */
export const WithLabels: Story = { args: { showLabels: true } };

/** One button that opens the choices, or that goes between light and dark. Both suit a header. */
export const Compact: Story = {
  render: (args) => (
    <div style={row}>
      <ThemeSwitch {...args} appearance="menu" variant="outline" />
      <ThemeSwitch {...args} appearance="toggle" variant="outline" />
    </div>
  ),
};

/** Three sizes, and a high contrast choice as well. */
export const SizesAndOptions: Story = {
  args: { options: ["light", "dark", "high-contrast", "system"] },
  render: (args) => (
    <div style={row}>
      <ThemeSwitch {...args} size="sm" label="Theme, small" />
      <ThemeSwitch {...args} size="md" label="Theme, medium" />
      <ThemeSwitch {...args} size="lg" label="Theme, large" />
    </div>
  ),
};
