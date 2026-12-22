import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { MetricPanel } from "uireload/components/metric-panel";

describe("MetricPanel", () => {
  it("shows a headed figure and leaves nothing for empty slots", () => {
    const { container } = render(<MetricPanel label="Net worth" value={0} />);
    expect(screen.getByRole("heading", { level: 3, name: "Net worth" })).toBeInTheDocument();
    expect(screen.getByText("0")).toHaveClass("uir-metric-panel__value");
    for (const part of ["trend", "caption", "content", "items", "actions"]) {
      expect(container.querySelector(`.uir-metric-panel__${part}`), part).toBeNull();
    }
  });

  it.each([
    [{ value: "2%", direction: "up" }, "Up 2%", "success"],
    [{ value: "2%", direction: "down" }, "Down 2%", "danger"],
    [{ value: "2%" }, "2%", "neutral"],
    [{ value: "2%", direction: "up", tone: "warning" }, "Up 2%", "warning"],
  ] as const)("reads the trend %o as %s", (trend, text, tone) => {
    const { container } = render(<MetricPanel label="Spent" value="1" trend={trend} />);
    const node = container.querySelector(".uir-metric-panel__trend");
    expect(node?.textContent).toBe(text);
    expect(node).toHaveAttribute("data-tone", tone);
  });

  it("lists the supporting figures and holds content", () => {
    const { container } = render(
      <MetricPanel
        label="Net worth"
        value="10"
        variant="solid"
        items={[{ label: "Cash", value: "4" }]}
        actions={<button>Year</button>}
      >
        <p>chart</p>
      </MetricPanel>
    );
    expect(container.firstElementChild).toHaveAttribute("data-variant", "solid");
    expect(screen.getByRole("term")).toHaveTextContent("Cash");
    expect(screen.getByRole("definition")).toHaveTextContent("4");
    expect(screen.getByText("chart").parentElement).toHaveClass("uir-metric-panel__content");
    expect(screen.getByRole("button", { name: "Year" })).toBeInTheDocument();
  });
});
