import type { Meta, StoryObj } from "@storybook/react";

import { Sparkline } from "uireload/components/sparkline";
import { StatGroup } from "uireload/components/stat-group";
import { Text } from "uireload/components/text";
import { Tile } from "uireload/components/tile";
import BoltOutlined from "uireload/icons/BoltOutlined";
import CloudOutlined from "uireload/icons/CloudOutlined";
import LockOutlined from "uireload/icons/LockOutlined";

const meta = {
  title: "Secondary components/StatGroup",
  component: StatGroup,
  args: {
    items: [
      { value: "12", label: "projects" },
      { value: "48", label: "team members" },
      { value: "0", label: "overdue tasks" },
      { value: "96%", label: "on schedule" },
    ],
  },
  argTypes: {
    layout: { control: "inline-radio", options: ["joined", "plain", "cards"] },
    align: { control: "inline-radio", options: ["start", "center"] },
    columns: { control: "inline-radio", options: [1, 2, 3, 4] },
    size: { control: "inline-radio", options: ["sm", "md", "lg"] },
    tone: {
      control: "inline-radio",
      options: ["primary", "secondary", "success", "warning", "danger", "info", "neutral"],
    },
  },
} satisfies Meta<typeof StatGroup>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Four figures in one frame. */
export const Default: Story = {};

/** Icons sit before the figure, and a description under the label. */
export const WithIcons: Story = {
  args: {
    align: "start",
    tone: "primary",
    items: [
      { value: "120 ms", label: "Response", description: "Median", icon: <BoltOutlined /> },
      { value: "99.98%", label: "Uptime", description: "Last 90 days", icon: <CloudOutlined /> },
      { value: "0", label: "Open incidents", description: "Since March", icon: <LockOutlined /> },
    ],
  },
};

/** `plain` has no frame, for a strip inside another surface. */
export const Plain: Story = {
  args: { layout: "plain", align: "start", size: "sm" },
  render: (args) => (
    <Tile>
      <Text variant="h4" gutterBottom>
        This week
      </Text>
      <StatGroup {...args} />
    </Tile>
  ),
};

/** Every size. */
export const Sizes: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "1rem" }}>
      {(["sm", "md", "lg"] as const).map((size) => (
        <StatGroup key={size} {...args} size={size} />
      ))}
    </div>
  ),
};

/** The strip follows its own width: two columns here, with the odd last figure on a row of its own. */
export const Narrow: Story = {
  args: {
    items: [
      { value: "₹12.4L", label: "Invested" },
      { value: "₹15.1L", label: "Current value" },
      { value: "21.8%", label: "Return" },
    ],
  },
  render: (args) => (
    <div style={{ maxWidth: "22rem" }}>
      <StatGroup {...args} />
    </div>
  ),
};

/** High contrast and right to left. */
export const HighContrastRtl: Story = {
  globals: { scheme: "high-contrast", direction: "rtl" },
};

/** `trend` says how much a figure changed, and `chart` puts a small chart under it. */
export const Trends: Story = {
  args: {
    align: "start",
    items: [
      {
        value: "€48k",
        label: "revenue",
        trend: 12.4,
        chart: <Sparkline values={[3, 5, 4, 7, 6, 9]} label="Revenue" fullWidth />,
      },
      {
        value: "€31k",
        label: "costs",
        trend: 4.1,
        lowerIsBetter: true,
        chart: <Sparkline values={[4, 4, 5, 5, 6, 6]} label="Costs" fullWidth />,
      },
      {
        value: "214",
        label: "orders",
        trend: -2.3,
        tone: "neutral",
        chart: <Sparkline values={[8, 7, 7, 6, 7, 6]} label="Orders" fullWidth />,
      },
    ],
  },
};

/** Placeholders until the figures are there. */
export const Loading: Story = { args: { loading: true } };

/** `layout="cards"` makes a card of each figure, in up to six columns. A `hint` explains a figure in a tooltip on its label. */
export const Cards: Story = {
  args: {
    layout: "cards",
    columns: 5,
    align: "start",
    items: [
      { value: "62%", label: "Win rate", hint: "Trades with a profit, of all closed trades" },
      { value: "1.8", label: "Profit factor", hint: "All profits divided by all losses" },
      { value: "4,120", label: "Net profit", tone: "success" },
      { value: "-640", label: "Worst day", tone: "danger" },
      { value: "48", label: "Trades" },
    ],
  },
};
