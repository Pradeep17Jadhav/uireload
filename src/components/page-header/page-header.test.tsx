import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { PageHeader } from "uireload/components/page-header";

describe("PageHeader", () => {
  it("is only a title when that is all it gets", () => {
    const { container } = render(<PageHeader title="Orders" />);
    expect(screen.getByRole("heading", { level: 1, name: "Orders" })).toBeInTheDocument();
    for (const part of [
      "breadcrumbs",
      "eyebrow",
      "back",
      "media",
      "status",
      "description",
      "meta",
    ]) {
      expect(container.querySelector(`.uir-page-header__${part}`), part).toBeNull();
    }
  });

  it("holds every slot", () => {
    render(
      <PageHeader
        title="Order 1042"
        titleAs="h2"
        eyebrow="Shop"
        breadcrumbs={[
          { id: "orders", label: "Orders", href: "#orders" },
          { id: "1042", label: "Order 1042" },
        ]}
        media={<span>Logo</span>}
        status="Paid"
        description="Placed on 15 March"
        meta="Updated today"
        actions={<button>Refund</button>}
      >
        <span>Tabs</span>
      </PageHeader>
    );
    expect(screen.getByRole("heading", { level: 2 })).toHaveTextContent("Order 1042");
    expect(screen.getByRole("link", { name: "Orders" })).toBeInTheDocument();
    for (const text of [
      "Shop",
      "Logo",
      "Paid",
      "Placed on 15 March",
      "Updated today",
      "Refund",
      "Tabs",
    ]) {
      expect(screen.getByText(text)).toBeInTheDocument();
    }
  });

  it("goes back with a button, or a link of the router's", async () => {
    const onClick = vi.fn();
    const { rerender } = render(<PageHeader title="Order" back={{ onClick }} />);
    await userEvent.click(screen.getByRole("button", { name: "Back" }));
    expect(onClick).toHaveBeenCalledExactlyOnceWith();
    const Router = (props: { href?: string }) => <a data-router="" {...props} />;
    rerender(
      <PageHeader
        title="Order"
        back={{ href: "#orders", label: "Back to orders" }}
        linkComponent={Router}
      />
    );
    const link = screen.getByRole("link", { name: "Back to orders" });
    expect(link).toHaveAttribute("href", "#orders");
    expect(link).toHaveAttribute("data-router");
  });
});

describe("PageHeader: search engines", () => {
  it("gives the way back a text, and the path as structured data", () => {
    const { container } = render(
      <PageHeader
        title="March"
        back={{ label: "Back to reports", href: "/reports" }}
        breadcrumbs={[
          { id: "reports", label: "Reports", href: "/reports" },
          { id: "march", label: "March" },
        ]}
        structuredData
      />
    );
    expect(screen.getByRole("link", { name: "Back to reports" })).toHaveTextContent(
      "Back to reports"
    );
    expect(container.querySelector("script")?.textContent).toContain("BreadcrumbList");
  });
});
