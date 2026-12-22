import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react";

import { FormField } from "uireload/components/form-field";
import { Textbox } from "uireload/components/textbox";
import { KeyValueList } from "uireload/components/key-value-list";
import { RadioGroup } from "uireload/components/radio-group";
import { Wizard, type WizardProps } from "uireload/components/wizard";

function CreateWorkspace(props: Partial<WizardProps>) {
  const [name, setName] = useState("");
  const [plan, setPlan] = useState("starter");
  return (
    <Wizard
      label="Create a workspace"
      completeLabel="Create workspace"
      onComplete={() => new Promise((resolve) => setTimeout(resolve, 1200))}
      {...props}
      steps={[
        {
          id: "name",
          label: "Name",
          description: "You can change it later in the settings.",
          validate: () => (name.trim() === "" ? "Enter a name for the workspace" : true),
          content: (
            <FormField label="Workspace name" required>
              <Textbox value={name} onValueChange={setName} />
            </FormField>
          ),
        },
        {
          id: "plan",
          label: "Plan",
          content: (
            <RadioGroup
              label="Plan"
              value={plan}
              onValueChange={(value) => setPlan(value ?? "starter")}
              options={[
                { value: "starter", label: "Starter, for one person" },
                { value: "team", label: "Team, for up to 20 people" },
              ]}
            />
          ),
        },
        {
          id: "review",
          label: "Review",
          content: (
            <KeyValueList
              items={[
                { label: "Name", value: name },
                { label: "Plan", value: plan === "team" ? "Team" : "Starter" },
              ]}
            />
          ),
        },
      ]}
    />
  );
}

const meta = {
  title: "Secondary components/Wizard",
  component: Wizard,
  args: { label: "Create a workspace", steps: [] },
  argTypes: {
    steps: { control: false },
    footerStart: { control: false },
    navigation: { control: "inline-radio", options: ["linear", "free"] },
    orientation: { control: "inline-radio", options: ["horizontal", "vertical"] },
  },
} satisfies Meta<typeof Wizard>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Three steps. The first cannot be left empty, and the last button waits for the server. */
export const Default: Story = {
  render: ({ steps: _steps, ...args }) => <CreateWorkspace {...args} />,
};

/** `orientation="vertical"` puts the steps beside the content, and `onCancel` adds a way out. */
export const Vertical: Story = {
  args: { orientation: "vertical", onCancel: () => undefined },
  render: ({ steps: _steps, ...args }) => <CreateWorkspace {...args} />,
};

/** `navigation="free"` lets people press any step. An optional step has a "Skip" button. */
export const FreeWithOptional: Story = {
  args: {
    navigation: "free",
    defaultActive: 1,
    steps: [
      { id: "profile", label: "Profile", content: "Your name and picture." },
      { id: "team", label: "Team", optional: true, content: "Invite the people you work with." },
      { id: "done", label: "Done", content: "All set." },
    ],
  },
};

/** An error that came back from the server. */
export const WithError: Story = {
  args: {
    defaultActive: 1,
    error: "The name is taken. Go back and choose another.",
    steps: [
      { id: "name", label: "Name", content: "Acme" },
      { id: "review", label: "Review", content: "Everything is ready." },
    ],
  },
};

/** Right to left in the high contrast scheme. */
export const HighContrastRtl: Story = {
  globals: { scheme: "high-contrast", direction: "rtl" },
  render: ({ steps: _steps, ...args }) => <CreateWorkspace {...args} />,
};
