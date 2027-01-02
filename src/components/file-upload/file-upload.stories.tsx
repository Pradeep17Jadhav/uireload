import type { Meta, StoryObj } from "@storybook/react";

import { FileUpload, type FileUploadItem } from "uireload/components/file-upload";

const FILES: FileUploadItem[] = [
  { id: "1", name: "contract-signed.pdf", size: 1_840_000, status: "done", url: "#contract" },
  { id: "2", name: "site-photos.zip", size: 48_200_000, status: "uploading", progress: 62 },
  { id: "3", name: "notes.docx", size: 24_500, status: "ready" },
  { id: "4", name: "floor-plan.dwg", size: 9_100_000, status: "error", error: "Connection lost" },
];

const picture = (colour: string): string =>
  `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 4 3"><path fill="${colour}" d="M0 0h4v3H0z"/><path fill="white" fill-opacity=".45" d="M0 3l1.4-1.6 1 1 .6-.6L4 3z"/></svg>`
  )}`;

const meta = {
  title: "Components/FileUpload",
  component: FileUpload,
  args: {
    label: "Attachments",
    hint: "PDF or image, up to 5 MB each",
    accept: "application/pdf,image/*",
    maxSize: 5_000_000,
    multiple: true,
    locale: "en",
  },
  argTypes: {
    layout: { control: "inline-radio", options: ["rows", "grid"] },
    size: { control: "inline-radio", options: ["sm", "md", "lg"] },
    variant: { control: "inline-radio", options: ["dropzone", "button"] },
    tone: {
      control: "inline-radio",
      options: ["primary", "secondary", "success", "warning", "danger", "info", "neutral"],
    },
  },
  decorators: [
    (Story) => (
      <div style={{ maxInlineSize: "32rem" }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof FileUpload>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Choose, drop or paste. Files of the wrong kind or size are turned away with a reason. */
export const Default: Story = {};

/** With `upload`, each file is sent as it is added, and can be cancelled or tried again. */
export const Uploads: Story = {
  args: {
    accept: undefined,
    hint: "Try any small file. Every third one fails.",
    upload: (() => {
      let count = 0;
      return (_file, { onProgress, signal }) => {
        count += 1;
        const fails = count % 3 === 0;
        return new Promise((resolve, reject) => {
          let percent = 0;
          const timer = setInterval(() => {
            percent += 8;
            onProgress(percent);
            if (percent < (fails ? 50 : 100)) return;
            clearInterval(timer);
            if (fails) reject(new Error("The connection was lost"));
            else resolve();
          }, 150);
          signal.addEventListener("abort", () => clearInterval(timer));
        });
      };
    })(),
  },
};

/** Every state a file can be in. */
export const States: Story = { args: { defaultValue: FILES } };

/** Tiles for pictures. */
export const Pictures: Story = {
  args: {
    layout: "grid",
    label: "Photos",
    defaultValue: ["#0f766e", "#b45309", "#4338ca"].map((colour, index) => ({
      id: String(index),
      name: `photo-${index + 1}.jpg`,
      size: 820_000 + index * 91_000,
      thumbnail: picture(colour),
      status: "done",
    })),
  },
};

/** Only a button, for a tight form. It takes dropped files too. */
export const ButtonOnly: Story = { args: { variant: "button", multiple: false } };

/** The three sizes. */
export const Sizes: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "1.5rem" }}>
      {(["sm", "md", "lg"] as const).map((size) => (
        <FileUpload key={size} {...args} label={size} size={size} />
      ))}
    </div>
  ),
};

/** Right to left in the high contrast scheme. */
export const HighContrastRtl: Story = {
  args: { defaultValue: FILES },
  globals: { scheme: "high-contrast", direction: "rtl" },
};

/** `status` is for something that is not an error, with the reason in `helperText`. Each file has a status of its own too. */
export const Status: Story = {
  args: { status: "warning", helperText: "Files are deleted after 30 days" },
};
