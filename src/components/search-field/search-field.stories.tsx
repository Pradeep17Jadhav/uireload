import { useEffect, useState } from "react";
import type { Meta, StoryObj } from "@storybook/react";

import { SearchField } from "uireload/components/search-field";

const meta = {
  title: "Components/SearchField",
  component: SearchField,
  args: { placeholder: "Search orders", style: { inlineSize: "20rem" } },
  argTypes: {
    shape: { control: "inline-radio", options: ["rounded", "pill"] },
    variant: { control: "inline-radio", options: ["outline", "soft"] },
    size: { control: "inline-radio", options: ["sm", "md", "lg"] },
    submitButton: { control: "boolean" },
    tone: {
      control: "inline-radio",
      options: ["primary", "secondary", "success", "warning", "danger", "info", "neutral"],
    },
  },
} satisfies Meta<typeof SearchField>;

export default meta;
type Story = StoryObj<typeof meta>;

const column = {
  display: "grid",
  gap: "1rem",
  gridTemplateColumns: "100%",
  justifyItems: "start",
} as const;

/** The clear button appears with the first letter. */
export const Default: Story = {};

/** `searchDelay` searches when typing pauses, and `loading` shows it at work. */
export const SearchAsYouType: Story = {
  args: { label: "Customers", searchDelay: 300 },
  render: function Render(args) {
    const [query, setQuery] = useState("");
    const [loading, setLoading] = useState(false);
    useEffect(() => {
      if (!loading) return;
      const timer = setTimeout(() => setLoading(false), 900);
      return () => clearTimeout(timer);
    }, [loading, query]);
    return (
      <SearchField
        {...args}
        loading={loading}
        helperText={query === "" ? "Type a name" : loading ? "Searching" : `Results for “${query}”`}
        onSearch={(text) => {
          setQuery(text);
          setLoading(text !== "");
        }}
      />
    );
  },
};

/** An icon or text on the button. */
export const WithButton: Story = {
  render: (args) => (
    <div style={column}>
      <SearchField {...args} submitButton />
      <SearchField {...args} submitButton="Search" />
      <SearchField {...args} submitButton shape="pill" size="lg" />
    </div>
  ),
};

/** Press the key from anywhere on the page to jump to the field. */
export const Shortcut: Story = {
  render: (args) => (
    <div style={column}>
      <SearchField {...args} shortcut="/" />
      <SearchField {...args} shortcut="mod+k" shape="pill" variant="filled" />
    </div>
  ),
};

/** Shapes, fills and sizes. */
export const Appearance: Story = {
  args: { defaultValue: "Asha" },
  render: (args) => (
    <div style={column}>
      {(["sm", "md", "lg"] as const).map((size) => (
        <div
          key={size}
          style={{ display: "flex", flexWrap: "wrap", gap: "1rem", inlineSize: "100%" }}
        >
          <SearchField {...args} size={size} />
          <SearchField {...args} size={size} shape="pill" variant="filled" />
        </div>
      ))}
      <SearchField {...args} disabled />
      <SearchField {...args} invalid helperText="Use at least three letters" />
    </div>
  ),
};

/** Right to left in the high contrast scheme. */
export const HighContrastRtl: Story = {
  args: { submitButton: true, defaultValue: "Asha" },
  globals: { scheme: "high-contrast", direction: "rtl" },
};

/** The label rests in the box until there is a value, beside fields that do the same. */
export const FloatingLabel: Story = {
  render: () => (
    <div style={{ display: "grid", gap: "1.25rem", maxWidth: "20rem" }}>
      <SearchField label="Customers" floatingLabel fullWidth defaultValue="Asha" />
      <SearchField label="Empty" floatingLabel fullWidth />
    </div>
  ),
};
