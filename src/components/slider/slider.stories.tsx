/**
 * Slider stories.
 *
 * The states that matter are the two-thumb range, the marks, and `orientation` — because those three
 * change the keyboard contract and the DOM, rather than only the appearance.
 */

import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react";

import { Slider, type SliderMark } from "uireload/components/slider";
import { Text } from "uireload/components/text";

const MARKS: SliderMark[] = [
  { value: 0, label: "0" },
  { value: 25, label: "25" },
  { value: 50, label: "50" },
  { value: 75, label: "75" },
  { value: 100, label: "100" },
];

const meta = {
  title: "Components/Slider",
  component: Slider,
  parameters: { layout: "fullWidth" },
  argTypes: {
    orientation: { control: "inline-radio", options: ["horizontal", "vertical"] },
    track: { control: "inline-radio", options: ["normal", "inverted"] },
    valueLabelDisplay: { control: "inline-radio", options: ["auto", "on", "off"] },
    tone: {
      control: "inline-radio",
      options: ["primary", "secondary", "success", "warning", "danger", "info", "neutral"],
    },
    size: { control: "inline-radio", options: ["sm", "md", "lg"] },
    disabled: { control: "boolean" },
    showLabels: { control: "boolean" },
    snapToStep: { control: "boolean" },
    hideValueText: { control: "boolean" },
    min: { control: { type: "number" } },
    max: { control: { type: "number" } },
    step: { control: { type: "number" } },
  },
  args: {
    label: "Volume",
    orientation: "horizontal",
    track: "normal",
    valueLabelDisplay: "auto",
    tone: "primary",
    size: "md",
    disabled: false,
    showLabels: false,
    min: 0,
    max: 100,
    step: 1,
  },
} satisfies Meta<typeof Slider>;

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * One thumb.
 *
 * A real `<input type="range">`, so `ArrowLeft`/`Right`, `Home` and `End`, and the form participation
 * are the platform's. The component adds only what a native range input lacks: `PageUp`/`PageDown`,
 * `+`/`-` and `Escape`, plus the neighbour clamp.
 */
export const Default: Story = {
  render: function Render(args) {
    const [value, setValue] = useState<number[]>([40]);

    return (
      <div style={{ padding: "2rem", maxWidth: "28rem" }}>
        <Slider {...args} value={value} onValueChange={setValue} />
      </div>
    );
  },
};

/**
 * Uncontrolled.
 *
 * `defaultValue` and no `value`. The component owns the state until a consumer needs to read it, at
 * which point `onValueChange` starts reporting without `value` taking over.
 */
export const Uncontrolled: Story = {
  args: { defaultValue: [65] },
};

/**
 * A range, from `value` length.
 *
 * Two values means two thumbs and two real inputs. There is no `thumbs` prop: the length of `value`
 * is the count, because a second source of truth for one fact is a prop every consumer has to keep in
 * step.
 */
export const Range: Story = {
  render: function Render(args) {
    const [value, setValue] = useState<number[]>([25, 75]);

    return (
      <div style={{ padding: "2rem", maxWidth: "28rem" }}>
        <Slider {...args} label="Price range" value={value} onValueChange={setValue} />
        <Text tone="muted">
          The thumbs cannot cross: a range whose minimum is above its maximum renders fine and lies
          to everyone who submits it.
        </Text>
      </div>
    );
  },
};

/**
 * A collapsed range.
 *
 * Both thumbs at the same value. Duplicates are **kept** rather than deduplicated, because a collapsed
 * range is escapable — drag either thumb and it separates — whereas a component that refused to
 * render the state would leave the user stuck.
 */
export const Collapsed: Story = {
  args: { label: "Zero-width range", value: [50, 50], onValueChange: () => undefined },
};

/** With marks. The label under each mark is what makes a discrete scale readable. */
export const WithMarks: Story = {
  args: { marks: MARKS, showLabels: true, step: null, defaultValue: [50] },
};

/**
 * A discrete scale.
 *
 * `step={null}` with marks, so the value snaps to the marks rather than to an arbitrary number between
 * them.
 */
export const Discrete: Story = {
  render: function Render(args) {
    const [value, setValue] = useState<number[]>([2]);

    return (
      <div style={{ padding: "2rem", maxWidth: "28rem" }}>
        <Slider
          {...args}
          getAriaValueText={(v) => ["Free", "Starter", "Team", "Business"][v] ?? String(v)}
          label="Plan"
          marks={[
            { value: 0, label: "Free" },
            { value: 1, label: "Starter" },
            { value: 2, label: "Team" },
            { value: 3, label: "Business" },
          ]}
          max={3}
          onValueChange={setValue}
          showLabels
          step={null}
          value={value}
        />
      </div>
    );
  },
};

