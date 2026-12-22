import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { Breadcrumbs, type BreadcrumbItem } from "uireload/components/breadcrumbs";

const ITEMS: BreadcrumbItem[] = ["Home", "Finance", "Reports", "2026", "March"].map((label) => ({
  id: label.toLowerCase(),
  label,
  href: `#${label.toLowerCase()}`,
}));

describe("Breadcrumbs", () => {
  it("links every step but the last, which is the current page", () => {
    render(<Breadcrumbs items={ITEMS} />);
    const nav = screen.getByRole("navigation", { name: "Breadcrumb" });
    expect(within(nav).getAllByRole("link")).toHaveLength(4);
    expect(within(nav).getByText("March").closest("[aria-current]")).toHaveAttribute(
      "aria-current",
      "page"
    );
  });

  it("collapses the middle into a menu", async () => {
    const onNavigate = vi.fn();
    render(<Breadcrumbs items={ITEMS} maxItems={3} onNavigate={onNavigate} />);
    expect(screen.queryByRole("link", { name: "Reports" })).toBeNull();
    const more = screen.getByRole("button", { name: "Show 3 more" });
    await userEvent.click(more);
    expect(more).toHaveAttribute("aria-expanded", "true");
    await userEvent.click(screen.getByRole("link", { name: "Reports" }));
    expect(onNavigate).toHaveBeenCalledWith("reports");
    expect(more).toHaveAttribute("aria-expanded", "false");
  });

  it("opens in place and keeps the focus in the path", async () => {
    render(<Breadcrumbs items={ITEMS} maxItems={3} collapseTo="expand" />);
    await userEvent.click(screen.getByRole("button", { name: "Show 3 more" }));
    expect(screen.getAllByRole("link")).toHaveLength(4);
    expect(screen.getByRole("navigation")).toContainElement(document.activeElement as HTMLElement);
  });

  it("collapses only when there are too many, and keeps the ends asked for", () => {
    const { rerender } = render(<Breadcrumbs items={ITEMS} maxItems={5} />);
    expect(screen.queryByRole("button")).toBeNull();
    rerender(
      <Breadcrumbs items={ITEMS} maxItems={4} itemsBeforeCollapse={2} itemsAfterCollapse={2} />
    );
    expect(screen.getByRole("button", { name: "Show 1 more" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Finance" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "2026" })).toBeInTheDocument();
  });

  it("takes a router link, a button step and an item marked as current", async () => {
    const onSelect = vi.fn();
    render(
      <Breadcrumbs
        linkComponent={({ href, ...rest }) => <a data-router={href} href={href} {...rest} />}
        items={[
          { id: "a", label: "A", href: "/a" },
          { id: "b", label: "B", onSelect },
          { id: "c", label: "C", current: true },
          { id: "d", label: "D" },
        ]}
      />
    );
    expect(screen.getByRole("link", { name: "A" })).toHaveAttribute("data-router", "/a");
    await userEvent.click(screen.getByRole("button", { name: "B" }));
    expect(onSelect).toHaveBeenCalledOnce();
    expect(screen.getByText("C").closest("[aria-current]")).not.toBeNull();
    expect(screen.getByText("D").closest("[aria-current]")).toBeNull();
  });
});
