import { createRef, forwardRef, type ComponentPropsWithoutRef } from "react";
import { createPortal } from "react-dom";
import { act, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { renderWithProviders } from "uireload-test";

import { Navbar, type NavbarItem } from "uireload/components/navbar";

const ITEMS: readonly NavbarItem[] = [
  { id: "home", label: "Home", href: "/" },
  { id: "projects", label: "Projects", href: "/projects" },
  { id: "settings", label: "Settings", href: "/settings" },
];

describe("Navbar", () => {
  it("renders a navigation landmark with a name", () => {
    render(<Navbar items={ITEMS} label="Main" />);

    const nav = screen.getByRole("navigation", { name: "Main" });
    expect(nav.tagName).toBe("NAV");
  });

  /*
   * The default name.
   *
   * A `<nav>` with no name is announced as "navigation" and nothing else, so on a page with a secondary bar
   * the two are indistinguishable. "Main" is right more often than not, which is why it is a default rather
   * than a required prop — but it is a default, not a fixed value.
   */
  it("falls back to the catalogue name when no label is given", () => {
    render(<Navbar items={ITEMS} />);
    expect(screen.getByRole("navigation")).toHaveAttribute("aria-label", "Main");
  });

  it("renders the items as a list, so a screen reader user can navigate it as one", () => {
    render(<Navbar items={ITEMS} label="Main" />);

    const list = within(screen.getByRole("navigation")).getByRole("list");
    expect(within(list).getAllByRole("listitem")).toHaveLength(3);
  });

  it("renders a destination as a real link", () => {
    render(<Navbar items={ITEMS} label="Main" />);

    const link = screen.getByRole("link", { name: "Projects" });
    expect(link).toHaveAttribute("href", "/projects");
  });

  it("forwards native attributes to the root", () => {
    render(<Navbar items={ITEMS} label="Main" data-testid="root" id="main-nav" lang="en" />);

    const root = screen.getByTestId("root");
    expect(root).toHaveAttribute("id", "main-nav");
    expect(root).toHaveAttribute("lang", "en");
  });

  it("merges a consumer className rather than replacing ours", () => {
    render(<Navbar items={ITEMS} label="Main" className="consumer-class" />);

    const nav = screen.getByRole("navigation");
    expect(nav).toHaveClass("uir-navbar");
    expect(nav).toHaveClass("consumer-class");
  });

  it("forwards its ref to the root element", () => {
    const ref = createRef<HTMLElement>();
    render(<Navbar ref={ref} items={ITEMS} />);

    expect(ref.current?.tagName).toBe("NAV");
  });

  /*
   * "Where am I?" must be answerable without reading every link, and `aria-current="page"` is how.
   */
  describe("the current page", () => {
    it("marks the item with aria-current when set on the item", () => {
      render(<Navbar items={[{ ...ITEMS[1]!, current: true }]} label="Main" />);

      expect(screen.getByRole("link", { name: "Projects" })).toHaveAttribute(
        "aria-current",
        "page"
      );
    });

    it("marks the item named by the current prop", () => {
      render(<Navbar items={ITEMS} current="settings" label="Main" />);

      expect(screen.getByRole("link", { name: "Settings" })).toHaveAttribute(
        "aria-current",
        "page"
      );
      expect(screen.getByRole("link", { name: "Home" })).not.toHaveAttribute("aria-current");
    });

    it("lets the current prop override a stale item flag", () => {
      /*
       * A consumer holding one piece of state should not have to copy it into every item on every render, so
       * the prop wins rather than being merged with `item.current`.
       */
      render(
        <Navbar
          items={[{ ...ITEMS[0]!, current: true }, ...ITEMS.slice(1)]}
          current="settings"
          label="Main"
        />
      );

      expect(screen.getByRole("link", { name: "Home" })).not.toHaveAttribute("aria-current");
      expect(screen.getByRole("link", { name: "Settings" })).toHaveAttribute(
        "aria-current",
        "page"
      );
    });

    it("marks nothing when no page is current", () => {
      render(<Navbar items={ITEMS} label="Main" />);

      expect(screen.queryAllByRole("link")).toHaveLength(3);
      for (const link of screen.getAllByRole("link")) {
        expect(link).not.toHaveAttribute("aria-current");
      }
    });

    it("emits a data attribute as well, so CSS owns the styling", () => {
      render(<Navbar items={ITEMS} current="home" label="Main" />);
      expect(screen.getByRole("link", { name: "Home" })).toHaveAttribute("data-current", "");
    });

    it("keeps the state out of the class name", () => {
      render(<Navbar items={ITEMS} current="home" label="Main" />);
      expect(screen.getByRole("link", { name: "Home" }).className).toBe("uir-navbar__link");
    });
  });

  /*
   * The element choice per item.
   *
   * A destination navigates and an action performs. Rendering "Sign out" as a link is a claim the browser
   * will try to follow, and it cannot be middle-clicked or copied.
   */
  describe("honest elements", () => {
    it("renders an action with no href as a button, not a link", () => {
      render(
        <Navbar items={[{ id: "signout", label: "Sign out", onSelect: () => {} }]} label="Main" />
      );

      expect(screen.getByRole("button", { name: "Sign out" })).toBeInTheDocument();
      expect(screen.queryByRole("link", { name: "Sign out" })).toBeNull();
    });

    it("renders an item with neither href nor onSelect as inert text", () => {
      /*
       * A section name that is not yet a page. As a link with no `href` it would be focusable and do nothing;
       * as a button it would announce a control that performs no action.
       */
      render(<Navbar items={[{ id: "soon", label: "Coming soon" }]} label="Main" />);

      expect(screen.queryByRole("link")).toBeNull();
      expect(screen.queryByRole("button")).toBeNull();
      expect(screen.getByText("Coming soon")).toBeInTheDocument();
    });

    it("gives the inert entry no pointer affordance", () => {
      render(<Navbar items={[{ id: "soon", label: "Coming soon" }]} label="Main" />);

      // The entry, not the label span inside it — `getByText` returns the innermost match.
      expect(screen.getByText("Coming soon").closest(".uir-navbar__link")).toHaveClass(
        "uir-navbar__link--static"
      );
    });

    it("mixes links, buttons and text in one list", () => {
      render(
        <Navbar
          items={[
            { id: "home", label: "Home", href: "/" },
            { id: "signout", label: "Sign out", onSelect: () => {} },
            { id: "soon", label: "Soon" },
          ]}
          label="Main"
        />
      );

      expect(screen.getByRole("list")).toBeInTheDocument();
      expect(screen.getAllByRole("listitem")).toHaveLength(3);
    });

    it("calls an item's own onSelect and then reports to onNavigate", async () => {
      const user = userEvent.setup();
      const order: string[] = [];

      render(
        <Navbar
          items={[{ id: "save", label: "Save", onSelect: () => order.push("item") }]}
          onNavigate={() => order.push("navbar")}
          label="Main"
        />
      );

      await user.click(screen.getByRole("button", { name: "Save" }));
      expect(order).toEqual(["item", "navbar"]);
    });

    it("reports an activated link by id", async () => {
      const user = userEvent.setup();
      const onNavigate = vi.fn();

      render(<Navbar items={ITEMS} onNavigate={onNavigate} label="Main" />);
      await user.click(screen.getByRole("link", { name: "Projects" }));

      expect(onNavigate).toHaveBeenCalledWith("projects");
    });
  });

  /*
   * A disabled link and a disabled button are deliberately different.
   *
   * A `<button>` has a native `disabled` and using it removes the control from the tab sequence, which is
   * right for a control that cannot be used.
   *
   * A link has no such attribute, and dropping the `href` instead would be worse than useless: an `<a>`
   * without an `href` has no implicit link *role*, so the item would leave the accessibility tree entirely
   * rather than being marked unavailable. `aria-disabled` keeps it present, focusable and announced as
   * unavailable, and `preventDefault()` stops the navigation.
   */
  describe("disabled items", () => {
    it("keeps a disabled link present and focusable, but marked unavailable", () => {
      render(<Navbar items={[{ ...ITEMS[0]!, disabled: true }]} label="Main" />);

      const link = screen.getByRole("link", { name: "Home" });
      expect(link).toHaveAttribute("aria-disabled", "true");
      // Still a link, still has its destination, still in the tab sequence.
      expect(link).toHaveAttribute("href", "/");
      expect(link).not.toHaveAttribute("tabindex");
    });

    it("does not report a disabled link to onNavigate", async () => {
      const user = userEvent.setup();
      const onNavigate = vi.fn();

      render(
        <Navbar items={[{ ...ITEMS[0]!, disabled: true }]} onNavigate={onNavigate} label="Main" />
      );
      await user.click(screen.getByRole("link", { name: "Home" }));

      expect(onNavigate).not.toHaveBeenCalled();
    });

    it("uses the native disabled attribute on a button", () => {
      render(
        <Navbar
          items={[{ id: "save", label: "Save", onSelect: () => {}, disabled: true }]}
          label="Main"
        />
      );

      expect(screen.getByRole("button", { name: "Save" })).toBeDisabled();
    });

    it("disables every item when the whole navbar is disabled", () => {
      render(<Navbar items={ITEMS} disabled label="Main" />);

      for (const link of screen.getAllByRole("link")) {
        expect(link).toHaveAttribute("aria-disabled", "true");
        // The href survives: removing it would remove the link role, not just the ability to follow it.
        expect(link).toHaveAttribute("href");
      }
    });

    it("leaves the others usable when one item is disabled", async () => {
      const user = userEvent.setup();
      const onNavigate = vi.fn();

      render(
        <Navbar
          items={[{ ...ITEMS[0]!, disabled: true }, ITEMS[1]!]}
          onNavigate={onNavigate}
          label="Main"
        />
      );

      await user.click(screen.getByRole("link", { name: "Projects" }));
      expect(onNavigate).toHaveBeenCalledWith("projects");
    });
  });

  /*
   * There is no widget pattern here, so there is no arrow-key contract.
   *
   * `Tab` moving through the links is the whole keyboard story. Adding Up/Down would make `Tab` mean something
   * different on this component than on every other list of links on the page, and the authoring practices
   * define no such pattern for navigation.
   */
  describe("keyboard", () => {
    it("moves through the links with Tab, in order", async () => {
      const user = userEvent.setup();
      render(<Navbar items={ITEMS} label="Main" />);

      await user.tab();
      expect(screen.getByRole("link", { name: "Home" })).toHaveFocus();

      await user.tab();
      expect(screen.getByRole("link", { name: "Projects" })).toHaveFocus();

      await user.tab();
      expect(screen.getByRole("link", { name: "Settings" })).toHaveFocus();
    });

    it("gives no link a positive tabindex", () => {
      render(<Navbar items={ITEMS} label="Main" />);

      for (const link of screen.getAllByRole("link")) {
        const tabIndex = link.getAttribute("tabindex");
        expect(tabIndex === null || Number(tabIndex) <= 0).toBe(true);
      }
    });

    it("activates a link on Enter", async () => {
      const user = userEvent.setup();
      const onNavigate = vi.fn();

      render(<Navbar items={ITEMS} onNavigate={onNavigate} label="Main" />);

      await user.tab();
      await user.keyboard("{Enter}");
      expect(onNavigate).toHaveBeenCalledWith("home");
    });
  });

  it("renders brand and actions around the list", () => {
    render(
      <Navbar
        items={ITEMS}
        label="Main"
        brand={<span>Acme</span>}
        actions={<button type="button">Sign in</button>}
      />
    );

    const nav = screen.getByRole("navigation");
    expect(within(nav).getByText("Acme")).toBeInTheDocument();
    expect(within(nav).getByRole("button", { name: "Sign in" })).toBeInTheDocument();
  });

  it("marks orientation and position as data attributes", () => {
    render(
      <Navbar
        items={ITEMS}
        label="Main"
        orientation="vertical"
        position="sticky"
        data-testid="root"
      />
    );

    const root = screen.getByTestId("root");
    expect(root).toHaveAttribute("data-orientation", "vertical");
    expect(root).toHaveAttribute("data-position", "sticky");
  });

  it("defaults to a horizontal, static bar at md", () => {
    render(<Navbar items={ITEMS} label="Main" data-testid="root" />);

    const root = screen.getByTestId("root");
    expect(root).toHaveAttribute("data-orientation", "horizontal");
    expect(root).toHaveAttribute("data-position", "static");
    expect(root).toHaveAttribute("data-size", "md");
  });

  it("hides an icon from assistive technology, because label is the name", () => {
    render(<Navbar items={[{ ...ITEMS[0]!, icon: "★" }]} label="Main" />);

    const link = screen.getByRole("link", { name: "Home" });
    expect(link.querySelector(".uir-navbar__icon")).toHaveAttribute("aria-hidden", "true");
  });

  it("lets a consumer prevent activation", async () => {
    const user = userEvent.setup();
    const onNavigate = vi.fn();

    render(
      <Navbar
        items={ITEMS}
        label="Main"
        onNavigate={onNavigate}
        onClick={(event) => event.preventDefault()}
      />
    );

    await user.click(screen.getByRole("link", { name: "Projects" }));
    expect(onNavigate).not.toHaveBeenCalled();
  });

  it("still calls the consumer handler when it prevents activation", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn((event: { preventDefault: () => void }) => event.preventDefault());

    render(<Navbar items={ITEMS} label="Main" onClick={onClick} />);
    await user.click(screen.getByRole("link", { name: "Projects" }));

    expect(onClick).toHaveBeenCalled();
  });

  it("mirrors in an RTL subtree", () => {
    renderWithProviders(<Navbar items={ITEMS} label="Main" current="home" />, { dir: "rtl" });

    expect(screen.getByRole("navigation", { name: "Main" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Home" })).toHaveAttribute("aria-current", "page");
  });

  it("renders under the high-contrast scheme", () => {
    renderWithProviders(<Navbar items={ITEMS} label="Main" current="home" />, {
      scheme: "high-contrast",
    });

    const host = screen.getByRole("navigation").parentElement;
    expect(host).toHaveAttribute("data-uir-scheme", "high-contrast");
    expect(screen.getByRole("link", { name: "Home" })).toHaveAttribute("data-current", "");
  });
});

describe("Navbar: collapsing", () => {
  const collapsible = (
    <>
      <Navbar
        items={[...ITEMS, { id: "off", label: "Off", href: "/off", disabled: true }]}
        collapseBelow="md"
        brand={<a href="/brand">Acme</a>}
        actions={<button type="button">Search</button>}
      />
      <a href="/after">After</a>
    </>
  );
  const toggle = (): HTMLElement => screen.getByRole("button", { name: "Navigation menu" });

  it("renders no toggle or panel unless asked, or in a vertical bar", () => {
    const { container, rerender } = render(<Navbar items={ITEMS} />);
    expect(container.querySelector(".uir-navbar__toggle, .uir-navbar__panel")).toBeNull();

    rerender(<Navbar items={ITEMS} collapseBelow="md" orientation="vertical" />);
    expect(container.querySelector(".uir-navbar__toggle, .uir-navbar__panel")).toBeNull();
    expect(screen.getByRole("navigation")).not.toHaveAttribute("data-collapse-below");
  });

  it("discloses the items and actions, keeping the brand in the bar", async () => {
    render(collapsible);
    const nav = screen.getByRole("navigation");
    expect(nav).toHaveAttribute("data-collapse-below", "md");
    expect(toggle()).toHaveAttribute("aria-expanded", "false");

    const panel = document.getElementById(toggle().getAttribute("aria-controls") ?? "");
    expect(panel).toContainElement(screen.getByRole("list"));
    expect(panel).toContainElement(screen.getByRole("button", { name: "Search" }));
    expect(panel).not.toContainElement(screen.getByRole("link", { name: "Acme" }));

    await userEvent.click(toggle());
    expect(toggle()).toHaveAttribute("aria-expanded", "true");
    expect(nav).toHaveAttribute("data-expanded", "");

    await userEvent.click(toggle());
    expect(nav).not.toHaveAttribute("data-expanded");
  });

  it("closes on Escape and gives focus back to the toggle", async () => {
    render(collapsible);
    await userEvent.click(toggle());
    await userEvent.tab();
    expect(screen.getByRole("link", { name: "Home" })).toHaveFocus();

    await userEvent.keyboard("{Escape}");
    expect(toggle()).toHaveAttribute("aria-expanded", "false");
    expect(toggle()).toHaveFocus();
  });

  it("closes after a link is used, but not a disabled one or another control", async () => {
    render(collapsible);
    await userEvent.click(toggle());
    await userEvent.click(screen.getByRole("link", { name: "Off" }));
    await userEvent.click(screen.getByRole("button", { name: "Search" }));
    expect(toggle()).toHaveAttribute("aria-expanded", "true");

    await userEvent.click(screen.getByRole("link", { name: "Projects" }));
    expect(toggle()).toHaveAttribute("aria-expanded", "false");
  });

  it("closes when focus or a press lands outside", async () => {
    render(collapsible);
    await userEvent.click(toggle());
    act(() => screen.getByRole("link", { name: "After" }).focus());
    expect(toggle()).toHaveAttribute("aria-expanded", "false");

    await userEvent.click(toggle());
    expect(toggle()).toHaveAttribute("aria-expanded", "true");
    await userEvent.click(document.body);
    expect(toggle()).toHaveAttribute("aria-expanded", "false");
  });

  it("stays open for a popup that an action renders in a portal", async () => {
    render(
      <Navbar
        items={ITEMS}
        collapseBelow="sm"
        toggleLabel="Sections"
        actions={createPortal(<button type="button">In a portal</button>, document.body)}
      />
    );
    const button = screen.getByRole("button", { name: "Sections" });
    await userEvent.click(button);
    await userEvent.click(screen.getByRole("button", { name: "In a portal" }));
    expect(button).toHaveAttribute("aria-expanded", "true");
  });
});

describe("Navbar: linkComponent", () => {
  it("renders destinations with the router's link, and actions as buttons still", async () => {
    const RouterLink = forwardRef<HTMLAnchorElement, ComponentPropsWithoutRef<"a">>(
      function RouterLink(props, ref) {
        return <a {...props} ref={ref} data-router="" />;
      }
    );
    const onNavigate = vi.fn();
    render(
      <Navbar
        items={[...ITEMS, { id: "out", label: "Sign out", onSelect: () => undefined }]}
        current="home"
        linkComponent={RouterLink}
        classNames={{ link: "mine" }}
        onNavigate={onNavigate}
      />
    );
    const home = screen.getByRole("link", { name: "Home" });
    expect(home).toHaveAttribute("data-router", "");
    expect(home).toHaveAttribute("href", "/");
    expect(home).toHaveAttribute("aria-current", "page");
    expect(home).toHaveClass("uir-navbar__link", "mine");
    expect(screen.getByRole("button", { name: "Sign out" })).not.toHaveAttribute("data-router");

    await userEvent.click(home);
    expect(onNavigate).toHaveBeenCalledWith("home");
  });
});

describe("Navbar: name", () => {
  it("uses the aria-label it is given", () => {
    render(<Navbar items={[]} aria-label="Account" />);
    expect(screen.getByRole("navigation", { name: "Account" })).toBeInTheDocument();
  });

  describe("destinations inside another", () => {
    const GROUPED: readonly NavbarItem[] = [
      { id: "home", label: "Home", href: "#home" },
      {
        id: "products",
        label: "Products",
        items: [
          { id: "lamps", label: "Lamps", href: "#lamps" },
          { id: "chairs", label: "Chairs", href: "#chairs" },
        ],
      },
    ];
    const opener = () => screen.getByRole("button", { name: "Products" });

    it("opens them at a press, and closes with Escape and a press outside", async () => {
      const user = userEvent.setup();
      render(<Navbar label="Main" items={GROUPED} />);
      expect(screen.queryByRole("link", { name: "Lamps" })).toBeNull();
      await user.click(opener());
      expect(opener()).toHaveAttribute("aria-expanded", "true");
      await user.tab();
      expect(screen.getByRole("link", { name: "Lamps" })).toHaveFocus();
      await user.keyboard("{Escape}");
      expect(opener()).toHaveFocus();
      expect(opener()).toHaveAttribute("aria-expanded", "false");
      await user.click(opener());
      await user.click(document.body);
      expect(opener()).toHaveAttribute("aria-expanded", "false");
    });

    it("marks the page, and the item that holds it", async () => {
      const user = userEvent.setup();
      render(<Navbar label="Main" items={GROUPED} current="chairs" />);
      expect(opener()).toHaveAttribute("data-current");
      expect(opener()).not.toHaveAttribute("aria-current");
      await user.click(opener());
      expect(screen.getByRole("link", { name: "Chairs" })).toHaveAttribute("aria-current", "page");
    });

    it("closes after a choice, and reports it", async () => {
      const user = userEvent.setup();
      const onNavigate = vi.fn();
      render(<Navbar label="Main" items={GROUPED} onNavigate={onNavigate} />);
      await user.click(opener());
      await user.click(screen.getByRole("link", { name: "Chairs" }));
      expect(onNavigate).toHaveBeenCalledWith("chairs");
      expect(opener()).toHaveAttribute("aria-expanded", "false");
    });

    it("stays open beside a page, and starts open on the current one", async () => {
      const user = userEvent.setup();
      render(<Navbar label="Main" items={GROUPED} current="chairs" orientation="vertical" />);
      expect(opener()).toHaveAttribute("aria-expanded", "true");
      await user.click(document.body);
      await user.click(screen.getByRole("link", { name: "Lamps" }));
      expect(opener()).toHaveAttribute("aria-expanded", "true");
      await user.click(opener());
      expect(opener()).toHaveAttribute("aria-expanded", "false");
    });
  });
});

describe("Navbar: search engines", () => {
  it("keeps the links of a closed item in the page, out of reach", async () => {
    const { container } = render(
      <Navbar
        items={[
          {
            id: "products",
            label: "Products",
            items: [
              { id: "lamps", label: "Lamps", href: "/lamps" },
              {
                id: "shop",
                label: "Shop",
                href: "https://shop.example",
                target: "_blank",
                rel: "nofollow",
              },
            ],
          },
        ]}
      />
    );
    const opener = screen.getByRole("button", { name: "Products" });
    const lamps = container.querySelector('a[href="/lamps"]');
    expect(lamps).not.toBeVisible();
    expect(opener).toHaveAttribute("aria-controls", lamps?.closest("ul")?.id);
    await userEvent.tab();
    await userEvent.tab();
    expect(lamps).not.toHaveFocus();
    await userEvent.click(opener);
    expect(lamps).toBeVisible();
    const shop = screen.getByRole("link", { name: "Shop" });
    expect(shop).toHaveAttribute("rel", "nofollow");
    expect(shop).toHaveAttribute("target", "_blank");
  });
});
