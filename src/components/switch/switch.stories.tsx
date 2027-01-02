/**
 * Switch stories.
 *
 * A switch is a setting, not a command, so the stories that matter are about *when* it
 * takes effect and what it is for: an immediately-applied setting, a disabled one, a
 * read-only one showing a value the user cannot change. The toolbar covers RTL, dark,
 * high-contrast and density.
 */

import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react";

import { Switch } from "uireload/components/switch";
import Check from "uireload/icons/Check";
import Close from "uireload/icons/Close";

const meta = {
  title: "Components/Switch",
  component: Switch,
  parameters: {
    layout: "centered",
  },
  argTypes: {
    size: { control: "inline-radio", options: ["sm", "md", "lg"] },
    tone: {
      control: "inline-radio",
      options: ["primary", "secondary", "success", "warning", "danger", "info", "neutral"],
    },
    labelPosition: { control: "inline-radio", options: ["end", "start"] },
    disabled: { control: "boolean" },
    required: { control: "boolean" },
    checked: {
      description: "Controlled state. Leave unset for uncontrolled.",
    },
    defaultChecked: {
      description: "Initial state when uncontrolled.",
    },
  },
  args: {
    id: "wifi",
    label: "Wi-Fi",
    size: "md",
    tone: "primary",
    labelPosition: "end",
    disabled: false,
    required: false,
  },
} satisfies Meta<typeof Switch>;

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * The default. A visible label is not optional in practice: `role="switch"` with
 * `aria-checked` says what the control is, but never what it is for, so an unnamed switch
 * is announced only as "switch, on". Omitting the label logs a development warning.
 */
export const Default: Story = {};

/** Controlled: the consumer owns the state and decides when to apply it. */
export const Controlled: Story = {
  args: {
    checked: true,
    onCheckedChange: () => undefined,
  },
};

/** Uncontrolled: the component owns the state after `defaultChecked`. */
export const Unchecked: Story = {
  args: {
    checked: undefined,
    defaultChecked: false,
  },
};

/** Every size. Size is a `data-*` attribute, so CSS owns the actual styling. */
export const Sizes: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "var(--uir-space)" }}>
      {(["sm", "md", "lg"] as const).map((size) => (
        <Switch {...args} key={size} size={size} id={`wifi-${size}`} label={`Size ${size}`} />
      ))}
    </div>
  ),
};

/** Every tone. A tone is the colour of the track when on; there is no `variant` axis. */
export const Tones: Story = {
  args: { checked: undefined, defaultChecked: true },
  render: (args) => (
    <div style={{ display: "grid", gap: "var(--uir-space)" }}>
      {(["primary", "secondary", "success", "warning", "danger", "info", "neutral"] as const).map(
        (tone) => (
          <Switch {...args} key={tone} tone={tone} id={`tone-${tone}`} label={`Tone ${tone}`} />
        )
      )}
    </div>
  ),
};

/**
 * `labelPosition="start"` puts the label before the control, for layouts that read
 * top-to-bottom. It is a logical direction, so it mirrors in RTL with no extra rule.
 */
/*
 * The dark scheme, which is where the handle used to disappear.
 *
 * The handle was one fixed surface in every state and every tone. That works in the light scheme — white
 * on a saturated blue — and does not work here, where the surface is a dark navy and the checked track
 * is a *lighter* version of the same hue. Measured before the fix, the handle/track contrast was 2.06 for
 * neutral and 3.11 for positive, and 3:1 is the floor for a non-text control boundary.
 *
 * The handle now takes `--uir-<tone>-contrast`, which the palette already defines per scheme for
 * exactly this question, so the separation is a property of the palette rather than a coincidence of
 * two unrelated tokens pointing in opposite directions.
 *
 * Both states are shown per tone, because the off state is a different pair of colours and it is the one
 * that has to keep reading as a handle sitting in a groove.
 */
export const Dark: Story = {
  globals: { scheme: "dark" },
  args: { checked: undefined, defaultChecked: true },
  render: (args) => (
    <div style={{ display: "grid", gap: "var(--uir-space)" }}>
      {(["primary", "secondary", "success", "warning", "danger", "info", "neutral"] as const).map(
        (tone) => (
          <div key={tone} style={{ display: "grid", gap: "var(--uir-space-xs)" }}>
            <Switch {...args} tone={tone} id={`dark-${tone}`} label={`Tone ${tone}`} />
            <Switch
              {...args}
              tone={tone}
              id={`dark-off-${tone}`}
              label={`Tone ${tone}, off`}
              checked={false}
            />
          </div>
        )
      )}
    </div>
  ),
};

export const LabelBefore: Story = {
  args: { labelPosition: "start", label: "Enable notifications" },
};

