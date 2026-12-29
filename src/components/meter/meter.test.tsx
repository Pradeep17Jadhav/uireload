import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { Meter } from "uireload/components/meter";

const ZONES = [
  { upTo: 60, tone: "success", label: "Healthy" },
  { upTo: 100, tone: "danger", label: "Full" },
] as const;

describe("Meter", () => {
  it("is a meter with a name, a value and its limits", () => {
    render(<Meter label="Storage" value={72} formatValue={(value) => `${value} GB`} />);
    const meter = screen.getByRole("meter", { name: "Storage" });
    expect(meter).toHaveAttribute("aria-valuenow", "72");
    expect(meter).toHaveAttribute("aria-valuemin", "0");
    expect(meter).toHaveAttribute("aria-valuemax", "100");
    expect(meter).toHaveAttribute("aria-valuetext", expect.stringContaining("72 GB"));
  });

  it("keeps its name without the label", () => {
    render(<Meter label="Storage" value={72} showLabel={false} />);
    expect(screen.getByRole("meter", { name: "Storage" })).toBeInTheDocument();
  });

  it("stays on its scale", () => {
    const { container } = render(<Meter label="Storage" value={140} max={100} />);
    expect(screen.getByRole("meter")).toHaveAttribute("aria-valuenow", "100");
    expect(container.querySelector(".uir-meter__fill")).toHaveStyle({ inlineSize: "100%" });
  });

  it("takes the colour of its part of the scale, and says what the part means", () => {
    const { container } = render(<Meter label="Storage" value={90} zones={ZONES} />);
    expect(container.querySelector(".uir-meter")).toHaveAttribute("data-tone", "danger");
    expect(screen.getByRole("meter")).toHaveAttribute(
      "aria-valuetext",
      expect.stringContaining("Full")
    );
  });

  it("says the target", () => {
    render(<Meter label="Savings" value={50} target={80} targetLabel="Goal" />);
    expect(screen.getByRole("meter")).toHaveAttribute(
      "aria-valuetext",
      expect.stringContaining("Goal: 80")
    );
  });

  it("draws a gauge without a fill when there is nothing", () => {
    const { container } = render(<Meter label="Storage" value={0} variant="gauge" />);
    expect(container.querySelector(".uir-meter__arc-value")).toHaveAttribute("data-empty");
  });
});

describe("Meter: a value that is not a number", () => {
  it("stands at the start of the scale", () => {
    const { container } = render(<Meter label="Load" value={Number.NaN} />);
    expect(screen.getByRole("meter")).toHaveAttribute("aria-valuenow", "0");
    expect(container.innerHTML).not.toContain("NaN%");
  });
});
