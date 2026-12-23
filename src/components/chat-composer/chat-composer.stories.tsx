import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react";

import { Button } from "uireload/components/button";
import { ChatComposer } from "uireload/components/chat-composer";
import { Select } from "uireload/components/select";

const meta = {
  title: "Components/ChatComposer",
  component: ChatComposer,
  args: { onSend: () => undefined },
  argTypes: {
    onSend: { control: false },
    files: { control: false },
    startActions: { control: false },
    endActions: { control: false },
    layout: { control: "inline-radio", options: ["inline", "stacked"] },
    variant: { control: "inline-radio", options: ["outline", "soft", "elevated"] },
    size: { control: "inline-radio", options: ["sm", "md", "lg"] },
  },
} satisfies Meta<typeof ChatComposer>;

export default meta;
type Story = StoryObj<typeof meta>;

const report = new File(["The report for March"], "report-march.pdf", { type: "application/pdf" });
const models = [
  { value: "fast", label: "Fast" },
  { value: "thorough", label: "Thorough" },
];

/** It grows with the text. Enter sends, and Shift with Enter starts a new line. */
export const Default: Story = {};

/** `attachable` adds a button for files, which can also be dropped or pasted. */
export const Files: Story = {
  render: function Files(args) {
    const [files, setFiles] = useState<File[]>([report]);
    return (
      <ChatComposer
        {...args}
        attachable
        accept="image/*,.pdf"
        maxFiles={3}
        files={files}
        onFilesChange={setFiles}
        defaultValue="Here is the report."
      />
    );
  },
};

/** `layout="stacked"` puts the buttons in a row under the text, with room for your own. */
export const Stacked: Story = {
  args: {
    layout: "stacked",
    variant: "elevated",
    attachable: true,
    minRows: 2,
    placeholder: "Ask anything",
    hint: "Answers can be wrong. Check what matters.",
    endActions: <Select size="sm" aria-label="Model" options={models} defaultValue="fast" />,
  },
};

/** While an answer is on its way, the button stops it. */
export const Responding: Story = {
  render: function Responding(args) {
    const [responding, setResponding] = useState(true);
    return (
      <div style={{ display: "grid", gap: "0.75rem", justifyItems: "start" }}>
        <ChatComposer {...args} responding={responding} onStop={() => setResponding(false)} />
        <Button size="sm" disabled={responding} onClick={() => setResponding(true)}>
          Start an answer
        </Button>
      </div>
    );
  },
};

/** Ready answers over the field. A press sends one, or fills the field with `suggestionAction="fill"`. */
export const Suggestions: Story = {
  args: { suggestions: ["Where is my order?", "Change my address", "Talk to a person"] },
};

/** `maxLength` shows a count near the end, and a longer text cannot be sent. */
export const Limit: Story = {
  args: {
    maxLength: 60,
    defaultValue: "This message is a little longer than the sixty letters allowed.",
  },
};

/** The three looks in the three sizes. */
export const Variants: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "1rem" }}>
      <ChatComposer {...args} size="sm" variant="outline" label="Small" attachable />
      <ChatComposer {...args} size="md" variant="soft" label="Medium" tone="success" attachable />
      <ChatComposer
        {...args}
        size="lg"
        variant="elevated"
        label="Large"
        tone="neutral"
        attachable
      />
    </div>
  ),
};

/** Sending, and turned off. */
export const States: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "1rem" }}>
      <ChatComposer {...args} sending defaultValue="On its way" label="Sending" />
      <ChatComposer {...args} disabled placeholder="This chat is closed" label="Closed" />
    </div>
  ),
};

/** Right to left in the dark scheme. */
export const DarkRtl: Story = {
  args: { attachable: true, suggestions: ["نعم", "لا"] },
  globals: { scheme: "dark", direction: "rtl" },
};

/** The high contrast scheme. */
export const HighContrast: Story = {
  args: { attachable: true, defaultValue: "Hello" },
  globals: { scheme: "high-contrast" },
};
