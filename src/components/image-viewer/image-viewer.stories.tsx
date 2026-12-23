import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react";

import { Button } from "uireload/components/button";
import { ImageViewer, type ImageViewerProps } from "uireload/components/image-viewer";

/** A drawing in place of a photo, so that the stories need no network. */
function drawing(sky: string, hill: string, wide = 900, high = 600): string {
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" width="${wide}" height="${high}" viewBox="0 0 900 600" ` +
    `preserveAspectRatio="xMidYMid slice"><rect width="900" height="600" fill="${sky}"/>` +
    `<circle cx="680" cy="160" r="70" fill="#fff" opacity=".85"/>` +
    `<path d="M0 420L240 220L430 400L600 260L900 470V600H0Z" fill="${hill}"/>` +
    `<path d="M0 500C200 440 420 560 900 480V600H0Z" fill="${hill}" opacity=".6"/></svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

const images = [
  { src: drawing("#93c5fd", "#1e3a8a"), alt: "Blue hills at noon", caption: "The road from Pune" },
  { src: drawing("#fdba74", "#7c2d12"), alt: "Orange hills at sunset" },
  { src: drawing("#86efac", "#14532d", 600, 900), alt: "Green hills, upright" },
  { src: drawing("#c4b5fd", "#4c1d95"), alt: "Violet hills before rain", caption: "June" },
  { src: drawing("#fda4af", "#881337"), alt: "Red hills in the morning" },
];

function FromButton(args: ImageViewerProps) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button onClick={() => setOpen(true)}>See 5 photos</Button>
      <ImageViewer {...args} open={open} onOpenChange={setOpen} />
    </>
  );
}

// The name "Show code" gives it: the button is only there to open it.
FromButton.displayName = "ImageViewer";

const meta = {
  title: "Components/ImageViewer",
  component: ImageViewer,
  args: { images, label: "Photos of the trip" },
  argTypes: {
    layout: { control: "inline-radio", options: ["grid", "row", "none"] },
    backdrop: { control: "inline-radio", options: ["dark", "blur", "surface"] },
    size: { control: "inline-radio", options: ["sm", "md", "lg"] },
    images: { control: false },
  },
} satisfies Meta<typeof ImageViewer>;

export default meta;
/** Something that is open covers the docs page, so there it gets a frame of its own. */
const ownFrame = (height: number) => ({
  docs: { story: { inline: false, height: `${height}px` } },
});

type Story = StoryObj<typeof meta>;

/** Press a picture to see it large. Zoom with the wheel, a double press or two fingers, and drag it. */
export const Default: Story = {};

/** The large view: the keys go through the set, and a small row shows where you are. */
export const Open: Story = { args: { defaultOpen: true }, parameters: ownFrame(520) };

/** `maxVisible` keeps the page short, and the last picture says how many more there are. */
export const WithMore: Story = { args: { maxVisible: 3, size: "lg", aspectRatio: "3 / 2" } };

/** `layout="row"` is one line that scrolls, under a product for example. */
export const Row: Story = { args: { layout: "row", size: "sm" } };

/** `layout="none"` shows nothing on the page. Open the viewer from a button of your own. */
export const FromAButton: Story = {
  args: { layout: "none" },
  render: (args) => <FromButton {...args} />,
};

/** `actions` chooses the buttons and their order, and `backdrop="surface"` takes the ground of the page. */
export const Actions: Story = {
  args: {
    defaultOpen: true,
    backdrop: "surface",
    actions: ["zoom", "rotate", "flip", "reset"],
    showStrip: false,
    defaultIndex: 3,
  },
  parameters: ownFrame(520),
};

/** A picture that is not there says so, and the others can still be seen. */
export const Missing: Story = {
  args: { images: [{ src: "data:image/png;base64,AAAA", alt: "A lost photo" }, ...images] },
};

/** Right to left in the dark scheme. */
export const DarkRtl: Story = {
  args: { defaultOpen: true, defaultIndex: 1 },
  globals: { scheme: "dark", direction: "rtl" },
};
