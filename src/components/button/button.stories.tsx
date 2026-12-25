/**
 * Button stories.
 *
 * One story per state that matters, not per prop combination. Direction, colour
 * scheme and density are the Storybook toolbar's job — `.storybook/preview.tsx`
 * applies them to every story in the library.
 */

import type { Meta, StoryObj } from "@storybook/react";

import { Button } from "uireload/components/button";

const meta = {
  title: "Components/Button",
  component: Button,
  parameters: {
    layout: "centered",
  },
  argTypes: {
    variant: {
      control: "inline-radio",
      options: ["ghost", "outline", "soft", "solid"],
      description: "Emphasis: ghost < outline < soft < solid.",
    },
    tone: {
      control: "inline-radio",
      options: ["primary", "secondary", "success", "warning", "danger", "info", "neutral"],
      description: "Intent, independent of emphasis.",
    },
    size: {
      control: "inline-radio",
      options: ["sm", "md", "lg"],
      description: "Control height and type scale.",
    },
    disabled: { control: "boolean" },
    loading: { control: "boolean" },
    fullWidth: { control: "boolean" },
  },
  args: {
    children: "Save",
    variant: "outline",
    tone: "primary",
    size: "md",
  },
} satisfies Meta<typeof Button>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

/**
 * The full emphasis ladder at one tone. Three `solid` buttons would mean three
 * primary actions on a screen, which is the mistake the ladder exists to prevent.
 */
export const Variants: Story = {
  render: (args) => (
    <div style={{ display: "flex", gap: "var(--uir-control-gap)", flexWrap: "wrap" }}>
      <Button {...args} variant="ghost">
        Ghost
      </Button>
      <Button {...args} variant="outline">
        Outline
      </Button>
      <Button {...args} variant="solid">
        Solid
      </Button>
    </div>
  ),
};

/** Every tone at every emphasis, so the two axes are visibly orthogonal. */
export const Tones: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "var(--uir-control-gap)" }}>
      {(["primary", "secondary", "success", "warning", "danger", "info", "neutral"] as const).map(
        (tone) => (
          <div
            key={tone}
            style={{ display: "flex", flexWrap: "wrap", gap: "var(--uir-control-gap)" }}
          >
            <Button {...args} variant="ghost" tone={tone}>
              {tone}
            </Button>
            <Button {...args} variant="outline" tone={tone}>
              {tone}
            </Button>
            <Button {...args} variant="solid" tone={tone}>
              {tone}
            </Button>
          </div>
        )
      )}
    </div>
  ),
};

export const Sizes: Story = {
  render: (args) => (
    <div
      style={{
        display: "flex",
        flexWrap: "wrap",
        gap: "var(--uir-control-gap)",
        alignItems: "center",
      }}
    >
      <Button {...args} size="sm">
        Small
      </Button>
      <Button {...args} size="md">
        Medium
      </Button>
      <Button {...args} size="lg">
        Large
      </Button>
    </div>
  ),
};

/** Uses a placeholder SVG; the library ships no icon component. */
function Glyph() {
  return (
    <svg viewBox="0 0 16 16" width="100%" height="100%" aria-hidden="true" focusable="false">
      <path d="M2 8h12M8 2v12" stroke="currentColor" strokeWidth="1.5" fill="none" />
    </svg>
  );
}

export const WithIcons: Story = {
  render: (args) => (
    <div style={{ display: "flex", gap: "var(--uir-control-gap)" }}>
      <Button {...args} variant="outline" startIcon={<Glyph />}>
        Add
      </Button>
      <Button {...args} variant="solid" endIcon={<Glyph />}>
        Continue
      </Button>
    </div>
  ),
};

export const Disabled: Story = {
  args: { disabled: true },
};

/**
 * Loading. The label stays in the DOM, so the button keeps its width and its
 * accessible name; only the indicator appears.
 */
export const Loading: Story = {
  args: { loading: true },
};

export const FullWidth: Story = {
  parameters: { layout: "fullscreen" },
  render: (args) => (
    <div style={{ padding: "2rem" }}>
      <Button {...args} variant="solid" tone="primary" fullWidth>
        Continue
      </Button>
    </div>
  ),
};

/**
 * Long labels truncate rather than wrapping. A two-line button breaks every row
 * alignment below it, so the control clips instead.
 */
export const LongLabel: Story = {
  args: {
    children: "Submit this application for review",
  },
  parameters: { layout: "centered" },
  render: (args) => (
    <div style={{ inlineSize: "12rem" }}>
      <Button {...args} variant="solid">
        {args.children}
      </Button>
    </div>
  ),
};

/** `shape` changes the corners. */
export const Shapes: Story = {
  render: (args) => (
    <div style={{ alignItems: "center", display: "flex", flexWrap: "wrap", gap: "1rem" }}>
      {(["rounded", "pill", "square"] as const).map((shape) => (
        <Button key={shape} {...args} shape={shape} variant="solid">
          {shape}
        </Button>
      ))}
    </div>
  ),
};

/** `loadingText` says what is going on, beside the indicator. */
export const LoadingText: Story = {
  args: { loading: true, loadingText: "Saving…", variant: "solid" },
};
