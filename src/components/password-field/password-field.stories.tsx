import type { Meta, StoryObj } from "@storybook/react";

import { Link } from "uireload/components/link";
import { PasswordField } from "uireload/components/password-field";

const rules = [
  { label: "At least 12 characters", test: (password: string) => password.length >= 12 },
  { label: "A number", test: (password: string) => /\d/.test(password) },
  { label: "A capital letter", test: (password: string) => /[A-Z]/.test(password) },
];

const meta = {
  title: "Secondary components/PasswordField",
  component: PasswordField,
  args: { label: "Password" },
  argTypes: {
    toggle: { control: "inline-radio", options: ["icon", "text", "none"] },
    size: { control: "inline-radio", options: ["sm", "md", "lg"] },
  },
  decorators: [
    (Story) => (
      <div style={{ inlineSize: "22rem", maxInlineSize: "100%" }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof PasswordField>;

export default meta;
type Story = StoryObj<typeof meta>;

/** The button at the end shows what was typed. */
export const Default: Story = { args: { defaultValue: "correct horse" } };

/** `showStrength` and `rules` help people choose a password. Set `autoComplete="new-password"` with them. */
export const ChooseOne: Story = {
  args: {
    label: "New password",
    autoComplete: "new-password",
    showStrength: true,
    rules,
    defaultValue: "Correct horse",
  },
};

/** `toggle="text"` says "Show" and "Hide" in words. */
export const TextToggle: Story = { args: { toggle: "text", defaultValue: "correct horse" } };

/** `hideAfter` hides the password again by itself, for a screen that others can see. */
export const HidesAgain: Story = {
  args: { hideAfter: 3000, defaultVisible: true, defaultValue: "correct horse" },
};

/** `endAction` stands beside the label, for a link such as "Forgot your password?". */
export const WithLink: Story = { args: { endAction: <Link href="#reset">Forgot it?</Link> } };

/** `invalid` with the reason in `helperText`. */
export const Invalid: Story = {
  args: { invalid: true, helperText: "That password is not right.", defaultValue: "horse" },
};

/** Right to left in the dark scheme. A password itself is always written from left to right. */
export const DarkRtl: Story = {
  args: { showStrength: true, rules, defaultValue: "Correct horse 7" },
  globals: { scheme: "dark", direction: "rtl" },
};
