import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { RadarChart } from "uireload/components/radar-chart";

const labels = ["Quality", "Speed", "Price"];
const series = [
  { label: "This year", values: [80, 60, null] },
  { label: "Last year", values: [70, 50, 40] },
];

describe("RadarChart", () => {
  it("reads out every score in its name, and one label at a time with the arrow keys", () => {
    render(<RadarChart label="Review" labels={labels} series={series} max={100} />);
    const plot = screen.getByRole("group");
    expect(plot).toHaveAccessibleName(
      "Review: This year: Quality 80, Speed 60, Price –; Last year: Quality 70, Speed 50, Price 40"
    );
    fireEvent.keyDown(plot, { key: "ArrowRight" });
    fireEvent.keyDown(plot, { key: "ArrowRight" });
    expect(plot.parentElement?.querySelector("[aria-live]")).toHaveTextContent(
      "Speed: This year 60, Last year 50"
    );
  });

  it("hides a series without changing the size of the others", () => {
    const { container } = render(<RadarChart label="Review" labels={labels} series={series} />);
    const shape = () =>
      container.querySelector('[data-slot="2"] .uir-chart__line')?.getAttribute("d");
    const before = shape();
    fireEvent.click(screen.getByRole("button", { name: "This year" }));
    expect(container.querySelectorAll(".uir-chart__line")).toHaveLength(1);
    expect(shape()).toBe(before);
  });
});
