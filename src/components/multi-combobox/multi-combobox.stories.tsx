import type { Meta, StoryObj } from "@storybook/react";

import { Avatar } from "uireload/components/avatar";
import { MultiCombobox, type MultiComboboxOption } from "uireload/components/multi-combobox";

const PEOPLE: MultiComboboxOption[] = [
  { value: "asha", label: "Asha Rao", description: "asha@example.com", group: "Design" },
  { value: "mei", label: "Mei Tanaka", description: "mei@example.com", group: "Design" },
  {
    value: "vikram",
    label: "Vikram Shah",
    description: "vikram@example.com",
    group: "Engineering",
  },
  { value: "lena", label: "Lena Fischer", description: "lena@example.com", group: "Engineering" },
  {
    value: "tom",
    label: "Tom Okafor",
    description: "On leave",
    group: "Engineering",
    disabled: true,
  },
  { value: "sofia", label: "Sofía Marín", description: "sofia@example.com", group: "Finance" },
];

const meta = {
  title: "Components/MultiCombobox",
  component: MultiCombobox,
  args: {
    label: "Reviewers",
    placeholder: "Search people",
    options: PEOPLE,
    defaultValue: PEOPLE.slice(0, 2),
    style: { inlineSize: "26rem" },
  },
  argTypes: {
    options: { control: false },
    defaultValue: { control: false },
    size: { control: "inline-radio", options: ["sm", "md", "lg"] },
    tone: {
      control: "inline-radio",
      options: ["primary", "secondary", "success", "warning", "danger", "info", "neutral"],
    },
  },
} satisfies Meta<typeof MultiCombobox>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Options under headings, with a second line that is searched too. */
export const Default: Story = {};

/** A row that chooses everything listed. */
export const SelectAll: Story = { args: { showSelectAll: true } };

/** `onCreateOption` accepts new text, and `separators` takes a pasted list. */
export const Tags: Story = {
  args: {
    label: "Tags",
    placeholder: "Add a tag",
    helperText: "Type a comma to add. Paste a list to add them all.",
    options: ["invoice", "tax", "travel", "payroll"].map((tag) => ({ value: tag, label: tag })),
    defaultValue: [{ value: "tax", label: "tax" }],
    separators: [","],
    onCreateOption: (text) => ({ value: text.toLowerCase(), label: text }),
  },
};

/** At most three, and a count in place of the chips that do not fit while the field is not in use. */
export const Limits: Story = {
  render: (args) => (
    <div
      style={{ display: "grid", gap: "1rem", gridTemplateColumns: "100%", justifyItems: "start" }}
    >
      <MultiCombobox {...args} maxSelected={3} helperText="Up to three" />
      <MultiCombobox {...args} defaultValue={PEOPLE.slice(0, 4)} maxVisibleChips={1} />
    </div>
  ),
};

/** `renderOption` and `renderChip` draw the content; the roles and the keyboard stay as they are. */
export const CustomContent: Story = {
  args: {
    hideSelected: true,
    renderOption: (option) => {
      const { label } = option as MultiComboboxOption;
      const initials = label.split(" ").map((word) => word.charAt(0));
      return (
        <>
          <Avatar initials={initials.join("")} size="sm" />
          {label}
        </>
      );
    },
  },
};

/** The three sizes and the states. */
export const SizesAndStates: Story = {
  render: (args) => (
    <div
      style={{ display: "grid", gap: "1rem", gridTemplateColumns: "100%", justifyItems: "start" }}
    >
      {(["sm", "md", "lg"] as const).map((size) => (
        <MultiCombobox key={size} {...args} label={size} size={size} />
      ))}
      <MultiCombobox {...args} label="Disabled" disabled />
      <MultiCombobox {...args} label="Invalid" invalid required helperText="Choose someone else" />
      <MultiCombobox {...args} label="Empty" defaultValue={[]} tone="neutral" />
    </div>
  ),
};

/** `highlightMatches` marks what was typed in each option. Type "an". */
export const HighlightMatches: Story = { args: { highlightMatches: true } };

/** Right to left in the high contrast scheme. */
export const HighContrastRtl: Story = {
  globals: { scheme: "high-contrast", direction: "rtl" },
};

/** The label rests in the box until there is a value, beside fields that do the same. */
export const FloatingLabel: Story = {
  render: () => (
    <div style={{ display: "grid", gap: "1.25rem", maxWidth: "20rem" }}>
      <MultiCombobox
        options={PEOPLE}
        label="Reviewers"
        floatingLabel
        fullWidth
        defaultValue={PEOPLE.slice(0, 2)}
      />
      <MultiCombobox options={PEOPLE} label="Empty" floatingLabel fullWidth />
    </div>
  ),
};
