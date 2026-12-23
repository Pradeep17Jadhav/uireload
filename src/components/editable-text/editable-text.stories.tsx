import type { Meta, StoryObj } from "@storybook/react";

import { EditableText } from "uireload/components/editable-text";

const meta = {
  title: "Components/EditableText",
  component: EditableText,
  args: { label: "Report name", defaultValue: "Sales in March" },
  argTypes: {
    trigger: { control: "inline-radio", options: ["press", "double-press", "icon"] },
    icon: { control: "inline-radio", options: ["hover", "always", "none"] },
    onLeave: { control: "inline-radio", options: ["save", "cancel", "keep"] },
    size: { control: "inline-radio", options: ["sm", "md", "lg"] },
  },
} satisfies Meta<typeof EditableText>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Press the text to change it. `Enter` saves, `Escape` puts the old text back. */
export const Default: Story = {};

/** `as="h1"` for the title of a page. The field has the same font, so nothing jumps. */
export const Title: Story = { args: { as: "h1", icon: "always" } };

/** `multiline` for a note. `Enter` starts a new line there, and `Ctrl` with `Enter` saves. */
export const Note: Story = {
  args: {
    label: "Note",
    multiline: true,
    defaultEditing: true,
    fullWidth: true,
    defaultValue: "The numbers for the north are still missing.\nAsha has them on Monday.",
  },
};

/** `validate` says what is wrong, and the text is not saved until it is right. */
export const Validated: Story = {
  args: {
    defaultEditing: true,
    maxLength: 30,
    showCount: true,
    showActions: true,
    validate: (text) => (text.trim().length < 5 ? "Use at least 5 letters." : undefined),
  },
};

/** A promise from `onValueChange` keeps the field busy. This one fails, and nothing that was typed is lost. */
export const SavesOnServer: Story = {
  args: {
    errorText: "Could not save. Try again.",
    onValueChange: () =>
      new Promise((_, reject) => {
        setTimeout(() => reject(new Error("offline")), 1200);
      }),
  },
};

/** With nothing in it, it shows what could be there. */
export const Empty: Story = {
  args: { label: "Description", defaultValue: "", placeholder: "Add a description" },
};

/** `trigger="icon"` leaves the text alone, for a text that holds links or is often copied. */
export const PencilOnly: Story = { args: { trigger: "icon" } };

/** Right to left in the dark scheme. */
export const DarkRtl: Story = {
  args: { defaultEditing: true, showActions: true },
  globals: { scheme: "dark", direction: "rtl" },
};
