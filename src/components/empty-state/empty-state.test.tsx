import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { EmptyState } from "uireload/components/empty-state";

describe("EmptyState", () => {
  it("leaves nothing behind for empty slots", () => {
    const { container } = render(<EmptyState title="No invoices" />);
    expect(screen.getByRole("heading", { name: "No invoices" })).toBeInTheDocument();
    for (const part of ["icon", "media", "description", "content", "actions"]) {
      expect(container.querySelector(`.uir-empty-state__${part}`), part).toBeNull();
    }
    expect(screen.queryByRole("status")).toBeNull();
  });

  it("holds every slot and takes the rank it is given", () => {
    render(
      <EmptyState
        title="No invoices"
        titleAs="h4"
        description="Send one first."
        icon={<svg data-testid="icon" />}
        actions={<button>New invoice</button>}
      >
        <a href="#help">Help</a>
      </EmptyState>
    );
    expect(screen.getByRole("heading", { level: 4 })).toBeInTheDocument();
    expect(screen.getByText("Send one first.")).toBeInTheDocument();
    expect(screen.getByTestId("icon")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "New invoice" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Help" })).toBeInTheDocument();
  });

  it("announces itself on request", () => {
    render(<EmptyState announce title="No results" />);
    expect(screen.getByRole("status")).toHaveTextContent("No results");
  });
});
