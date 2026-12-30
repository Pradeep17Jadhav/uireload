import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { BottomNav } from "uireload/components/bottom-nav";

const items = [
  {
    id: "home",
    label: "Home",
    icon: <svg data-testid="line" />,
    currentIcon: <svg data-testid="solid" />,
  },
  { id: "inbox", label: "Inbox", icon: <svg />, href: "#inbox", badge: 3, badgeLabel: "3 unread" },
  { id: "you", label: "You", icon: <svg />, badge: true, disabled: true },
];

describe("BottomNav", () => {
  it("marks where people are, and moves", async () => {
    const onNavigate = vi.fn();
    render(<BottomNav items={items} defaultCurrent="home" onNavigate={onNavigate} />);
    expect(screen.getByRole("navigation", { name: "Main" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Home" })).toHaveAttribute("aria-current", "page");
    expect(screen.getByTestId("solid")).toBeInTheDocument();
    const inbox = screen.getByRole("link", { name: "Inbox 3 unread" });
    await userEvent.click(inbox);
    expect(inbox).toHaveAttribute("aria-current", "page");
    expect(screen.getByTestId("line")).toBeInTheDocument();
    await userEvent.click(inbox);
    expect(onNavigate.mock.calls).toEqual([["inbox"], ["inbox"]]);
  });

  it("waits for a controlled place, and leaves a disabled one alone", async () => {
    const onNavigate = vi.fn();
    render(<BottomNav items={items} current="home" onNavigate={onNavigate} label="Places" />);
    expect(screen.getByRole("navigation", { name: "Places" })).toBeInTheDocument();
    await userEvent.click(screen.getByRole("link"));
    expect(screen.getByRole("button", { name: "Home" })).toHaveAttribute("aria-current", "page");
    await userEvent.click(screen.getByRole("button", { name: "You" }));
    expect(onNavigate).toHaveBeenCalledExactlyOnceWith("inbox");
  });

  it("still names what has no visible label", () => {
    render(<BottomNav items={items} current="home" labels="current" />);
    expect(screen.getByText("Home")).not.toHaveClass("uir-visually-hidden");
    expect(screen.getByText("Inbox")).toHaveClass("uir-visually-hidden");
  });

  it("uses the link of a router", () => {
    const Router = (props: { href?: string }) => <a data-router="" {...props} />;
    render(<BottomNav items={items} linkComponent={Router} />);
    expect(screen.getByRole("link")).toHaveAttribute("data-router");
  });
});

describe("BottomNav: an action", () => {
  it("does what it is for, and is never the current one", async () => {
    const onSelect = vi.fn();
    const onNavigate = vi.fn();
    render(
      <BottomNav
        items={[...items, { id: "more", label: "More", icon: null, expanded: false, onSelect }]}
        current="more"
        onNavigate={onNavigate}
      />
    );
    const more = screen.getByRole("button", { name: "More" });
    expect(more).not.toHaveAttribute("aria-current");
    expect(more).toHaveAttribute("aria-expanded", "false");
    await userEvent.click(more);
    expect(onSelect).toHaveBeenCalledOnce();
    expect(onNavigate).not.toHaveBeenCalled();
  });
});

describe("BottomNav: variant", () => {
  it("is soft unless it is asked for another look", () => {
    const items = [{ id: "home", label: "Home", icon: <svg /> }];
    const { rerender } = render(<BottomNav items={items} />);
    expect(screen.getByRole("navigation")).toHaveAttribute("data-variant", "soft");
    rerender(<BottomNav items={items} variant="line" />);
    expect(screen.getByRole("navigation")).toHaveAttribute("data-variant", "line");
  });
});
