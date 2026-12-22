import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";

import { AppShell } from "uireload/components/app-shell";

const nav = {
  current: "home",
  items: [
    { id: "home", label: "Home", onSelect: () => undefined },
    { id: "orders", label: "Orders", onSelect: () => undefined },
  ],
};
afterEach(() => vi.unstubAllGlobals());

describe("AppShell", () => {
  it("has a landmark for each area, and leaves out the empty ones", () => {
    const { rerender } = render(
      <AppShell header="Acme" nav={nav} aside="Help" footer="Saved">
        Page
      </AppShell>
    );
    expect(screen.getByRole("banner")).toHaveTextContent("Acme");
    expect(screen.getByRole("navigation")).toBeInTheDocument();
    expect(screen.getByRole("main")).toHaveTextContent("Page");
    expect(screen.getByRole("complementary")).toHaveTextContent("Help");
    expect(screen.getByRole("contentinfo")).toHaveTextContent("Saved");
    rerender(<AppShell>Page</AppShell>);
    expect(screen.queryByRole("banner")).toBeNull();
    expect(screen.queryByRole("navigation")).toBeNull();
  });

  it("skips to the page", async () => {
    render(<AppShell nav={nav}>Page</AppShell>);
    await userEvent.tab();
    const skip = screen.getByRole("link", { name: "Skip to content" });
    expect(skip).toHaveFocus();
    await userEvent.click(skip);
    expect(screen.getByRole("main")).toHaveFocus();
  });

  it("opens the sidebar in a drawer, and closes it after choosing a page", async () => {
    const onNavigate = vi.fn();
    const onDrawerOpenChange = vi.fn();
    render(
      <AppShell nav={{ ...nav, onNavigate }} onDrawerOpenChange={onDrawerOpenChange}>
        Page
      </AppShell>
    );
    await userEvent.click(screen.getByRole("button", { name: "Open navigation" }));
    const drawer = await screen.findByRole("dialog", { name: "Navigation" });
    await userEvent.click(within(drawer).getByRole("button", { name: "Orders" }));
    expect(onNavigate).toHaveBeenCalledExactlyOnceWith("orders");
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    expect(onDrawerOpenChange.mock.calls).toEqual([[true], [false]]);
  });

  it("closes the drawer when the screen is wide enough for the sidebar", async () => {
    vi.stubGlobal("matchMedia", (query: string) => ({
      matches: true,
      media: query,
      addEventListener: () => undefined,
      removeEventListener: () => undefined,
    }));
    const onDrawerOpenChange = vi.fn();
    render(
      <AppShell nav={nav} drawerOpen onDrawerOpenChange={onDrawerOpenChange}>
        Page
      </AppShell>
    );
    await waitFor(() => expect(onDrawerOpenChange).toHaveBeenCalledWith(false));
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("takes a sidebar of your own, and the height of the frame", async () => {
    const { container } = render(
      <AppShell
        height={400}
        sidebar={({ inDrawer, close }) => (
          <button onClick={close}>{inDrawer ? "Close me" : "In place"}</button>
        )}
      >
        Page
      </AppShell>
    );
    const root = container.firstElementChild as HTMLElement;
    expect(root.style.getPropertyValue("--uir-app-shell-height")).toBe("400px");
    expect(screen.getByRole("button", { name: "In place" })).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Open navigation" }));
    await userEvent.click(await screen.findByRole("button", { name: "Close me" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  });
});
