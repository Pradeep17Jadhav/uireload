import type { Meta, StoryObj } from "@storybook/react";

import { Button } from "uireload/components/button";
import { PricingCard } from "uireload/components/pricing-card";

const grid = {
  display: "grid",
  gap: "1.5rem",
  gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 15rem), 1fr))",
};

const meta = {
  title: "Secondary components/PricingCard",
  component: PricingCard,
  args: {
    name: "Team",
    description: "For a company that is growing",
    price: 24,
    period: "per person, per month",
    note: "Billed once a year",
    features: ["Unlimited projects", "20 people", { label: "Phone support", included: false }],
    action: (
      <Button variant="solid" tone="primary">
        Choose Team
      </Button>
    ),
  },
  argTypes: {
    action: { control: false },
    children: { control: false },
    features: { control: false },
  },
} satisfies Meta<typeof PricingCard>;

export default meta;
type Story = StoryObj<typeof meta>;

/** One plan. */
export const Default: Story = {
  decorators: [
    (Story) => (
      <div style={{ maxInlineSize: "20rem" }}>
        <Story />
      </div>
    ),
  ],
};

/** Three plans in a row, with one that stands out and one without a price. */
export const Plans: Story = {
  render: (args) => (
    <div style={grid}>
      <PricingCard
        {...args}
        name="Starter"
        description="For one person"
        price={0}
        period="forever"
        note={undefined}
        features={["3 projects", "Mail support", { label: "Reports", included: false }]}
        action={<Button>Choose Starter</Button>}
      />
      <PricingCard
        {...args}
        highlighted
        badge="Most popular"
        originalPrice={30}
        featuresTitle="Everything in Starter, and"
      />
      <PricingCard
        {...args}
        name="Business"
        description="For many teams"
        price="Custom"
        period={undefined}
        note={undefined}
        features={["Unlimited people", "Phone support", "A contract of your own"]}
        action={<Button>Talk to us</Button>}
      />
    </div>
  ),
};

/** Another currency, written the way it is there. */
export const Currency: Story = {
  args: { price: 125000, currency: "INR", locale: "en-IN", period: "per year", tone: "success" },
  render: (args) => (
    <div style={{ maxInlineSize: "20rem" }}>
      <PricingCard {...args} highlighted badge="Save 20%" />
    </div>
  ),
};

/** Right to left in the high contrast scheme. */
export const HighContrastRtl: Story = {
  args: { highlighted: true, badge: "Most popular", originalPrice: 30 },
  globals: { scheme: "high-contrast", direction: "rtl" },
};
