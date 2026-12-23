import { useRef, useState } from "react";
import type { Meta, StoryObj } from "@storybook/react";

import { Button } from "uireload/components/button";
import { SearchField } from "uireload/components/search-field";
import { Tour, type TourProps } from "uireload/components/tour";

function Page(args: Partial<TourProps>) {
  const [open, setOpen] = useState(args.defaultOpen ?? false);
  const search = useRef<HTMLDivElement>(null);
  const create = useRef<HTMLButtonElement>(null);
  const share = useRef<HTMLButtonElement>(null);
  return (
    <div style={{ minBlockSize: "26rem", padding: "2rem" }}>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "1rem", alignItems: "center" }}>
        <div ref={search} style={{ inlineSize: "16rem" }}>
          <SearchField aria-label="Search projects" placeholder="Search projects" />
        </div>
        <Button ref={create}>New project</Button>
        <Button ref={share} variant="outline">
          Share
        </Button>
        <Button variant="ghost" onClick={() => setOpen(true)}>
          Show me around
        </Button>
      </div>
      <Tour
        {...args}
        open={open}
        onOpenChange={setOpen}
        steps={[
          { title: "Welcome to your projects", content: "Three short steps, and you are set." },
          { target: search, title: "Find anything", content: "By name, by owner or by date." },
          {
            target: create,
            title: "Start a project",
            content: "From a template, or from nothing.",
          },
          { target: share, title: "Bring others in", content: "Anyone with the link can comment." },
        ]}
      />
    </div>
  );
}

/** The code of the tour itself, without the page around it. */
function tourCode(_code: string, { args }: { args: Partial<TourProps> }): string {
  const props = Object.entries(args)
    .filter(([name, value]) => name !== "steps" && name !== "defaultOpen" && value !== undefined)
    .map(([name, value]) =>
      typeof value === "string" ? `  ${name}="${value}"` : `  ${name}={${JSON.stringify(value)}}`
    );
  return [
    "<Tour",
    "  open={open}",
    "  onOpenChange={setOpen}",
    ...props,
    "  steps={[",
    '    { title: "Welcome to your projects", content: "Three short steps, and you are set." },',
    '    { target: search, title: "Find anything", content: "By name, by owner or by date." },',
    "  ]}",
    "/>",
  ].join("\n");
}

const meta = {
  title: "Components/Tour",
  component: Tour,
  parameters: { layout: "fullscreen", docs: { source: { transform: tourCode } } },
  args: { steps: [] },
  argTypes: {
    indicator: { control: "inline-radio", options: ["dots", "text", "bar", "none"] },
    variant: { control: "inline-radio", options: ["plain", "solid"] },
    placement: { control: "inline-radio", options: ["top", "bottom", "start", "end", "center"] },
    size: { control: "inline-radio", options: ["sm", "md", "lg"] },
    steps: { control: false },
  },
  render: (args) => <Page {...args} />,
} satisfies Meta<typeof Tour>;

export default meta;
/** Something that is open covers the docs page, so there it gets a frame of its own. */
const ownFrame = (height: number) => ({
  docs: { story: { inline: false, height: `${height}px` } },
});

type Story = StoryObj<typeof meta>;

/** The light moves from one part of the page to the next, and the card goes along. */
export const Default: Story = {};

/** `variant="solid"` stands out by itself, so it needs no `mask`. The page can be used meanwhile. */
export const WithoutMask: Story = {
  args: { variant: "solid", mask: false, interactive: true, size: "sm", indicator: "text" },
};

/** `indicator="bar"` fills up with each step, for a longer tour. */
export const Bar: Story = {
  args: { indicator: "bar", defaultOpen: true },
  parameters: ownFrame(360),
};

/** `defaultStep` starts further on, such as where someone stopped last time. */
export const StartsLater: Story = {
  args: { defaultOpen: true, defaultStep: 2 },
  parameters: ownFrame(300),
};

/** Without `skippable` there is no way out but the end. Keep that for what has to be known. */
export const NoWayOut: Story = { args: { skippable: false, closeOnMaskPress: false } };

/** Right to left in the dark scheme. */
export const DarkRtl: Story = {
  args: { defaultOpen: true, defaultStep: 1 },
  globals: { scheme: "dark", direction: "rtl" },
};
