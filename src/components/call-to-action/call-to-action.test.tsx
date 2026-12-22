import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { CallToAction } from "uireload/components/call-to-action";

describe("CallToAction", () => {
  it("is a landmark named by its title", () => {
    render(<CallToAction title="Try it" description="Free." actions={<button>Get</button>} />);
    const region = screen.getByRole("region", { name: "Try it" });
    expect(region).toHaveClass("uir-call-to-action", "uir-tile");
    expect(region).toHaveAttribute("data-variant", "soft");
    expect(region).toContainElement(screen.getByRole("heading", { level: 2, name: "Try it" }));
    expect(region).toContainElement(screen.getByRole("button", { name: "Get" }));
    expect(region.querySelector(".uir-call-to-action__footnote")).toBeNull();
  });

  it("can be named by the caller", () => {
    render(<CallToAction title="Try it" aria-label="Download" />);
    expect(screen.getByRole("region", { name: "Download" })).not.toHaveAttribute("aria-labelledby");
  });

  it("gives two bands different ids", () => {
    render(
      <>
        <CallToAction title="One" />
        <CallToAction title="Two" />
      </>
    );
    expect(screen.getByRole("region", { name: "One" })).toBeInTheDocument();
    expect(screen.getByRole("region", { name: "Two" })).toBeInTheDocument();
  });

  it("passes layout and size on to the header", () => {
    const { container } = render(
      <CallToAction title="Try it" layout="split" size="lg" variant="solid" footnote="No card" />
    );
    const header = container.querySelector(".uir-section-header");
    expect(header).toHaveAttribute("data-layout", "split");
    expect(header).toHaveAttribute("data-size", "lg");
    expect(screen.getByText("No card")).toHaveClass("uir-call-to-action__footnote");
  });
});
