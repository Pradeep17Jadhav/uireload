import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react";

import { Badge } from "uireload/components/badge";
import { Button } from "uireload/components/button";
import { CommandPalette, type CommandItem } from "uireload/components/command-palette";
import CartOutlined from "uireload/icons/CartOutlined";
import HomeOutlined from "uireload/icons/HomeOutlined";
import SettingsOutlined from "uireload/icons/SettingsOutlined";

const items: CommandItem[] = [
  { id: "home", label: "Home", group: "Pages", icon: <HomeOutlined />, keywords: ["start"] },
  {
    id: "orders",
    label: "Orders",
    group: "Pages",
    icon: <CartOutlined />,
    description: "Everything that was bought",
    endAdornment: <Badge content={4} label="4 new" />,
  },
  {
    id: "settings",
    label: "Settings",
    group: "Pages",
    icon: <SettingsOutlined />,
    shortcut: "mod+,",
  },
  { id: "new", label: "New invoice", group: "Actions", shortcut: "mod+i", keywords: ["bill"] },
  {
    id: "theme",
    label: "Change theme",
    group: "Actions",
    items: [
      { id: "light", label: "Light", description: "For bright rooms" },
      { id: "dark", label: "Dark", description: "For the evening" },
      { id: "contrast", label: "High contrast" },
    ],
  },
  { id: "export", label: "Export as PDF", group: "Actions", disabled: true },
  { id: "delete", label: "Delete this project", group: "Actions", destructive: true },
];

const meta = {
  title: "Components/CommandPalette",
  component: CommandPalette,
  args: { items },
  argTypes: {
    items: { control: false },
    size: { control: "inline-radio", options: ["sm", "md", "lg"] },
    display: { control: "inline-radio", options: ["dialog", "inline"] },
  },
} satisfies Meta<typeof CommandPalette>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Press Ctrl or Command and K, or the button. Then type, and choose with the arrow keys and Enter. */
export const Default: Story = {
  render: function Default(args) {
    const [open, setOpen] = useState(false);
    const [last, setLast] = useState("nothing yet");
    return (
      <>
        <Button onClick={() => setOpen(true)}>Search commands</Button>
        <p>Last choice: {last}</p>
        <CommandPalette
          {...args}
          open={open}
          onOpenChange={setOpen}
          onSelect={(item) => setLast(item.label)}
        />
      </>
    );
  },
};

/** `display="inline"` draws it where it stands, such as on a start page. */
export const Inline: Story = { args: { display: "inline" } };

/** An item with `items` opens a list of its own. Backspace in the empty field goes back. */
export const ListsInLists: Story = {
  args: { display: "inline", query: "dark", label: "Themes" },
  parameters: { docs: { description: { story: "Search finds what is inside other lists too." } } },
};

/** `recent` puts the last choices first, for as long as nothing is searched for. */
export const Recent: Story = { args: { display: "inline", recent: ["new", "dark"] } };

/** `actions` puts more to do with an item at the end of its row: a press, or the right arrow key and Enter. */
export const RowActions: Story = {
  args: {
    display: "inline",
    label: "Reports",
    items: ["Sales", "Visitors", "Returns"].map((label, index) => ({
      id: label,
      label,
      description: "Opens as it was left",
      actions: ["Day", "Week", "Month"].map((view, at) => ({
        id: view,
        label: view,
        current: index === 0 && at === 1,
      })),
    })),
  },
};

/** `renderPreview` shows more about the highlighted item, where there is room for it. */
export const Preview: Story = {
  args: {
    display: "inline",
    renderPreview: (item) => (
      <>
        <strong>{item.label}</strong>
        <p>{item.description ?? "Press Enter to choose it."}</p>
      </>
    ),
  },
};

const people = ["Asha Rao", "Ben Cole", "Mia Lang", "Vikram Shah", "Zoe Adler"];

/** Results from a server: `filter={false}` shows them as they come, and `loading` says they are on their way. */
export const FromAServer: Story = {
  args: { display: "inline", placeholder: "Search people", label: "People" },
  render: function FromAServer(args) {
    const [found, setFound] = useState<CommandItem[]>([]);
    const [loading, setLoading] = useState(false);
    return (
      <CommandPalette
        {...args}
        items={found}
        filter={false}
        loading={loading}
        empty={(query) =>
          query === "" ? "Type a name, such as Asha" : `Nobody is called ${query}`
        }
        onQueryChange={(query) => {
          setLoading(true);
          setTimeout(() => {
            setFound(
              people
                .filter((name) => query !== "" && name.toLowerCase().includes(query.toLowerCase()))
                .map((name) => ({ id: name, label: name }))
            );
            setLoading(false);
          }, 500);
        }}
      />
    );
  },
};

/** The three sizes. */
export const Sizes: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "1rem" }}>
      <CommandPalette
        {...args}
        display="inline"
        size="sm"
        label="Small"
        items={items.slice(0, 3)}
      />
      <CommandPalette
        {...args}
        display="inline"
        size="lg"
        label="Large"
        items={items.slice(0, 3)}
      />
    </div>
  ),
};

/** Right to left in the dark scheme. */
export const DarkRtl: Story = {
  args: { display: "inline" },
  globals: { scheme: "dark", direction: "rtl" },
};

/** The high contrast scheme. */
export const HighContrast: Story = {
  args: { display: "inline" },
  globals: { scheme: "high-contrast" },
};
