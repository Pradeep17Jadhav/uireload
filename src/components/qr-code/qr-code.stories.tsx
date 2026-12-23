import type { Meta, StoryObj } from "@storybook/react";

import { QRCode } from "uireload/components/qr-code";

const logo = (
  <svg viewBox="0 0 40 40" aria-hidden="true">
    <rect width="40" height="40" rx="10" fill="#4338ca" />
    <path d="M12 11v11a8 8 0 0 0 16 0V11" fill="none" stroke="#fff" strokeWidth="5" />
  </svg>
);

const meta = {
  title: "Components/QRCode",
  component: QRCode,
  args: { value: "https://example.com/menu", label: "Link to the menu" },
  argTypes: {
    shape: { control: "inline-radio", options: ["square", "rounded", "dots"] },
    cornerShape: { control: "inline-radio", options: ["square", "rounded", "dots"] },
    errorLevel: { control: "inline-radio", options: ["L", "M", "Q", "H"] },
    status: { control: "inline-radio", options: ["active", "loading", "expired", "scanned"] },
    size: { control: "inline-radio", options: ["sm", "md", "lg"] },
    color: { control: "color" },
    background: { control: "color" },
  },
} satisfies Meta<typeof QRCode>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Dark on light in every theme, because many phones cannot read it the other way round. */
export const Default: Story = { args: { caption: "Scan to see the menu" } };

/** The squares and the three corners each have a shape. */
export const Shapes: Story = {
  render: (args) => (
    <div style={{ display: "flex", flexWrap: "wrap", gap: "1.5rem" }}>
      <QRCode {...args} caption="square" />
      <QRCode {...args} shape="rounded" caption="rounded" />
      <QRCode {...args} shape="dots" caption="dots" />
      <QRCode {...args} shape="dots" cornerShape="rounded" caption="dots, rounded corners" />
    </div>
  ),
};

/** Colours of a brand. Keep the squares much darker than the ground. */
export const Colours: Story = {
  args: { shape: "rounded", color: "#312e81", cornerColor: "#9d174d", background: "#fdf4ff" },
};

/** A `logo` hides squares, so the code is made to bear it. Keep it small. */
export const WithLogo: Story = { args: { logo, shape: "rounded", color: "#312e81", size: "lg" } };

/** `status` covers the code while it must not be scanned. `onRefresh` adds the button. */
export const States: Story = {
  render: (args) => (
    <div style={{ display: "flex", flexWrap: "wrap", gap: "1.5rem" }}>
      <QRCode {...args} status="loading" caption="loading" />
      <QRCode {...args} status="expired" caption="expired" onRefresh={() => undefined} />
      <QRCode {...args} status="scanned" caption="scanned" />
    </div>
  ),
};

/** `download` saves it as a picture, `png` for a message or `svg` for print. */
export const Download: Story = { args: { download: "png", downloadName: "menu" } };

/** More text makes smaller squares, and more than fits says so. */
export const LongText: Story = {
  render: (args) => (
    <div style={{ display: "flex", flexWrap: "wrap", gap: "1.5rem" }}>
      <QRCode {...args} value={"A longer text makes the squares smaller. ".repeat(8)} />
      <QRCode {...args} value={"x".repeat(3000)} />
    </div>
  ),
};

/** Right to left in the dark scheme. */
export const DarkRtl: Story = {
  args: { caption: "Scan to see the menu", download: "svg" },
  globals: { scheme: "dark", direction: "rtl" },
};
