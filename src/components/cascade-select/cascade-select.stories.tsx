import type { Meta, StoryObj } from "@storybook/react";

import { CascadeSelect, type CascadeSelectOption } from "uireload/components/cascade-select";

const named = (...labels: string[]): CascadeSelectOption[] =>
  labels.map((label) => ({ value: label.toLowerCase(), label }));

const places: CascadeSelectOption[] = [
  {
    value: "in",
    label: "India",
    options: [
      { value: "mh", label: "Maharashtra", options: named("Mumbai", "Nagpur", "Pune") },
      { value: "ka", label: "Karnataka", options: named("Bengaluru", "Mysuru") },
      { value: "ga", label: "Goa", disabled: true },
    ],
  },
  {
    value: "de",
    label: "Germany",
    options: [
      { value: "by", label: "Bavaria", options: named("Munich", "Nuremberg") },
      { value: "be", label: "Berlin" },
    ],
  },
  { value: "sg", label: "Singapore" },
];

const meta = {
  title: "Components/CascadeSelect",
  component: CascadeSelect,
  args: { label: "City", levels: ["Country", "State", "City"], options: places },
  argTypes: {
    expandOn: { control: "inline-radio", options: ["click", "hover"] },
    display: { control: "inline-radio", options: ["path", "last"] },
    variant: { control: "inline-radio", options: ["outline", "soft"] },
    size: { control: "inline-radio", options: ["sm", "md", "lg"] },
    options: { control: false },
  },
  decorators: [
    (Story) => (
      <div style={{ inlineSize: "20rem", maxInlineSize: "100%" }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof CascadeSelect>;

export default meta;
/** Something that is open covers the docs page, so there it gets a frame of its own. */
const ownFrame = (height: number) => ({
  docs: { story: { inline: false, height: `${height}px` } },
});

type Story = StoryObj<typeof meta>;

/** Country, state, city. The field shows the whole way. */
export const Default: Story = { args: { defaultValue: ["in", "mh", "pune"], fullWidth: true } };

/** Each step is a column that slides in beside the last. `showLevels` names them. */
export const Open: Story = {
  args: {
    defaultValue: ["in", "mh", "pune"],
    defaultOpen: true,
    showLevels: true,
    fullWidth: true,
  },
  parameters: ownFrame(300),
};

/** `expandOn="hover"` opens the next step under the mouse. A finger and the keyboard still press. */
export const OnHover: Story = { args: { expandOn: "hover", fullWidth: true } };

/** `parentsSelectable` lets people stop at any step, such as a whole country. */
export const AnyStep: Story = {
  args: { parentsSelectable: true, display: "last", defaultValue: ["in"], fullWidth: true },
};

/** `loadOptions` brings the next step when it is asked for, once for each option. */
export const FromServer: Story = {
  args: {
    fullWidth: true,
    options: [
      { value: "in", label: "India", hasOptions: true },
      { value: "de", label: "Germany", hasOptions: true },
    ],
    loadOptions: (path) =>
      new Promise((resolve) => {
        const from = places.find((place) => place.value === path[0]?.value);
        setTimeout(
          () => resolve((from?.options ?? []).map(({ value, label }) => ({ value, label }))),
          800
        );
      }),
  },
};

/** `searchable` finds a way by any of its words. */
export const Searchable: Story = {
  args: { searchable: true, defaultOpen: true, fullWidth: true },
  parameters: ownFrame(320),
};

/** Sizes, a filled field, and the states of any field. */
export const States: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "1.25rem" }}>
      <CascadeSelect {...args} fullWidth size="sm" defaultValue={["sg"]} />
      <CascadeSelect {...args} fullWidth size="lg" variant="filled" defaultValue={["sg"]} />
      <CascadeSelect {...args} fullWidth required invalid helperText="Choose a city." />
      <CascadeSelect {...args} fullWidth disabled defaultValue={["sg"]} />
    </div>
  ),
};

/** Right to left in the dark scheme. The columns go the other way too. */
export const DarkRtl: Story = {
  args: { defaultValue: ["in", "mh", "pune"], defaultOpen: true, fullWidth: true },
  globals: { scheme: "dark", direction: "rtl" },
};

/** The label rests in the box until there is a value, beside fields that do the same. */
export const FloatingLabel: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "1.25rem", maxWidth: "20rem" }}>
      <CascadeSelect
        {...args}
        label="City"
        floatingLabel
        fullWidth
        defaultValue={["in", "mh", "pune"]}
      />
      <CascadeSelect {...args} label="Empty" floatingLabel fullWidth />
    </div>
  ),
};
