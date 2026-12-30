import { act, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { ConfirmDialog } from "uireload/components/confirm-dialog";

const button = (name: string) => screen.getByRole("button", { name });

describe("ConfirmDialog", () => {
  it("asks, confirms and closes", async () => {
    const onConfirm = vi.fn();
    const onOpenChange = vi.fn();
    render(
      <ConfirmDialog
        defaultOpen
        title="Publish?"
        description="Everyone gets an email."
        onConfirm={onConfirm}
        onOpenChange={onOpenChange}
      />
    );
    const dialog = screen.getByRole("alertdialog", { name: "Publish?" });
    expect(dialog).toHaveAccessibleDescription("Everyone gets an email.");
    await userEvent.click(button("Confirm"));
    expect(onConfirm).toHaveBeenCalledOnce();
    expect(onOpenChange).toHaveBeenCalledWith(false);
    await waitFor(() => expect(screen.queryByRole("alertdialog")).toBeNull());
  });

  it("says how it was cancelled", async () => {
    const onCancel = vi.fn();
    render(<ConfirmDialog open title="Delete?" onCancel={onCancel} />);
    await userEvent.click(button("Cancel"));
    await userEvent.keyboard("{Escape}");
    expect(onCancel.mock.calls.map(([reason]) => reason as string)).toEqual(["cancel", "escape"]);
  });

  it("starts on Cancel for a danger, and on the confirm button otherwise", async () => {
    const { unmount } = render(<ConfirmDialog open title="Delete?" tone="danger" />);
    await waitFor(() => expect(button("Cancel")).toHaveFocus());
    unmount();
    render(<ConfirmDialog open title="Publish?" />);
    await waitFor(() => expect(button("Confirm")).toHaveFocus());
  });

  it("stays open and busy until a promise settles", async () => {
    let finish: () => void = () => undefined;
    const onOpenChange = vi.fn();
    render(
      <ConfirmDialog
        defaultOpen
        title="Publish?"
        onOpenChange={onOpenChange}
        onConfirm={() => new Promise<void>((resolve) => (finish = resolve))}
      />
    );
    await userEvent.click(button("Confirm"));
    expect(button("Cancel")).toBeDisabled();
    await userEvent.keyboard("{Escape}");
    expect(onOpenChange).not.toHaveBeenCalled();
    await act(async () => {
      finish();
      await Promise.resolve();
    });
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it("shows why it failed and can be tried again", async () => {
    render(
      <ConfirmDialog
        defaultOpen
        title="Publish?"
        errorText="Could not publish"
        onConfirm={() => Promise.reject(new Error("offline"))}
      />
    );
    await userEvent.click(button("Confirm"));
    expect(await screen.findByText("Could not publish")).toBeInTheDocument();
    expect(button("Confirm")).toBeEnabled();
  });

  it("waits for the text it asks for", async () => {
    const onConfirm = vi.fn();
    render(
      <ConfirmDialog defaultOpen title="Delete?" requireText="finance" onConfirm={onConfirm} />
    );
    expect(button("Confirm")).toBeDisabled();
    await userEvent.type(
      screen.getByRole("textbox", { name: "Type finance to confirm" }),
      "finance"
    );
    await userEvent.keyboard("{Enter}");
    expect(onConfirm).toHaveBeenCalledOnce();
  });
});

describe("ConfirmDialog: answers that take a while", () => {
  it("waits for anything with a then", async () => {
    let done = (): void => undefined;
    const thenable = { then: (resolve: () => void) => void (done = resolve) };
    render(
      <ConfirmDialog
        defaultOpen
        title="Delete?"
        confirmLabel="Delete"
        onConfirm={() => thenable as unknown as Promise<void>}
      />
    );
    await userEvent.click(await screen.findByRole("button", { name: "Delete" }));
    expect(screen.getByRole("alertdialog")).toBeInTheDocument();
    act(() => done());
    await waitFor(() => expect(screen.queryByRole("alertdialog")).toBeNull());
  });

  it("does not let an answer from an earlier opening close a later one", async () => {
    let done = (): void => undefined;
    const onOpenChange = vi.fn();
    const props = {
      title: "Delete?",
      confirmLabel: "Delete",
      onOpenChange,
      onConfirm: () => new Promise<void>((resolve) => void (done = resolve)),
    };
    const { rerender } = render(<ConfirmDialog {...props} open />);
    await userEvent.click(await screen.findByRole("button", { name: "Delete" }));
    rerender(<ConfirmDialog {...props} open={false} />);
    rerender(<ConfirmDialog {...props} open />);
    await act(async () => {
      done();
      await Promise.resolve();
    });
    expect(onOpenChange).not.toHaveBeenCalled();
  });
});

describe("ConfirmDialog: the text to type", () => {
  it("can be typed when the wanted text has spaces around it", async () => {
    const user = userEvent.setup();
    render(
      <ConfirmDialog
        defaultOpen
        title="Delete?"
        requireText=" my-project "
        confirmLabel="Delete"
        onConfirm={() => undefined}
      />
    );
    await user.type(screen.getByRole("textbox"), "my-project");
    expect(screen.getByRole("button", { name: "Delete" })).toBeEnabled();
  });
});
