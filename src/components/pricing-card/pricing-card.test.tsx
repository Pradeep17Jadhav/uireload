import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { PricingCard } from "uireload/components/pricing-card";

describe("PricingCard", () => {
  it("names the plan and writes its price", () => {
    const { rerender } = render(<PricingCard name="Team" price={24} period="per month" />);
    const card = screen.getByRole("article", { name: "Team" });
    expect(screen.getByRole("heading", { level: 3 })).toHaveTextContent("Team");
    expect(card).toHaveTextContent("$24 per month");
    rerender(<PricingCard name="Team" price={24.5} originalPrice={30} titleAs="h2" />);
    expect(card).toHaveTextContent("Before: $30 $24.50");
    expect(screen.getByRole("heading", { level: 2 })).toBeInTheDocument();
    rerender(<PricingCard name="Team" price={125000} currency="INR" locale="en-IN" />);
    expect(card).toHaveTextContent("₹1,25,000");
    rerender(<PricingCard name="Team" price="Custom" />);
    expect(card).toHaveTextContent("Custom");
  });

  it("says what is and is not included", () => {
    render(
      <PricingCard
        name="Starter"
        price={0}
        highlighted
        badge="New"
        featuresTitle="You get"
        features={["Projects", { label: "Phone support", included: false }]}
        action={<button>Choose</button>}
      />
    );
    expect(screen.getAllByRole("listitem").map((node) => node.textContent)).toEqual([
      "Projects",
      "Not included: Phone support",
    ]);
    const card = screen.getByRole("article");
    expect(card).toHaveAttribute("data-highlighted");
    expect(card).toHaveTextContent(/New.*\$0.*Choose.*You get/);
  });
});