/**
 * Controlled and declined.
 *
 * `Switch` has no `readOnly` prop, and this is the supported way to show a setting the user may
 * read but not change: control `checked`, call `onCheckedChange`, and do nothing when you do not
 * want the change to stick. See `README.md` for why the prop is absent.
 */
export const ControlledAndDeclined: Story = {
  render: function Render() {
    const [checked] = useState(false);

    return (
      <Switch
        id="managed"
        label="Managed by your organisation"
        checked={checked}
        onCheckedChange={() => {
          // Refuse the change by leaving state alone.
        }}
      />
    );
  },
};

export const Disabled: Story = {
  args: {
    disabled: true,
    defaultChecked: true,
    label: "Available on the enterprise plan",
  },
};

/** Required adds the word "Required" to the label for assistive technology, not just an asterisk. */
export const Required: Story = {
  args: { required: true, label: "I accept the terms" },
};

/**
 * A switch needs no `variant`, and the reason is worth seeing.
 *
 * A switch is a setting, not a command, so the emphasis ladder — which describes how loud
 * an *action* is — has no meaning here. A "ghost" switch would be invisible and a "solid"
 * one is what every switch already is.
 */
export const ToneIsTheOnlyAxis: Story = {
  args: { checked: undefined, defaultChecked: true },
  render: (args) => (
    <div style={{ display: "grid", gap: "var(--uir-space)" }}>
      <Switch {...args} id="neutral" label="Neutral" tone="neutral" />
      <Switch {...args} id="primary" label="Accent" tone="primary" />
    </div>
  ),
};

/**
 * A realistic group. The label is the point of every one of these, which is why a switch
 * with only an `aria-label` is a fallback rather than the recommendation.
 */
export const SettingsGroup: Story = {
  args: { checked: undefined },
  render: () => (
    <fieldset
      style={{ border: 0, display: "grid", gap: "var(--uir-space)", margin: 0, padding: 0 }}
    >
      <Switch id="wifi" label="Wi-Fi" defaultChecked />
      <Switch id="bluetooth" label="Bluetooth" />
      <Switch id="roaming" label="Data roaming" size="sm" />
      <Switch id="hotspot" label="Personal hotspot" defaultChecked />
      <Switch id="airplane" label="Airplane mode" tone="danger" size="sm" />
    </fieldset>
  ),
};

/**
 * Force a high-contrast / RTL check. The toolbar already covers both, but a dedicated story
 * means a screenshot review can include them without depending on toolbar state.
 */
export const HighContrastRtl: Story = {
  globals: { scheme: "high-contrast", direction: "rtl" },
  args: {
    id: "rtl",
    label: "تفعيل الإشعارات",
    defaultChecked: true,
    labelPosition: "start",
  },
};

/** Settings: the label at one side, the switch at the other, and a second line that says what it does. */
export const InSettings: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "1rem", inlineSize: "min(24rem, 70vw)" }}>
      <Switch
        {...args}
        label="Two-step sign-in"
        helperText="Asks for a code when you sign in on a new device"
        fullWidth
        labelPosition="start"
        defaultChecked
      />
      <Switch
        {...args}
        label="Weekly summary"
        helperText="Every Monday morning"
        fullWidth
        labelPosition="start"
      />
    </div>
  ),
};

/** `loading` holds the switch while the change is saved, and keeps the focus on it. */
export const Saving: Story = {
  render: function Saving(args) {
    const [on, setOn] = useState(false);
    const [saving, setSaving] = useState(false);
    return (
      <Switch
        {...args}
        label="Share my location"
        checked={on}
        loading={saving}
        onCheckedChange={(next) => {
          setOn(next);
          setSaving(true);
          setTimeout(() => setSaving(false), 1500);
        }}
      />
    );
  },
};

/** An icon for each state, so that it does not depend on color alone. */
export const IconsInTheHandle: Story = {
  render: (args) => (
    <div style={{ display: "flex", flexWrap: "wrap", gap: "1.5rem" }}>
      {(["sm", "md", "lg"] as const).map((size) => (
        <Switch
          key={size}
          {...args}
          size={size}
          label={size}
          defaultChecked={size !== "sm"}
          checkedIcon={<Check />}
          uncheckedIcon={<Close />}
        />
      ))}
    </div>
  ),
};

/** `status` is for something that is not an error, and `invalid` for one that is, with the reason in `helperText`. */
export const Status: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "1rem" }}>
      <Switch
        {...args}
        id="public"
        label="Public profile"
        status="warning"
        helperText="Anyone can read it"
        defaultChecked
      />
      <Switch
        {...args}
        id="backup"
        label="Backup"
        status="success"
        helperText="The last one is from today"
        defaultChecked
      />
      <Switch {...args} id="sync" label="Sync" invalid helperText="Sign in first" />
    </div>
  ),
};