/** Inverted: the fill is on the side the thumb is moving away from. */
/**
 * An inverted track, which takes **two** thumbs.
 *
 * The prop only does something with two of them: a single thumb has no centre to be symmetrical about,
 * so the component falls back to a normal fill. This story used to pass one thumb, which made the prop
 * look inert — and an inert `track` reads as a broken slider rather than as a deliberate fallback.
 *
 * Both cases are shown, because the fallback is the part worth being able to see.
 */
export const Inverted: Story = {
  args: { track: "inverted" },
  render: (args) => (
    <div style={{ display: "grid", gap: "var(--uir-space)", padding: "2rem", maxWidth: "32rem" }}>
      <Slider
        {...args}
        label="Deviation from target"
        defaultValue={[30, 70]}
        marks={[
          { value: 0, label: "0" },
          { value: 50, label: "50" },
          { value: 100, label: "100" },
        ]}
      />
      <Slider {...args} label="One thumb, so it falls back to a normal fill" defaultValue={[40]} />
      <Text tone="muted">
        With two thumbs the fill runs outward from the centre to whichever thumb is further out.
        With one there is no centre, so the fill runs from the minimum — the fallback is recorded in
        the README.
      </Text>
    </div>
  ),
};

/**
 * Step sizes.
 *
 * `step` is the value's granularity, and the three cases behave differently enough to be worth seeing
 * together:
 *
 * - `step={5}` snaps to a whole multiple, so a drag lands on 5, 10, 15 — and the drawn thumb can only
 *   ever be at those positions, because the value and the drawing are the same number.
 * - `step={0.5}` is a fractional step, which is where floating point would show if the snapping were
 *   done by arithmetic rather than by the platform. The readout proves it: 2.5, not 2.4999999999999996.
 * - `step={null}` snaps to nothing, so a drag is continuous.
 *
 * The marks are at multiples of the step in each case, which is what makes a stepped slider usable: the
 * user can see where it will land before they let go.
 */
export const Steps: Story = {
  render: () => (
    <div
      style={{ display: "grid", gap: "var(--uir-space-xl)", padding: "2rem", maxWidth: "32rem" }}
    >
      <Slider
        label="Whole steps of 5"
        defaultValue={[20]}
        step={5}
        marks={[
          { value: 0, label: "0" },
          { value: 25, label: "25" },
          { value: 50, label: "50" },
          { value: 75, label: "75" },
          { value: 100, label: "100" },
        ]}
        valueLabelDisplay="on"
      />
      <Slider
        label="A fractional step of 0.5"
        defaultValue={[2.5]}
        min={0}
        max={10}
        step={0.5}
        valueLabelDisplay="on"
      />
      <Slider
        label="No step, so a drag is continuous"
        defaultValue={[37]}
        step={null}
        valueLabelDisplay="on"
      />
    </div>
  ),
};

/** Vertical. One real input, rotated — the keyboard contract is identical. */
export const Vertical: Story = {
  args: { orientation: "vertical", defaultValue: [40] },
  render: (args) => (
    <div style={{ display: "grid", placeItems: "center", blockSize: "16rem", padding: "2rem" }}>
      <Slider {...args} />
    </div>
  ),
};

/**
 * The value bubble.
 *
 * `valueLabelDisplay="auto"` shows it while focused or dragged and hides it otherwise, so it does not
 * become permanent furniture. `hideValueText` keeps the bubble but stops it from being the thumb's
 * accessible name — which is the case where the value is already announced by the marks.
 */
/**
 * Vertical, with the value bubble showing.
 *
 * The two features were never on screen together, which is how the bubble came to track *sideways* across
 * a vertical slider: it was positioned with `inset-inline-start`, which on a vertical rail is the axis
 * it should not move along, so it slid across the control instead of travelling with the thumb.
 *
 * Shown next to the horizontal case because that is the comparison that makes the transposition obvious.
 */
