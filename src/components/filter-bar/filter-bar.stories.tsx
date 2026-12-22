import type { Meta, StoryObj } from "@storybook/react";

import { useState } from "react";

import { Button } from "uireload/components/button";
import { FilterBar } from "uireload/components/filter-bar";
import { Text } from "uireload/components/text";

const meta = {
  title: "Secondary components/FilterBar",
  component: FilterBar,
  args: {
    searchPlaceholder: "Search articles",
    options: [
      { value: "all", label: "All" },
      { value: "guides", label: "Guides" },
      { value: "billing", label: "Billing" },
      { value: "privacy", label: "Privacy" },
      { value: "releases", label: "Releases" },
    ],
    defaultValue: "all",
  },
  argTypes: {
    size: { control: "inline-radio", options: ["sm", "md", "lg"] },
    tone: {
      control: "inline-radio",
      options: ["primary", "secondary", "success", "warning", "danger", "info", "neutral"],
    },
  },
} satisfies Meta<typeof FilterBar>;

export default meta;
type Story = StoryObj<typeof meta>;

/** A search field and a row of categories. */
export const Default: Story = {};

const ARTICLES = [
  { title: "Install on Windows", category: "guides" },
  { title: "Change the shortcut", category: "guides" },
  { title: "Get an invoice", category: "billing" },
  { title: "What is stored on your computer", category: "privacy" },
  { title: "Version 1.4", category: "releases" },
];

/** Filtering a list. `status` is announced each time the count changes. */
export const Controlled: Story = {
  render: function Render(args) {
    const [query, setQuery] = useState("");
    const [category, setCategory] = useState("all");
    const results = ARTICLES.filter(
      (article) =>
        (category === "all" || article.category === category) &&
        article.title.toLowerCase().includes(query.trim().toLowerCase())
    );

    return (
      <div style={{ display: "grid", gap: "1rem" }}>
        <FilterBar
          {...args}
          defaultValue={undefined}
          searchValue={query}
          onSearchChange={setQuery}
          value={category}
          onValueChange={setCategory}
          status={results.length === 1 ? "1 article" : `${results.length} articles`}
        />
        {results.map((article) => (
          <Text key={article.title}>{article.title}</Text>
        ))}
      </div>
    );
  },
};

/** Controls that belong to the list sit at the end. */
export const WithActions: Story = {
  args: { size: "sm", actions: <Button size="sm">New article</Button> },
};

/** On a phone the field takes a row and the pills wrap. */
export const Narrow: Story = {
  render: (args) => (
    <div style={{ maxWidth: "20rem" }}>
      <FilterBar {...args} status="24 articles" />
    </div>
  ),
};

/** High contrast and right to left. */
export const HighContrastRtl: Story = {
  globals: { scheme: "high-contrast", direction: "rtl" },
};
