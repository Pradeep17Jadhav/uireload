import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { UIReloadConfigProvider } from "uireload";
import { ProgressRing } from "uireload/components/progress-ring";

const fill = (container: HTMLElement) => container.querySelector(".uir-progress-ring__fill");

describe("ProgressRing", () => {
  it("is a named progress bar with its limits", () => {
    render(<ProgressRing label="Storage used" value={30} max={60} showValue />);
    const ring = screen.getByRole("progressbar", { name: "Storage used" });
    expect(ring).toHaveAttribute("aria-valuenow", "30");
    expect(ring).toHaveAttribute("aria-valuemax", "60");
    expect(ring).toHaveTextContent("50%");
    expect(ring).not.toHaveAttribute("aria-valuetext");
  });

  it("draws the share of the ring, and nothing at zero", () => {
    const { container, rerender } = render(<ProgressRing label="Goal" value={25} />);
    expect(fill(container)).toHaveAttribute("stroke-dasharray", "0.25 1");
    rerender(<ProgressRing label="Goal" value={50} shape="gauge" />);
    expect(fill(container)).toHaveAttribute("stroke-dasharray", "0.375 1");
    rerender(<ProgressRing label="Goal" value={0} />);
    expect(fill(container)).toBeNull();
  });

  it("stays between empty and full", () => {
    const { rerender } = render(<ProgressRing label="Goal" value={140} />);
    expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "100");
    rerender(<ProgressRing label="Goal" value={-3} />);
    expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "0");
    rerender(<ProgressRing label="Goal" value={Number.NaN} max={0} />);
    expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "0");
    expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuemax", "100");
  });

  it("reads out words instead of the percentage", () => {
    render(<ProgressRing label="Steps" value={3} max={4} valueLabel="3 of 4" showValue />);
    expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuetext", "3 of 4");
    expect(screen.getByText("3 of 4")).toBeInTheDocument();
  });

  it("takes any size and its own content", () => {
    render(
      <ProgressRing label="Goal" value={3} size={120} classNames={{ content: "x-content" }}>
        <b>3 h</b>
      </ProgressRing>
    );
    expect(screen.getByRole("progressbar").style.getPropertyValue("--uir-progress-ring-size")).toBe(
      "120px"
    );
    expect(screen.getByText("3 h").parentElement).toHaveClass("x-content");
  });
});

describe("ProgressRing: the number of the language", () => {
  it("writes the percentage as the locale does", () => {
    render(
      <UIReloadConfigProvider locale="de">
        <ProgressRing value={45} label="Hochladen" showValue />
      </UIReloadConfigProvider>
    );
    expect(screen.getByRole("progressbar").textContent).toBe("45\u00a0%");
  });
});
