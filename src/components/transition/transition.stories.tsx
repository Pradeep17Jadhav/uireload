import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react";

import { usePrefersReducedMotion } from "uireload";
import { Alert } from "uireload/components/alert";
import { Button } from "uireload/components/button";
import { Chip } from "uireload/components/chip";
import { Switch } from "uireload/components/switch";
import { Text } from "uireload/components/text";
import { Transition, TransitionGroup, type TransitionProps } from "uireload/components/transition";

const box = (text: string) => (
  <div
    style={{
      display: "grid",
      placeItems: "center",
      inlineSize: "8rem",
      blockSize: "5rem",
      borderRadius: "var(--uir-radius-lg)",
      background: "var(--uir-primary-soft)",
      color: "var(--uir-primary-on-soft)",
    }}
  >
    {text}
  </div>
);

/** Says why nothing moves, where the system asks for less motion. */
function StandingStill() {
  return usePrefersReducedMotion() ? (
    <Text tone="muted" gutterBottom>
      Your system asks for less motion, so nothing moves. Choose “Motion: on” in the toolbar to see
      it.
    </Text>
  ) : null;
}

function Toggled({ children, ...args }: TransitionProps) {
  const [shown, setShown] = useState(true);
  return (
    <div style={{ display: "grid", gap: "1rem", justifyItems: "start", minBlockSize: "8rem" }}>
      <Switch label="Show" checked={shown} onChange={(event) => setShown(event.target.checked)} />
      <Transition {...args} in={shown}>
        {children}
      </Transition>
    </div>
  );
}

// The name "Show code" gives it: the switch is only there to try it.
Toggled.displayName = "Transition";

function Effects() {
  const [shown, setShown] = useState(true);
  return (
    <div style={{ display: "grid", gap: "1rem", justifyItems: "start" }}>
      <Switch label="Show" checked={shown} onChange={(event) => setShown(event.target.checked)} />
      <div style={{ display: "flex", flexWrap: "wrap", gap: "1rem" }}>
        {(["fade", "grow", "zoom", "slide", "blur", "flip"] as const).map((effect) => (
          <Transition key={effect} effect={effect} in={shown}>
            {box(effect)}
          </Transition>
        ))}
      </div>
    </div>
  );
}

function Tags() {
  const [tags, setTags] = useState(["Design", "Launch", "Bugs", "Docs"]);
  const [next, setNext] = useState(1);
  return (
    <div style={{ display: "grid", gap: "1rem", justifyItems: "start" }}>
      <div style={{ display: "flex", gap: "0.5rem" }}>
        <Button
          size="sm"
          onClick={() => {
            setTags([`New ${next}`, ...tags]);
            setNext(next + 1);
          }}
        >
          Add
        </Button>
        <Button size="sm" variant="outline" onClick={() => setTags([...tags].reverse())}>
          Turn around
        </Button>
      </div>
      <TransitionGroup
        effect="zoom"
        style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem", minBlockSize: "2rem" }}
      >
        {tags.map((tag) => (
          <Chip key={tag} onRemove={() => setTags(tags.filter((other) => other !== tag))}>
            {tag}
          </Chip>
        ))}
      </TransitionGroup>
    </div>
  );
}

const meta = {
  title: "Components/Transition",
  component: Transition,
  args: { in: true, children: box("Hello") },
  argTypes: {
    effect: {
      control: "inline-radio",
      options: ["fade", "grow", "zoom", "slide", "blur", "flip"],
    },
    direction: { control: "inline-radio", options: ["up", "down", "start", "end"] },
    children: { control: false },
  },
  render: (args) => <Toggled {...args} />,
  decorators: [
    (Story) => (
      <>
        <StandingStill />
        <Story />
      </>
    ),
  ],
} satisfies Meta<typeof Transition>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Switch it on and off. Turned around halfway, it goes back from where it is. */
export const Default: Story = { args: { effect: "grow" } };

/** The six effects beside each other. */
export const AllEffects: Story = {
  render: () => <Effects />,
  parameters: {
    docs: {
      source: {
        code: `<Transition effect="fade" in={shown}>…</Transition>
<Transition effect="grow" in={shown}>…</Transition>
<Transition effect="zoom" in={shown}>…</Transition>
<Transition effect="slide" in={shown}>…</Transition>
<Transition effect="blur" in={shown}>…</Transition>
<Transition effect="flip" in={shown}>…</Transition>`,
      },
    },
  },
};

/** `effect="slide"` comes from a side. `distance` is how far, and `"100%"` its own size. */
export const Slide: Story = {
  args: { effect: "slide", direction: "up", distance: 24 },
};

/** `unmountOnExit` takes it off the page once it is gone, for a message or a panel. */
export const Message: Story = {
  args: {
    effect: "slide",
    direction: "down",
    distance: 12,
    unmountOnExit: true,
    children: <Alert tone="success">Your changes are saved.</Alert>,
  },
};

/** `duration` takes a step of the theme or milliseconds, and one each for coming and going. */
export const Timing: Story = {
  args: { effect: "zoom", duration: { enter: 600, exit: 150 }, delay: 100 },
};

/** `TransitionGroup` for a list: what joins and leaves moves, and the others make room. */
export const Group: Story = {
  render: () => <Tags />,
  parameters: {
    docs: {
      source: {
        code: `<TransitionGroup effect="zoom">
  {tags.map((tag) => (
    <Chip key={tag} onRemove={() => remove(tag)}>
      {tag}
    </Chip>
  ))}
</TransitionGroup>`,
      },
    },
  },
};

/** Right to left in the dark scheme. `start` and `end` go with the language. */
export const DarkRtl: Story = {
  args: { effect: "slide", direction: "start", distance: 48 },
  globals: { scheme: "dark", direction: "rtl" },
};
