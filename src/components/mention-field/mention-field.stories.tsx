import type { Meta, StoryObj } from "@storybook/react";

import { Avatar } from "uireload/components/avatar";
import { MentionField, type MentionOption } from "uireload/components/mention-field";

const people: MentionOption[] = [
  { value: "asha", label: "Asha Rao", description: "Design" },
  { value: "arun", label: "Arun Mehta", description: "Finance" },
  { value: "vikram", label: "Vikram Shah", description: "Engineering" },
  { value: "noor", label: "Noor Khan", description: "On leave", disabled: true },
].map((person) => ({ ...person, icon: <Avatar size="sm" initials={person.label.slice(0, 1)} /> }));

const meta = {
  title: "Components/MentionField",
  component: MentionField,
  args: {
    label: "Comment",
    options: people,
    placeholder: "Write a comment, and type @ to mention someone",
    fullWidth: true,
  },
  argTypes: {
    variant: { control: "inline-radio", options: ["outline", "soft"] },
    size: { control: "inline-radio", options: ["sm", "md", "lg"] },
  },
  decorators: [
    (Story) => (
      <div style={{ inlineSize: "28rem", maxInlineSize: "100%" }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof MentionField>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Type `@` and a few letters. The names that are in the text are coloured. */
export const Default: Story = {
  args: { defaultValue: "@Asha Rao can you look at the chart? cc @Vikram Shah " },
};

/** `triggers` opens a different list for each sign: people for `@`, topics for `#`. */
export const PeopleAndTopics: Story = {
  args: {
    triggers: [
      { sign: "@", options: people },
      {
        sign: "#",
        options: ["design", "launch", "bugs"].map((topic) => ({ value: topic, label: topic })),
      },
    ],
    defaultValue: "#launch is on Monday, @Arun Mehta ",
  },
};

/** A function for `options` asks a server. An answer to an older question is not shown. */
export const FromServer: Story = {
  args: {
    options: (query: string) =>
      new Promise<MentionOption[]>((resolve) => {
        const found = people.filter((one) => one.label.toLowerCase().includes(query.toLowerCase()));
        setTimeout(() => resolve(found), 500);
      }),
  },
};

/** `onSubmit` makes `Enter` send the message, as in a chat. `Shift` with `Enter` starts a new line. */
export const Chat: Story = {
  args: {
    label: "Message",
    minRows: 1,
    maxRows: 4,
    variant: "filled",
    onSubmit: () => undefined,
    placeholder: "Message #design",
  },
};

/** `invalid` with the reason in `helperText`. */
export const Invalid: Story = {
  args: { invalid: true, helperText: "Write something first." },
};

/** Right to left in the dark scheme. */
export const DarkRtl: Story = {
  args: { defaultValue: "@Asha Rao " },
  globals: { scheme: "dark", direction: "rtl" },
};

/** The label rests in the box until there is a value, beside fields that do the same. */
export const FloatingLabel: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "1.25rem", maxWidth: "20rem" }}>
      <MentionField
        {...args}
        label="Comment"
        floatingLabel
        fullWidth
        defaultValue="Thanks for the report"
      />
      <MentionField {...args} label="Empty" floatingLabel fullWidth />
    </div>
  ),
};
