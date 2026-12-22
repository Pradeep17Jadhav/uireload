import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { SectionHeader } from "uireload/components/section-header";

describe("SectionHeader", () => {
  it("renders a real heading and nothing for empty slots", () => {
    const { container } = render(<SectionHeader title="Orders" description="" actions={null} />);
    expect(screen.getByRole("heading", { level: 2, name: "Orders" })).toBeInTheDocument();
    expect(container.querySelector(".uir-section-header__eyebrow")).toBeNull();
    expect(container.querySelector(".uir-section-header__description")).toBeNull();
    expect(container.querySelector(".uir-section-header__actions")).toBeNull();
  });

  it("keeps the rank apart from the size", () => {
    render(<SectionHeader title="Orders" titleAs="h1" size="sm" titleId="t" />);
    const heading = screen.getByRole("heading", { level: 1 });
    expect(heading).toHaveAttribute("id", "t");
    expect(heading.closest(".uir-section-header")).toHaveAttribute("data-size", "sm");
  });

  it("does not leak `title` onto the element as a tooltip", () => {
    render(<SectionHeader data-testid="h" title="Orders" />);
    expect(screen.getByTestId("h")).not.toHaveAttribute("title");
  });

  it("is start-aligned when split", () => {
    render(
      <SectionHeader
        data-testid="h"
        title="Orders"
        eyebrow="Shop"
        align="center"
        layout="split"
        actions={<button>All</button>}
      />
    );
    expect(screen.getByTestId("h")).toHaveAttribute("data-align", "start");
    expect(screen.getByRole("button", { name: "All" }).parentElement).toHaveClass(
      "uir-section-header__actions"
    );
    expect(screen.getByText("Shop").tagName).toBe("P");
  });
});
