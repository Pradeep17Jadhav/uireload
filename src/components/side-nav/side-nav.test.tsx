import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { SideNav, type SideNavEntry } from "uireload/components/side-nav";

const ITEMS: SideNavEntry[] = [
  { id: "home", label: "Home", href: "#home" },
  {
    type: "group",
    id: "work",
    label: "Work",
    items: [
      {
        id: "projects",
        label: "Projects",
        icon: <svg />,
        items: [
          { id: "active", label: "Active", href: "#active" },
          { id: "archive", label: "Archive", items: [{ id: "old", label: "2025", href: "#old" }] },
        ],
      },
      { id: "teams", label: "Teams", items: [{ id: "design", label: "Design", href: "#design" }] },
    ],
  },
  { type: "separator" },
  { id: "locked", label: "Locked", href: "#locked", disabled: true },
];

describe("SideNav", () => {
  it("marks the current item and opens the way to it", () => {
    render(<SideNav items={ITEMS} current="old" />);
    expect(screen.getByRole("link", { name: "2025" })).toHaveAttribute("aria-current", "page");
    expect(screen.getByRole("button", { name: "Projects" })).toHaveAttribute(
      "aria-expanded",
      "true"
    );
    expect(screen.queryByRole("link", { name: "Design" })).toBeNull();
  });

  it("opens and closes a parent, and reports it", async () => {
    const onExpandedChange = vi.fn();
    render(<SideNav items={ITEMS} onExpandedChange={onExpandedChange} />);
    await userEvent.click(screen.getByRole("button", { name: "Projects" }));
    expect(onExpandedChange).toHaveBeenLastCalledWith(["projects"]);
    expect(screen.getByRole("link", { name: "Active" })).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Projects" }));
    expect(screen.queryByRole("link", { name: "Active" })).toBeNull();
  });

  it("keeps one open at a time with singleExpand", async () => {
    render(<SideNav items={ITEMS} singleExpand defaultExpanded={["projects"]} />);
    await userEvent.click(screen.getByRole("button", { name: "Teams" }));
    expect(screen.getByRole("link", { name: "Design" })).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Active" })).toBeNull();
  });

  it("reports what is followed, and nothing for a disabled item", async () => {
    const onNavigate = vi.fn();
    render(<SideNav items={ITEMS} onNavigate={onNavigate} />);
    await userEvent.click(screen.getByRole("link", { name: "Home" }));
    expect(onNavigate).toHaveBeenCalledExactlyOnceWith("home");
    await userEvent.click(screen.getByText("Locked"));
    expect(onNavigate).toHaveBeenCalledOnce();
  });

  it("collapses to icons, keeps the names, and opens children beside it", async () => {
    const onCollapsedChange = vi.fn();
    render(<SideNav items={ITEMS} collapsible onCollapsedChange={onCollapsedChange} />);
    await userEvent.click(screen.getByRole("button", { name: "Collapse sidebar" }));
    expect(onCollapsedChange).toHaveBeenCalledWith(true);
    expect(screen.getByRole("button", { name: "Expand sidebar" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Home" })).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Projects" }));
    expect(screen.getByRole("dialog", { name: "Projects" })).toContainElement(
      screen.getByRole("link", { name: "Active" })
    );
    await userEvent.keyboard("{Escape}");
    expect(screen.queryByRole("link", { name: "Active" })).toBeNull();
  });

  it("tells the header and the footer whether it is collapsed", () => {
    const say = (collapsed: boolean) => (collapsed ? "short" : "long");
    const { rerender } = render(<SideNav items={ITEMS} header={say} />);
    expect(screen.getByText("long")).toBeInTheDocument();
    rerender(<SideNav items={ITEMS} header={say} collapsed />);
    expect(screen.getByText("short")).toBeInTheDocument();
  });
});

describe("SideNav: ids", () => {
  it("points at the list of an item whose id has a space", async () => {
    render(
      <SideNav
        items={[
          { id: "my team", label: "Team", items: [{ id: "x", label: "People", href: "/p" }] },
        ]}
      />
    );
    const button = screen.getByRole("button", { name: "Team" });
    await userEvent.click(button);
    const list = document.getElementById(button.getAttribute("aria-controls") ?? "");
    expect(list).toHaveTextContent("People");
  });
});

describe("SideNav: search engines", () => {
  const NESTED: SideNavEntry[] = [
    {
      id: "projects",
      label: "Projects",
      href: "/projects",
      items: [
        {
          id: "active",
          label: "Active",
          href: "/projects/active",
          target: "_blank",
          rel: "noopener",
        },
      ],
    },
  ];

  it("keeps the links of a closed item in the page, out of sight", async () => {
    const { container } = render(<SideNav items={NESTED} />);
    const active = container.querySelector('a[href="/projects/active"]');
    expect(active).not.toBeVisible();
    expect(active).toHaveAttribute("rel", "noopener");
    await userEvent.click(screen.getByRole("button"));
    expect(active).toBeVisible();
  });

  it("has each link once while the flyout of an icon is open", async () => {
    render(<SideNav items={NESTED} collapsed />);
    const links = () => document.querySelectorAll('a[href="/projects/active"]');
    expect(links()).toHaveLength(1);
    await userEvent.click(screen.getByRole("button", { name: "Projects" }));
    expect(links()).toHaveLength(1);
    expect(screen.getByRole("link", { name: "Active" })).toBeVisible();
  });
});
