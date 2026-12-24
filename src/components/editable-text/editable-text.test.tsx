import { act, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { EditableText } from "uireload/components/editable-text";

const editor = () => screen.getByRole<HTMLInputElement>("textbox", { name: "Name" });
const start = async () => userEvent.click(screen.getByRole("button"));

describe("EditableText", () => {
  it("turns into a field, saves with Enter and gives the focus back", async () => {
    const onValueChange = vi.fn();
    render(<EditableText label="Name" defaultValue="Draft" onValueChange={onValueChange} />);
    await start();
    expect(editor()).toHaveFocus();
    expect(editor()).toHaveValue("Draft");
    await userEvent.clear(editor());
    await userEvent.type(editor(), "Plan{Enter}");
    expect(onValueChange.mock.calls).toEqual([["Plan"]]);
    expect(screen.queryByRole("textbox")).toBeNull();
    expect(screen.getByText("Plan")).toBeInTheDocument();
    expect(screen.getByRole("button")).toHaveFocus();
  });

  it("puts the old text back with Escape, and reports nothing when nothing changed", async () => {
    const onValueChange = vi.fn();
    const onCancel = vi.fn();
    render(
      <EditableText
        label="Name"
        defaultValue="Draft"
        onValueChange={onValueChange}
        onCancel={onCancel}
      />
    );
    await start();
    await userEvent.type(editor(), "x{Escape}");
    expect(screen.getByText("Draft")).toBeInTheDocument();
    expect(onCancel).toHaveBeenCalledOnce();
    await start();
    await userEvent.keyboard("{Enter}");
    expect(onValueChange).not.toHaveBeenCalled();
  });

  it("saves when it is left, or not, as asked", async () => {
    const onValueChange = vi.fn();
    const { rerender } = render(
      <EditableText label="Name" defaultValue="A" onLeave="save" onValueChange={onValueChange} />
    );
    await start();
    await userEvent.type(editor(), "B");
    await userEvent.click(document.body);
    expect(onValueChange).toHaveBeenLastCalledWith("AB");
    rerender(
      <EditableText label="Name" defaultValue="A" onLeave="cancel" onValueChange={onValueChange} />
    );
    await start();
    await userEvent.type(editor(), "C");
    await userEvent.click(document.body);
    expect(onValueChange).toHaveBeenCalledOnce();
  });

  it("does not save what is not allowed, and says why", async () => {
    const onValueChange = vi.fn();
    render(
      <EditableText
        label="Name"
        defaultValue="A"
        validate={(text) => (text.length < 3 ? "At least 3 letters" : undefined)}
        onValueChange={onValueChange}
      />
    );
    await start();
    await userEvent.type(editor(), "B{Enter}");
    expect(onValueChange).not.toHaveBeenCalled();
    expect(editor()).toBeInvalid();
    expect(screen.getByText("At least 3 letters")).toBeInTheDocument();
  });

  it("waits for a promise, and keeps the text when saving failed", async () => {
    let fail: (error: Error) => void = () => undefined;
    render(
      <EditableText
        label="Name"
        defaultValue="A"
        errorText="Could not save"
        onValueChange={() => new Promise((_, reject) => (fail = reject))}
      />
    );
    await start();
    await userEvent.type(editor(), "B{Enter}");
    expect(editor()).toHaveValue("AB");
    await act(async () => {
      fail(new Error("offline"));
      await Promise.resolve();
    });
    await waitFor(() => expect(screen.getByText("Could not save")).toBeInTheDocument());
    expect(editor()).toHaveValue("AB");
  });

  it("breaks lines with Enter in a longer text, and saves with Ctrl and Enter", async () => {
    const onValueChange = vi.fn();
    render(<EditableText label="Name" multiline defaultValue="" onValueChange={onValueChange} />);
    await start();
    await userEvent.type(editor(), "one{Enter}two");
    await userEvent.keyboard("{Control>}{Enter}{/Control}");
    expect(onValueChange).toHaveBeenCalledWith("one\ntwo");
  });

  it("cannot be edited when it is disabled", () => {
    render(<EditableText label="Name" defaultValue="A" disabled />);
    expect(screen.queryByRole("button")?.matches(":disabled, [aria-disabled=true]") ?? true).toBe(
      true
    );
  });
});

describe("EditableText: while it saves", () => {
  function setup() {
    let settle: { done: () => void; fail: () => void } | undefined;
    render(
      <>
        <EditableText
          label="Name"
          defaultValue="a"
          onValueChange={() =>
            new Promise<void>((done, fail) => {
              settle = { done, fail: () => fail(new Error("offline")) };
            })
          }
        />
        <input aria-label="Other" />
      </>
    );
    return {
      done: () => act(() => Promise.resolve(settle?.done())),
      fail: () => act(() => Promise.resolve(settle?.fail())),
    };
  }
  const edit = async (keys: string) => {
    await userEvent.click(screen.getByRole("button", { name: "Edit: Name" }));
    await userEvent.type(screen.getByRole("textbox", { name: "Name" }), keys);
  };

  it("does not let go with Escape, because the text is on its way", async () => {
    const { done } = setup();
    await edit("b{Enter}{Escape}");
    expect(screen.getByRole("textbox", { name: "Name" })).toBeInTheDocument();
    await done();
    expect(screen.getByText("ab")).toBeInTheDocument();
  });

  it("leaves the focus where people went meanwhile", async () => {
    const { done } = setup();
    await edit("b{Enter}");
    await userEvent.click(screen.getByLabelText("Other"));
    await done();
    expect(screen.getByLabelText("Other")).toHaveFocus();
  });

  it("does not take the focus back when saving failed either", async () => {
    const { fail } = setup();
    await edit("b{Enter}");
    await userEvent.click(screen.getByLabelText("Other"));
    await fail();
    expect(screen.getByRole("alert")).toBeInTheDocument();
    expect(screen.getByLabelText("Other")).toHaveFocus();
  });
});

describe("EditableText: ways to start", () => {
  it("selects the text, or puts the caret at its end", async () => {
    const { unmount } = render(<EditableText label="Name" defaultValue="Plan" />);
    await userEvent.click(screen.getByText("Plan"));
    const input = () => screen.getByRole<HTMLInputElement>("textbox");
    expect([input().selectionStart, input().selectionEnd]).toEqual([0, 4]);
    unmount();
    render(<EditableText label="Name" defaultValue="Plan" selectOnEdit={false} />);
    await userEvent.click(screen.getByText("Plan"));
    expect([input().selectionStart, input().selectionEnd]).toEqual([4, 4]);
  });

  it("waits for a double press, or for the pencil", async () => {
    const { rerender } = render(
      <EditableText label="Name" defaultValue="Plan" trigger="double-press" />
    );
    await userEvent.click(screen.getByText("Plan"));
    expect(screen.queryByRole("textbox")).toBeNull();
    await userEvent.dblClick(screen.getByText("Plan"));
    expect(screen.getByRole("textbox")).toBeInTheDocument();
    await userEvent.keyboard("{Escape}");
    rerender(<EditableText label="Name" defaultValue="Plan" trigger="icon" />);
    await userEvent.dblClick(screen.getByText("Plan"));
    expect(screen.queryByRole("textbox")).toBeNull();
    await userEvent.click(screen.getByRole("button", { name: "Edit: Name" }));
    expect(screen.getByRole("textbox")).toBeInTheDocument();
  });
});
