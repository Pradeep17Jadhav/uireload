import { act, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { Button } from "uireload/components/button";
import { ConfirmPopover } from "uireload/components/confirm-popover";
import { Dialog } from "uireload/components/dialog";

const button = (name: string) => screen.getByRole("button", { name });

describe("ConfirmPopover", () => {
  it("asks beside its button, confirms, closes and gives the focus back", async () => {
    const onConfirm = vi.fn();
    const onClick = vi.fn();
    render(
      <ConfirmPopover title="Remove it?" description="For good." onConfirm={onConfirm}>
        <Button onClick={onClick}>Remove</Button>
      </ConfirmPopover>
    );
    expect(button("Remove")).toHaveAttribute("aria-expanded", "false");
    await userEvent.click(button("Remove"));
    expect(onClick).toHaveBeenCalledOnce();
    expect(screen.getByRole("dialog", { name: "Remove it?" })).toHaveAccessibleDescription(
      "For good."
    );
    await waitFor(() => expect(button("Confirm")).toHaveFocus());
    await userEvent.keyboard("{Enter}");
    expect(onConfirm).toHaveBeenCalledOnce();
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(button("Remove")).toHaveFocus();
  });

  it("starts on Cancel for a danger, and keeps the focus inside", async () => {
    render(
      <ConfirmPopover title="Remove it?" tone="danger">
        <Button>Remove</Button>
      </ConfirmPopover>
    );
    await userEvent.click(button("Remove"));
    await waitFor(() => expect(button("Cancel")).toHaveFocus());
    await userEvent.tab();
    expect(button("Confirm")).toHaveFocus();
    await userEvent.tab();
    expect(button("Cancel")).toHaveFocus();
  });

  it("says how it was cancelled", async () => {
    const onCancel = vi.fn();
    render(
      <ConfirmPopover title="Remove it?" onCancel={onCancel}>
        <Button>Remove</Button>
      </ConfirmPopover>
    );
    await userEvent.click(button("Remove"));
    await userEvent.click(button("Cancel"));
    await userEvent.click(button("Remove"));
    await userEvent.keyboard("{Escape}");
    await userEvent.click(button("Remove"));
    await userEvent.click(document.body);
    expect(onCancel.mock.calls.map(([reason]) => reason as string)).toEqual([
      "cancel",
      "escape",
      "outside-press",
    ]);
  });

  it("waits for a promise, and says when it failed", async () => {
    let fail: (error: Error) => void = () => undefined;
    render(
      <ConfirmPopover
        title="Remove it?"
        errorText={(error) => (error as Error).message}
        onConfirm={() => new Promise((_, reject) => (fail = reject))}
      >
        <Button>Remove</Button>
      </ConfirmPopover>
    );
    await userEvent.click(button("Remove"));
    await userEvent.click(button("Confirm"));
    expect(button("Cancel")).toBeDisabled();
    expect(screen.getByRole("dialog")).toHaveFocus();
    await userEvent.keyboard("{Escape}");
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    await act(async () => {
      fail(new Error("Offline"));
      await Promise.resolve();
    });
    expect(screen.getByRole("alert")).toHaveTextContent("Offline");
    expect(button("Cancel")).toBeEnabled();
    expect(button("Confirm")).toHaveFocus();
  });

  it("does the step at once when there is nothing to ask", async () => {
    const onConfirm = vi.fn();
    render(
      <ConfirmPopover title="Remove it?" skip onConfirm={onConfirm}>
        <Button>Remove</Button>
      </ConfirmPopover>
    );
    await userEvent.click(button("Remove"));
    expect(onConfirm).toHaveBeenCalledOnce();
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("closes alone in a dialog", async () => {
    render(
      <Dialog defaultOpen title="Team">
        <ConfirmPopover title="Remove it?">
          <Button>Remove</Button>
        </ConfirmPopover>
      </Dialog>
    );
    await userEvent.click(button("Remove"));
    await userEvent.keyboard("{Escape}");
    expect(screen.queryByRole("dialog", { name: "Remove it?" })).toBeNull();
    expect(screen.getByRole("dialog", { name: "Team" })).toBeInTheDocument();
  });
});

describe("ConfirmPopover: more", () => {
  it("opens with the error when a step without a question fails", async () => {
    render(
      <ConfirmPopover
        skip
        title="Remove it?"
        errorText="It is still there"
        onConfirm={() => Promise.reject(new Error("offline"))}
      >
        <button type="button">Remove</button>
      </ConfirmPopover>
    );
    await userEvent.click(screen.getByText("Remove"));
    expect(await screen.findByRole("alert")).toHaveTextContent("It is still there");
    await userEvent.keyboard("{Escape}");
    expect(screen.queryByRole("alert")).toBeNull();
  });

  it("puts the focus on the button of initialFocus", async () => {
    render(
      <ConfirmPopover title="Remove it?" initialFocus="cancel">
        <button type="button">Remove</button>
      </ConfirmPopover>
    );
    await userEvent.click(screen.getByText("Remove"));
    expect(screen.getByRole("button", { name: "Cancel" })).toHaveFocus();
  });
});
