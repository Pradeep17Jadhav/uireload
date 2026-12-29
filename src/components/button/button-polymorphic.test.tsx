import { forwardRef } from "react";
import type { AnchorHTMLAttributes } from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Button } from "uireload/components/button";
import { IconButton } from "uireload/components/icon-button";
import { Link } from "uireload/components/link";
import { UIReloadConfigProvider } from "uireload";

/** Stand-in for a router's link component. */
const RouterLink = forwardRef<
  HTMLAnchorElement,
  AnchorHTMLAttributes<HTMLAnchorElement> & { prefetch?: boolean }
>(function RouterLink({ prefetch, ...props }, ref) {
  return <a {...props} ref={ref} data-router="" data-prefetch={prefetch ? "" : undefined} />;
});

describe("Button: polymorphism", () => {
  it("renders an anchor when given href", () => {
    render(<Button href="/docs">Docs</Button>);
    const link = screen.getByRole("link", { name: "Docs" });
    expect(link.tagName).toBe("A");
    expect(link).toHaveAttribute("href", "/docs");
    expect(link).not.toHaveAttribute("type");
  });

  it("renders a custom component through `as`, forwarding its own props", () => {
    render(
      <Button as={RouterLink} href="/settings" prefetch variant="soft" tone="primary">
        Settings
      </Button>
    );
    const link = screen.getByRole("link", { name: "Settings" });
    expect(link).toHaveAttribute("data-router");
    expect(link).toHaveAttribute("data-prefetch");
    expect(link).toHaveClass("uir-button");
    expect(link).toHaveAttribute("data-variant", "soft");
  });

  it("disables a link-rooted button without the disabled attribute", async () => {
    const onClick = vi.fn();
    render(
      <Button href="/x" disabled onClick={onClick}>
        Go
      </Button>
    );
    const link = screen.getByRole("link", { name: "Go" });
    expect(link).toHaveAttribute("aria-disabled", "true");
    expect(link).toHaveAttribute("tabindex", "-1");
    expect(link).toHaveAttribute("data-disabled");
    await userEvent.click(link);
    // The handler used to run here, unlike on a disabled native button, which never gets a click.
    expect(onClick).not.toHaveBeenCalled();
    expect(fireEvent.click(link)).toBe(false);
  });

  it("gives a non-interactive root button semantics and keyboard activation", async () => {
    const onClick = vi.fn();
    render(
      <Button as="div" onClick={onClick}>
        Act
      </Button>
    );
    const button = screen.getByRole("button", { name: "Act" });
    expect(button.tagName).toBe("DIV");
    expect(button).toHaveAttribute("tabindex", "0");
    button.focus();
    await userEvent.keyboard("{Enter}");
    await userEvent.keyboard(" ");
    expect(onClick).toHaveBeenCalledTimes(2);
  });

  it("keeps a native button's type default", () => {
    render(<Button>Save</Button>);
    expect(screen.getByRole("button", { name: "Save" })).toHaveAttribute("type", "button");
  });

  it("merges classNames and slotProps onto parts", () => {
    render(
      <Button
        startIcon={<span>+</span>}
        classNames={{ root: "r", label: "l", "start-icon": "s" }}
        slotProps={{ label: { "data-testid": "label" } }}
      >
        Add
      </Button>
    );
    const root = screen.getByRole("button", { name: "+ Add" });
    expect(root).toHaveClass("uir-button", "r");
    expect(screen.getByTestId("label")).toHaveClass("uir-button__label", "l");
    expect(root.querySelector(".uir-button__icon--start")).toHaveClass("s");
  });
});

describe("IconButton and Link: polymorphism", () => {
  it("renders IconButton as a link", () => {
    render(
      <IconButton href="/home" aria-label="Home">
        <svg />
      </IconButton>
    );
    expect(screen.getByRole("link", { name: "Home" })).toHaveClass("uir-icon-button");
  });

  it("renders Link through a router component", () => {
    render(
      <Link as={RouterLink} href="/a">
        A
      </Link>
    );
    const link = screen.getByRole("link", { name: "A" });
    expect(link).toHaveAttribute("data-router");
    expect(link).toHaveClass("uir-link");
  });
});

describe("UIReloadConfigProvider", () => {
  it("supplies default props that an explicit prop overrides", () => {
    render(
      <UIReloadConfigProvider defaults={{ Button: { variant: "solid", tone: "primary" } }}>
        <Button>One</Button>
        <Button variant="ghost">Two</Button>
      </UIReloadConfigProvider>
    );
    expect(screen.getByRole("button", { name: "One" })).toHaveAttribute("data-variant", "solid");
    expect(screen.getByRole("button", { name: "One" })).toHaveAttribute("data-tone", "primary");
    expect(screen.getByRole("button", { name: "Two" })).toHaveAttribute("data-variant", "ghost");
  });

  it("treats an undefined prop as not passed", () => {
    render(
      <UIReloadConfigProvider defaults={{ Button: { size: "sm" } }}>
        <Button size={undefined}>One</Button>
      </UIReloadConfigProvider>
    );
    expect(screen.getByRole("button", { name: "One" })).toHaveAttribute("data-size", "sm");
  });

  it("merges nested providers per component", () => {
    render(
      <UIReloadConfigProvider defaults={{ Button: { size: "sm", tone: "danger" } }}>
        <UIReloadConfigProvider defaults={{ Button: { size: "lg" } }}>
          <Button>One</Button>
        </UIReloadConfigProvider>
      </UIReloadConfigProvider>
    );
    const button = screen.getByRole("button", { name: "One" });
    expect(button).toHaveAttribute("data-size", "lg");
    expect(button).toHaveAttribute("data-tone", "danger");
  });

  it("changes nothing without a provider", () => {
    render(<Button>Plain</Button>);
    expect(screen.getByRole("button", { name: "Plain" })).toHaveAttribute(
      "data-variant",
      "outline"
    );
  });
});
