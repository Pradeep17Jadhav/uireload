import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react";

import { Calendar } from "uireload/components/calendar";

const meta = {
  title: "Components/Calendar",
  component: Calendar,
  args: { defaultValue: "2026-03-07", locale: "en-GB" },
  argTypes: {
    granularity: { control: "inline-radio", options: ["day", "month"] },
    openTo: { control: "inline-radio", options: ["day", "month", "year"] },
  },
} satisfies Meta<typeof Calendar>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const WithRange: Story = {
  args: { min: "2026-03-05", max: "2026-03-25", shouldDisableDate: (iso) => iso.endsWith("-14") },
};

export const Months: Story = { args: { granularity: "month", defaultValue: "2026-03" } };

export const Controlled: Story = {
  render: function Render(args) {
    const [value, setValue] = useState<string | null>("2026-03-07");
    return (
      <div>
        <Calendar {...args} value={value} onValueChange={setValue} />
        <p>
          Selected: <code>{value}</code>
        </p>
      </div>
    );
  },
};
