/**
 * Snackbar stories.
 *
 * The states that matter are the close reason and the pause, because both are invisible until they are
 * wrong — a snackbar that disappears while it is being read does not announce itself as broken.
 */

import { useCallback, useState } from "react";
import type { Meta, StoryObj } from "@storybook/react";

import { Button } from "uireload/components/button";
import { Snackbar, type SnackbarCloseReason } from "uireload/components/snackbar";

const meta = {
  title: "Components/Snackbar",
  component: Snackbar,
  parameters: {
    layout: "fullWidth",
  },
  argTypes: {
    placement: {
      control: "inline-radio",
      options: [
        "top-start",
        "top-center",
        "top-end",
        "bottom-start",
        "bottom-center",
        "bottom-end",
      ],
    },
    tone: {
      control: "inline-radio",
      options: ["primary", "secondary", "success", "warning", "danger", "info", "neutral"],
    },
    live: { control: "inline-radio", options: ["off", "polite", "assertive"] },
    duration: { control: "number" },
    showClose: { control: "boolean" },
    dismissOnClickOutside: { control: "boolean" },
    pauseOnHover: { control: "boolean" },
  },
  args: {
    children: "Settings saved.",
    open: false,
    placement: "bottom-end",
    tone: "neutral",
    live: "polite",
    /*
     * `null`, not a number.
     *
     * Every story here is a static `open: true` that mounts once and is never re-opened. With a real
     * duration the snackbar closed after seven seconds and then stayed closed for the rest of the
     * visit, so the canvas went blank and looked like a broken component rather than an expired
     * timer. `AutoDismiss` is where the timer is shown, because "it closes itself" is a behaviour
     * worth seeing and not worth paying for on the other nine stories.
     */
    duration: null,
    showClose: true,
    dismissOnClickOutside: false,
    pauseOnHover: true,
  },
} satisfies Meta<typeof Snackbar>;

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * The default, closed.
 *
 * Hidden rather than absent, and that is the whole of the live-region contract: a region created at the
 * same moment as its text has nothing to observe, so the message is frequently dropped entirely. The
 * region has to exist first.
 */
export const Default: Story = {
  /*
   * Open on load, with a button to show it again once closed. The bare `{}` rendered a closed
   * snackbar with no trigger, so the canvas was blank.
   */
  render: function DefaultStory(args) {
    const [open, setOpen] = useState(true);
    return (
      <div style={{ minHeight: "12rem", padding: "1rem" }}>
        <Button variant="outline" onClick={() => setOpen(true)}>
          Show snackbar
        </Button>
        <Snackbar {...args} open={open} onClose={() => setOpen(false)} />
      </div>
    );
  },
};

/** Open, with an action. */
export const WithAction: Story = {
  args: {
    open: true,
    children: "3 items archived.",
    action: <Button size="sm">Undo</Button>,
  },
};

/**
 * The timer, running.
 *
 * Opens on load and closes itself after five seconds, the shortest duration the component allows.
 * Hovering or focusing the message pauses the countdown; leaving resumes it with the time that was
 * left. "Show again" re-opens it with a fresh countdown.
 *
 * This story used to pass `open: true` as a fixed arg with `duration: 1000`. The timer fired
 * `onClose("timeout")`, but nothing set `open` back to false, so the message never closed; and 1000
 * was silently floored to 5000 anyway.
 */
export const AutoDismiss: Story = {
  args: { duration: 5000 },
  render: function AutoDismissStory(args) {
    const [open, setOpen] = useState(true);
    const [last, setLast] = useState<SnackbarCloseReason | null>(null);
    return (
      <div
        style={{
          minHeight: "12rem",
          padding: "1rem",
          display: "grid",
          gap: "0.75rem",
          justifyItems: "start",
        }}
      >
        <Button
          variant="outline"
          onClick={() => {
            setLast(null);
            setOpen(true);
          }}
        >
          Show again
        </Button>
        <span style={{ fontSize: "0.875rem", opacity: 0.7 }}>
          {open
            ? "Open: closes itself after 5 seconds (hover to pause)."
            : `Closed (reason: ${last ?? "none"}).`}
        </span>
        <Snackbar
          {...args}
          open={open}
          onClose={(reason) => {
            setLast(reason);
            setOpen(false);
          }}
        >
          Changes saved. This message closes itself.
        </Snackbar>
      </div>
    );
  },
};

