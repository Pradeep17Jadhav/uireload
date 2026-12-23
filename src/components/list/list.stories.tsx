import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react";

import { IconButton } from "uireload/components/icon-button";
import {
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  ListSubheader,
} from "uireload/components/list";
import HomeOutlined from "uireload/icons/HomeOutlined";
import MoreVert from "uireload/icons/MoreVert";
import SettingsOutlined from "uireload/icons/SettingsOutlined";
import WalletOutlined from "uireload/icons/WalletOutlined";

const meta = {
  title: "Components/List",
  component: List,
  args: { dense: false, disablePadding: false },
} satisfies Meta<typeof List>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: (args) => (
    <div
      style={{
        padding: "2rem",
        maxWidth: "22rem",
      }}
    >
      <List {...args} subheader={<ListSubheader>Navigation</ListSubheader>}>
        <ListItem disablePadding>
          <ListItemButton href="#overview" selected>
            <ListItemIcon>
              <HomeOutlined />
            </ListItemIcon>
            <ListItemText primary="Overview" />
          </ListItemButton>
        </ListItem>
        <ListItem
          disablePadding
          secondaryAction={
            <IconButton aria-label="Account options" size="sm">
              <MoreVert />
            </IconButton>
          }
        >
          <ListItemButton href="#savings">
            <ListItemIcon>
              <WalletOutlined />
            </ListItemIcon>
            <ListItemText primary="Savings" secondary="₹1,20,000" />
          </ListItemButton>
        </ListItem>
        <ListItem disablePadding>
          <ListItemButton disabled>
            <ListItemIcon>
              <SettingsOutlined />
            </ListItemIcon>
            <ListItemText primary="Settings" secondary="Unavailable" />
          </ListItemButton>
        </ListItem>
      </List>
    </div>
  ),
};

/** `marker` turns a list of plain text into prose, with bullets or numbers. */
export const Markers: Story = {
  render: () => (
    <div style={{ display: "grid", gap: "1rem", maxWidth: "28rem", padding: "2rem" }}>
      <List marker="disc">
        <ListItem>Fixed the export button on small screens.</ListItem>
        <ListItem>
          Added keyboard shortcuts for every tool, including the ones that open a panel of options.
        </ListItem>
      </List>
      <List marker="decimal">
        <ListItem>Open the settings page.</ListItem>
        <ListItem>Choose a theme.</ListItem>
      </List>
    </div>
  ),
};

/** The order is yours to keep. Drag a handle, or focus it and press an arrow key. */
export const Reorderable: Story = {
  render: function Reorderable(args) {
    const [order, setOrder] = useState(["Overview", "Accounts", "Reports", "Settings"]);
    return (
      <div style={{ padding: "2rem", maxWidth: "22rem" }}>
        <List {...args} aria-label="Menu order" onReorder={setOrder}>
          {order.map((name) => (
            <ListItem key={name} value={name} divider>
              <ListItemText primary={name} />
            </ListItem>
          ))}
        </List>
      </div>
    );
  },
};
