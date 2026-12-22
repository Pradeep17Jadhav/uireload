import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { UserMenu } from "uireload/components/user-menu";

const user = { name: "Asha Rao", detail: "asha@example.com" };

describe("UserMenu", () => {
  it("opens on the user's details, with focus on the first row", async () => {
    render(
      <UserMenu user={user} items={[{ id: "profile", label: "Profile", href: "#profile" }]} />
    );
    const button = screen.getByRole("button", { name: "Account: Asha Rao" });
    expect(button).toHaveAttribute("aria-expanded", "false");
    expect(button).toHaveTextContent(/^AR$/);
    await userEvent.click(button);
    expect(button).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("dialog", { name: "Account" })).toHaveTextContent("asha@example.com");
    expect(screen.getByRole("link", { name: "Profile" })).toHaveFocus();
    expect(screen.queryByText("Sign out")).toBeNull();
  });

  it("reports a row, closes, and gives focus back", async () => {
    const onAction = vi.fn();
    const onSelect = vi.fn();
    const onOpenChange = vi.fn();
    render(
      <UserMenu
        user={user}
        items={[
          { id: "billing", label: "Billing", onSelect },
          { id: "team", label: "Team", disabled: true, href: "#team" },
        ]}
        onAction={onAction}
        onOpenChange={onOpenChange}
      />
    );
    const button = screen.getByRole("button");
    await userEvent.click(button);
    expect(screen.getByRole("button", { name: "Team" })).toBeDisabled();
    await userEvent.click(screen.getByRole("button", { name: "Billing" }));
    expect(onSelect).toHaveBeenCalledOnce();
    expect(onAction).toHaveBeenCalledExactlyOnceWith("billing");
    expect(onOpenChange.mock.calls).toEqual([[true], [false]]);
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(button).toHaveFocus();
  });

  it("signs out, and closes on Escape", async () => {
    const onSignOut = vi.fn();
    render(
      <UserMenu user={user} onSignOut={onSignOut} footer="Version 4" showName>
        <span>Theme</span>
      </UserMenu>
    );
    const button = screen.getByRole("button");
    expect(button).toHaveTextContent("Asha Rao");
    await userEvent.click(button);
    expect(screen.getByText("Theme")).toBeInTheDocument();
    expect(screen.getByText("Version 4")).toBeInTheDocument();
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    expect(button).toHaveFocus();
    await userEvent.click(button);
    await userEvent.click(screen.getByRole("button", { name: "Sign out" }));
    expect(onSignOut).toHaveBeenCalledOnce();
  });
});