/**
 * Every tone, stacked up the end edge. The tone shows in the glyph, a soft tint of the surface
 * and an accent bar on the inline-start edge. A snackbar is fixed to the viewport, so each one is offset with `style` here;
 * an app shows one at a time.
 */
export const Tones: Story = {
  render: (args) => (
    <div style={{ minHeight: "30rem" }}>
      {(["primary", "secondary", "success", "warning", "danger", "info", "neutral"] as const).map(
        (tone, index) => (
          <Snackbar
            key={tone}
            {...args}
            open
            tone={tone}
            duration={null}
            style={{ insetBlockEnd: `calc(1rem + ${index} * 4rem)` }}
          >
            {`${tone[0]?.toUpperCase()}${tone.slice(1)}: settings saved.`}
          </Snackbar>
        )
      )}
    </div>
  ),
};

/** Every placement. Logical, so the set mirrors in RTL without a second prop. */
export const Placements: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "var(--uir-space)", padding: "2rem" }}>
      {(
        [
          "top-start",
          "top-center",
          "top-end",
          "bottom-start",
          "bottom-center",
          "bottom-end",
        ] as const
      ).map((placement) => (
        <div key={placement} style={{ minHeight: "4rem", position: "relative" }}>
          <Snackbar {...args} open placement={placement} />
        </div>
      ))}
    </div>
  ),
};

/**
 * The close reasons, which a consumer cannot otherwise tell apart.
 *
 * `onClose` is the request and `onDismiss` is the fact, and both fire for one dismissal — so this
 * story exists to show the reason arriving on each.
 */
export const CloseReasons: Story = {
  render: function Render(args) {
    const [open, setOpen] = useState(true);
    const [last, setLast] = useState<string | null>(null);

    const show = useCallback((reason: SnackbarCloseReason) => {
      setLast(reason);
      setOpen(false);
      // Reopen on a timer so the story can be run through all three reasons in one visit.
      setTimeout(() => setOpen(true), 1200);
    }, []);

    return (
      <div style={{ padding: "2rem" }}>
        <p style={{ color: "var(--uir-text-muted)", marginBlockEnd: "var(--uir-space)" }}>
          Last dismissal: <code>{last ?? "none yet"}</code>
        </p>

        <Snackbar
          {...args}
          open={open}
          onClose={show}
          onDismiss={(reason) => setLast(`onDismiss: ${reason}`)}
          dismissOnClickOutside
        />
      </div>
    );
  },
};

/**
 * No timer.
 *
 * `duration={null}` explicitly, for a message that must be dealt with: a validation failure, a
 * destructive action's confirmation. Auto-dismissing those is how a user misses the one thing the
 * page said to them.
 */
export const Permanent: Story = {
  args: {
    open: true,
    duration: null,
    tone: "danger",
    children: "3 files could not be uploaded. Retry to try again.",
  },
};

/** Dismiss on a click outside, which is what a toast wants and a message does not. */
export const DismissOnClickOutside: Story = {
  args: { open: true, dismissOnClickOutside: true },
};

/** Assertive, for the one tone that should interrupt. */
export const Assertive: Story = {
  args: { open: true, live: "assertive", tone: "danger", children: "Payment failed." },
};

/** RTL and high contrast. The surface is dark and opaque in every scheme, by design. */
export const HighContrastRtl: Story = {
  globals: { scheme: "high-contrast", direction: "rtl" },
  args: {
    open: true,
    tone: "success",
    children: "تم حفظ الإعدادات.",
    action: <Button size="sm">تراجع</Button>,
  },
};
