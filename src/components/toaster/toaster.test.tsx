import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { toast, Toaster } from "uireload/components/toaster";

beforeEach(() => vi.useFakeTimers());
afterEach(() => {
  act(() => {
    toast.dismiss();
    vi.runAllTimers();
  });
  vi.useRealTimers();
});

const pass = (ms: number) => act(() => void vi.advanceTimersByTime(ms));
const items = () => within(screen.getByRole("region")).queryAllByRole("listitem");

describe("Toaster", () => {
  it("shows a message from anywhere and closes it in time", () => {
    const onClose = vi.fn();
    render(<Toaster />);
    act(() => void toast("Saved", { onClose }));
    expect(screen.getByText("Saved")).toBeInTheDocument();
    pass(6900);
    expect(screen.getByText("Saved")).toBeInTheDocument();
    pass(1000);
    expect(screen.queryByText("Saved")).toBeNull();
    expect(onClose).toHaveBeenCalledExactlyOnceWith("timeout");
  });

  it("shows a message that was sent before the Toaster was there", () => {
    act(() => void toast("Early"));
    render(<Toaster />);
    expect(screen.getByText("Early")).toBeInTheDocument();
  });

  it("queues what does not fit", () => {
    render(<Toaster max={2} />);
    act(() => {
      toast("One", { duration: null });
      toast("Two", { duration: null });
      toast("Three", { duration: null });
    });
    expect(items()).toHaveLength(2);
    expect(screen.queryByText("Three")).toBeNull();
    fireEvent.click(screen.getAllByRole("button", { name: "Close" })[0] as HTMLElement);
    pass(500);
    expect(screen.getByText("Three")).toBeInTheDocument();
  });

  it("updates in place when the id is used again", () => {
    render(<Toaster />);
    act(() => {
      toast("Saving", { id: "save" });
      toast.success("Saved", { id: "save" });
    });
    expect(items()).toHaveLength(1);
    expect(screen.queryByText("Saving")).toBeNull();
  });

  it("waits under the pointer", () => {
    render(<Toaster />);
    act(() => void toast("Saved"));
    fireEvent.pointerEnter(screen.getByText("Saved").closest("ol, ul") as HTMLElement);
    pass(20000);
    expect(screen.getByText("Saved")).toBeInTheDocument();
  });

  it("runs the action and closes", () => {
    const onClick = vi.fn();
    const onClose = vi.fn();
    render(<Toaster />);
    act(() => void toast("Archived", { action: { label: "Undo", onClick }, onClose }));
    fireEvent.click(screen.getByRole("button", { name: "Undo" }));
    pass(500);
    expect(onClick).toHaveBeenCalledOnce();
    expect(onClose).toHaveBeenCalledWith("action");
    expect(screen.queryByText("Archived")).toBeNull();
  });

  it("interrupts only for an error", () => {
    render(<Toaster />);
    act(() => {
      toast.success("Saved");
      toast.error("Failed");
    });
    expect(screen.getByRole("alert")).toHaveTextContent("Failed");
  });

  it("follows a promise to its end", async () => {
    render(<Toaster />);
    await act(async () => {
      await toast.promise(Promise.resolve(3), {
        loading: "Exporting",
        success: (count) => `Exported ${count} rows`,
        error: "Failed",
      });
    });
    expect(screen.getByText("Exported 3 rows")).toBeInTheDocument();
    await act(async () => {
      await toast
        .promise(Promise.reject(new Error("offline")), {
          loading: "Sending",
          success: "Sent",
          error: (error) => (error as Error).message,
        })
        .catch(() => undefined);
    });
    expect(screen.getByText("offline")).toBeInTheDocument();
  });

  it("keeps a toast meant for another toaster out", () => {
    render(<Toaster toasterId="panel" label="Panel" />);
    act(() => {
      toast("Elsewhere");
      toast("Here", { toasterId: "panel" });
    });
    expect(screen.getByText("Here")).toBeInTheDocument();
    expect(screen.queryByText("Elsewhere")).toBeNull();
  });

  it("moves the focus to the newest toast on F8", () => {
    render(<Toaster />);
    act(() => void toast("Saved", { duration: null }));
    fireEvent.keyDown(document, { key: "F8" });
    expect(screen.getByRole("region")).toContainElement(document.activeElement as HTMLElement);
    fireEvent.keyDown(document.activeElement as HTMLElement, { key: "Escape" });
    pass(500);
    expect(screen.queryByText("Saved")).toBeNull();
  });
});
