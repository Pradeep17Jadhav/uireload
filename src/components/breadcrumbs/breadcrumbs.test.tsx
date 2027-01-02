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

describe("Breadcrumbs: structured data", () => {
  const PATH: BreadcrumbItem[] = [
    { id: "home", label: "Home", href: "/" },
    { id: "section", label: "Section" },
    { id: "shoes", label: <b>Shoes</b>, textValue: "Shoes", href: "/shoes" },
    { id: "boot", label: "Boot </script><b>", href: "/shoes/boot" },
  ];
  const script = (container: HTMLElement) =>
    container.querySelector('script[type="application/ld+json"]');
  const list = (container: HTMLElement) =>
    (JSON.parse(script(container)?.textContent ?? "null") as { itemListElement: unknown[] })
      .itemListElement;

  it("describes the path, with whole addresses, and leaves out what it cannot describe", () => {
    const logged = vi.spyOn(console, "error");
    const { container } = render(
      <Breadcrumbs items={PATH} structuredData={{ baseUrl: "https://example.com" }} maxItems={2} />
    );
    expect(list(container)).toEqual([
      { "@type": "ListItem", position: 1, name: "Home", item: "https://example.com/" },
      { "@type": "ListItem", position: 2, name: "Shoes", item: "https://example.com/shoes" },
      {
        "@type": "ListItem",
        position: 3,
        name: "Boot </script><b>",
        item: "https://example.com/shoes/boot",
      },
    ]);
    expect(script(container)?.innerHTML).not.toContain("<");
    expect(logged).not.toHaveBeenCalled();
    logged.mockRestore();
  });

  it("stops at the current page, which needs no address", () => {
    const { container } = render(
      <Breadcrumbs
        structuredData
        items={[
          { id: "home", label: "Home", href: "/" },
          { id: "here", label: "Here", current: true },
          { id: "next", label: "Next", href: "/next" },
        ]}
      />
    );
    expect(list(container)).toEqual([
      { "@type": "ListItem", position: 1, name: "Home", item: "/" },
      { "@type": "ListItem", position: 2, name: "Here" },
    ]);
  });

  it("adds nothing unless asked, and nothing for a path of one step", () => {
    const { container, rerender } = render(<Breadcrumbs items={PATH} />);
    expect(script(container)).toBeNull();
    rerender(<Breadcrumbs items={PATH.slice(0, 1)} structuredData />);
    expect(script(container)).toBeNull();
  });
});
