import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { ActionCard } from "uireload/components/action-card";

describe("ActionCard", () => {
  it("names the link by its title alone, and keeps root props on the card", () => {
    const ref = { current: null as HTMLElement | null };
    const { container } = render(
      <ActionCard
        ref={ref}
        className="mine"
        title="Guide"
        description="Set it up."
        icon={<svg data-testid="icon" />}
        href="/guide"
        target="_blank"
        rel="noopener"
      />
    );
    const link = screen.getByRole("link", { name: "Guide" });
    expect(link).toHaveAttribute("href", "/guide");
    expect(link).toHaveAttribute("target", "_blank");
    expect(link).toHaveAttribute("rel", "noopener");
    expect(screen.getByRole("heading", { level: 3 })).toContainElement(link);
    expect(container.firstElementChild).toHaveClass("uir-action-card", "uir-tile", "mine");
    expect(container.firstElementChild?.tagName).toBe("DIV");
    expect(ref.current).toBe(container.firstElementChild);
    expect(screen.getByTestId("icon").closest(".uir-avatar")).toHaveAttribute(
      "aria-hidden",
      "true"
    );
    expect(container.querySelector(".uir-action-card__arrow")).toHaveAttribute(
      "aria-hidden",
      "true"
    );
  });

  it("is a button that does not submit when there is no href", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    const { container } = render(<ActionCard title="New sheet" onClick={onClick} arrow={false} />);
    const button = screen.getByRole("button", { name: "New sheet" });
    expect(button).toHaveAttribute("type", "button");
    await user.click(button);
    // Once: the handler is on the control, not on the card as well.
    expect(onClick).toHaveBeenCalledOnce();
    expect(container.querySelector(".uir-action-card__arrow")).toBeNull();
  });

  it("renders the link through a router component", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn((event: React.MouseEvent) => event.preventDefault());
    const RouterLink = ({ href, ...props }: React.ComponentProps<"a">) => (
      <a data-router="" href={href} {...props} />
    );
    render(<ActionCard title="Guide" href="/guide" linkComponent={RouterLink} onClick={onClick} />);
    const link = screen.getByRole("link", { name: "Guide" });
    expect(link).toHaveAttribute("data-router");
    await user.click(link);
    expect(onClick).toHaveBeenCalledOnce();
  });

  it("puts children under the description", () => {
    render(
      <ActionCard title="Guide" href="/guide">
        <button>Save for later</button>
      </ActionCard>
    );
    const button = screen.getByRole("button", { name: "Save for later" });
    expect(button.closest(".uir-action-card__content")).not.toBeNull();
    expect(screen.getByRole("link")).not.toContainElement(button);
  });
});
