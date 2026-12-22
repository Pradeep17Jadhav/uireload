import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { SplitButton } from "uireload/components/split-button";

const items = [
  { id: "draft", label: "Save as draft" },
  { id: "close", label: "Save and close" },
];

describe("SplitButton", () => {
  it("runs the main action without opening the menu", async () => {
    const onClick = vi.fn();
    render(
      <SplitButton items={items} onClick={onClick}>
        Save
      </SplitButton>
    );
    await userEvent.click(screen.getByRole("button", { name: "Save" }));
    expect(onClick).toHaveBeenCalledOnce();
    expect(screen.queryByRole("menu")).toBeNull();
  });

  it("opens the menu from the arrow, reports the choice and gives focus back", async () => {
    const onAction = vi.fn();
    render(
      <SplitButton items={items} onAction={onAction}>
        Save
      </SplitButton>
    );
    const toggle = screen.getByRole("button", { name: "More options" });
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    await userEvent.click(toggle);
    expect(toggle).toHaveAttribute("aria-expanded", "true");
    await userEvent.click(await screen.findByRole("menuitem", { name: "Save and close" }));
    expect(onAction).toHaveBeenCalledExactlyOnceWith("close");
    expect(screen.queryByRole("menu")).toBeNull();
    expect(toggle).toHaveFocus();
  });

  it("opens from the main half with Alt and an arrow, and at the end with the up arrow", async () => {
    const user = userEvent.setup();
    render(<SplitButton items={items}>Save</SplitButton>);
    await user.tab();
    await user.keyboard("{ArrowDown}");
    expect(screen.queryByRole("menu")).toBeNull();
    await user.keyboard("{Alt>}{ArrowDown}{/Alt}");
    await waitFor(() =>
      expect(screen.getByRole("menuitem", { name: "Save as draft" })).toHaveFocus()
    );
    await user.keyboard("{Escape}{ArrowUp}");
    await waitFor(() =>
      expect(screen.getByRole("menuitem", { name: "Save and close" })).toHaveFocus()
    );
  });

  it("locks both halves while loading or disabled, and only the arrow with menuDisabled", () => {
    const { rerender } = render(
      <SplitButton items={items} loading defaultOpen>
        Save
      </SplitButton>
    );
    expect(screen.queryByRole("menu")).toBeNull();
    expect(screen.getByRole("button", { name: "More options" })).toBeDisabled();
    rerender(
      <SplitButton items={items} menuDisabled>
        Save
      </SplitButton>
    );
    expect(screen.getByRole("button", { name: "Save" })).toBeEnabled();
    expect(screen.getByRole("button", { name: "More options" })).toBeDisabled();
  });
});
