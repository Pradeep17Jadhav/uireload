import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { PageFooter } from "uireload/components/page-footer";

describe("PageFooter", () => {
  const groups = [
    {
      title: "Help",
      links: [
        { label: "Guide", href: "/guide" },
        { label: "Status", href: "https://example.com", external: true },
      ],
    },
    { title: "Legal", links: [{ label: "Privacy", href: "/privacy" }] },
  ];

  it("is the page's footer, with its links in a named navigation", () => {
    render(<PageFooter brand="Acme" groups={groups} bottomStart="© 2026" />);
    const footer = screen.getByRole("contentinfo");
    expect(footer).toHaveTextContent("Acme");
    expect(footer).not.toHaveAttribute("data-compact");
    const nav = screen.getByRole("navigation", { name: "Footer" });
    expect(nav).toContainElement(screen.getByRole("link", { name: "Privacy" }));
    expect(screen.getAllByRole("heading", { level: 2 })).toHaveLength(2);
    expect(screen.getAllByRole("list")).toHaveLength(2);
    expect(screen.getByRole("link", { name: "Status" })).toHaveAttribute("data-external");
  });

  it("can be the last row alone", () => {
    render(<PageFooter bottomEnd="Made here" />);
    expect(screen.getByRole("contentinfo")).toHaveAttribute("data-compact");
    expect(screen.queryByRole("navigation")).toBeNull();
    expect(screen.getByText("Made here")).toHaveClass("uir-page-footer__bottom-end");
  });

  it("renders links through a router component, and takes a translated name", () => {
    const RouterLink = (props: React.ComponentProps<"a">) => <a data-router="" {...props} />;
    render(<PageFooter groups={groups} linkComponent={RouterLink} label="Fußzeile" />);
    expect(screen.getByRole("navigation", { name: "Fußzeile" })).toBeInTheDocument();
    for (const link of screen.getAllByRole("link")) expect(link).toHaveAttribute("data-router");
  });
});
