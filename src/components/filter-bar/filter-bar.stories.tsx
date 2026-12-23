import type { Meta, StoryObj } from "@storybook/react";

import { Checkbox } from "uireload/components/checkbox";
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
  { title: "Import a spreadsheet", category: "guides" },
  { title: "Change your shortcuts", category: "guides" },
  { title: "Get an invoice", category: "billing" },
  { title: "Who can see a project", category: "privacy" },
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

/** `filters` puts finer filters in a panel. The button says how many are set. */
export const WithAPanel: Story = {
  render: function Render(args) {
    const [archived, setArchived] = useState(true);
    const [mine, setMine] = useState(false);
    return (
      <FilterBar
        {...args}
        activeFilters={Number(archived) + Number(mine)}
        onFiltersReset={() => {
          setArchived(false);
          setMine(false);
        }}
        filters={
          <>
            <Checkbox label="Archived too" checked={archived} onCheckedChange={setArchived} />
            <Checkbox label="Only mine" checked={mine} onCheckedChange={setMine} />
          </>
        }
      />
    );
  },
};