export const VerticalValueLabel: Story = {
  args: { orientation: "vertical", valueLabelDisplay: "on", defaultValue: [40] },
  render: (args) => (
    <div
      style={{
        display: "flex",
        flexWrap: "wrap",
        gap: "var(--uir-space-xl)",
        alignItems: "flex-start",
        padding: "2rem",
      }}
    >
      <div style={{ display: "grid", gap: "var(--uir-space)", justifyItems: "center" }}>
        <Slider {...args} label="Vertical" />
        <Slider {...args} label="Vertical, at the top" defaultValue={[90]} />
      </div>
      <div style={{ display: "grid", gap: "var(--uir-space)", flex: "1 1 14rem" }}>
        <Slider {...args} label="Horizontal, for comparison" orientation="horizontal" />
      </div>
    </div>
  ),
};

export const ValueLabel: Story = {
  render: () => (
    <div style={{ display: "grid", gap: "2rem", padding: "2rem", maxWidth: "28rem" }}>
      {(["auto", "on", "off"] as const).map((valueLabelDisplay) => (
        <div key={valueLabelDisplay}>
          <Text overline>{valueLabelDisplay}</Text>
          <Slider
            defaultValue={[40]}
            hideValueText={valueLabelDisplay === "on"}
            label={`Value label: ${valueLabelDisplay}`}
            marks={MARKS}
            showLabels
            step={null}
            valueLabelDisplay={valueLabelDisplay}
          />
        </div>
      ))}
    </div>
  ),
};

/** With helper text, which is `aria-describedby`-ed rather than merely drawn. */
export const WithHelperText: Story = {
  args: {
    helperText: "Charged per seat, billed monthly.",
    marks: MARKS,
    showLabels: true,
    step: null,
    defaultValue: [50],
  },
};

/** Every tone. The tone is the fill, so it is a state rather than a decoration. */
export const Tones: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "var(--uir-space)", padding: "2rem", maxWidth: "28rem" }}>
      {(["primary", "secondary", "success", "warning", "danger", "info", "neutral"] as const).map(
        (tone) => (
          <Slider key={tone} {...args} defaultValue={[40]} label={`Volume (${tone})`} tone={tone} />
        )
      )}
    </div>
  ),
};

/** Every size. `size` changes the thumb and the track height, not the hit area. */
export const Sizes: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "var(--uir-space)", padding: "2rem", maxWidth: "28rem" }}>
      {(["sm", "md", "lg"] as const).map((size) => (
        <Slider key={size} {...args} defaultValue={[40]} label={`Volume (${size})`} size={size} />
      ))}
    </div>
  ),
};

/** Disabled. The value stays readable; only the interaction goes. */
export const Disabled: Story = {
  args: { disabled: true, defaultValue: [40], helperText: "Managed by your administrator." },
};

/** With a `name`, so it participates in a form as the platform's. */
export const InAForm: Story = {
  render: function Render(args) {
    const [value, setValue] = useState<number[]>([40]);

    return (
      <form
        onSubmit={(event) => event.preventDefault()}
        style={{ display: "grid", gap: "var(--uir-space)", maxWidth: "28rem", padding: "2rem" }}
      >
        <Slider {...args} name="volume" value={value} onValueChange={setValue} />
        <button type="submit">Save</button>
      </form>
    );
  },
};

/** `minDistance` keeps the two ends apart: here at least two hours. */
export const MinDistance: Story = {
  args: {
    label: "Quiet hours",
    min: 0,
    max: 24,
    minDistance: 2,
    defaultValue: [9, 17],
    getAriaValueText: (value) => `${String(value).padStart(2, "0")}:00`,
  },
};

/** RTL and high contrast. The fill mirrors; the keyboard contract is identical. */
export const HighContrastRtl: Story = {
  globals: { scheme: "high-contrast", direction: "rtl" },
  render: (args) => (
    <div style={{ display: "grid", gap: "2rem", padding: "2rem", maxWidth: "28rem" }}>
      <Slider {...args} defaultValue={[40]} label="مستوى الصوت" tone="primary" />
      <Slider
        {...args}
        defaultValue={[20, 80]}
        label="نطاق السعر"
        marks={MARKS}
        showLabels
        step={null}
      />
      <Slider {...args} disabled defaultValue={[40]} label="معطّل" />
    </div>
  ),
};

/** With a plain number the callbacks give a number too. `hideLabel` leaves the label to screen readers. */
export const OneNumber: Story = {
  render: function Render() {
    const [volume, setVolume] = useState(40);
    return (
      <div style={{ inlineSize: "min(20rem, 80vw)" }}>
        <Slider label="Volume" hideLabel value={volume} onValueChange={setVolume} />
      </div>
    );
  },
};
