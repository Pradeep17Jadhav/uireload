import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { StepCards } from "uireload/components/step-cards";

describe("StepCards", () => {
  const items = [
    { title: "Download", description: "One file.", icon: <svg data-testid="icon" /> },
    { title: "Open" },
  ];

  it("is an ordered list whose drawn numbers are hidden", () => {
    render(<StepCards items={items} />);
    const list = screen.getByRole("list");
    expect(list.tagName).toBe("OL");
    expect(list).not.toHaveAttribute("start");
    expect(list).toHaveAttribute("data-columns", "3");
    expect(screen.getAllByRole("listitem")).toHaveLength(2);
    expect(screen.getByText("01").closest('[aria-hidden="true"]')).toContainElement(
      screen.getByTestId("icon")
    );
    expect(screen.getByText("02")).toBeInTheDocument();
    expect(screen.getAllByRole("heading", { level: 3 })).toHaveLength(2);
  });

  it("continues from `start`, in the drawing and in the list", () => {
    render(<StepCards items={items} start={9} />);
    expect(screen.getByRole("list")).toHaveAttribute("start", "9");
    expect(screen.getByText("09")).toBeInTheDocument();
    expect(screen.getByText("10")).toBeInTheDocument();
  });
});
