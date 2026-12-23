import { act, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { announce, Dialog, Toaster, toast } from "uireload";

const regions = (root: ParentNode = document): string[] =>
  [...root.querySelectorAll("[data-uir-announcer]")].map((node) => node.textContent ?? "");

describe("announce", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => {
    void act(() => vi.runOnlyPendingTimers());
    vi.useRealTimers();
    document.querySelectorAll("[data-uir-announcer]").forEach((node) => node.remove());
  });

  it("puts the text in a region that was there before it, and takes it away later", () => {
    announce("Saved");
    expect(regions()).toEqual([""]);
    vi.advanceTimersByTime(100);
    expect(regions()).toEqual(["Saved"]);
    vi.advanceTimersByTime(5000);
    expect(regions()).toEqual([""]);
  });

  it("reads the same words twice, and has a region of its own for what is urgent", () => {
    announce("Saved");
    announce("Saved");
    announce("Offline", { urgent: true });
    announce("  ");
    vi.advanceTimersByTime(100);
    expect(regions()).toEqual(["SavedSaved", "Offline"]);
    expect(document.querySelector("[aria-live='assertive']")).toHaveTextContent("Offline");
  });

  it("speaks from inside an open dialog, and from the page again once it has closed", () => {
    const { rerender } = render(<Dialog open title="Rename" />);
    announce("Too long");
    vi.advanceTimersByTime(100);
    expect(regions(screen.getByRole("dialog"))).toEqual(["Too long"]);
    rerender(<Dialog open={false} title="Rename" />);
    announce("Renamed");
    vi.advanceTimersByTime(100);
    expect(regions(document)).toEqual(["Renamed"]);
  });

  it("carries a toast into an open dialog", () => {
    render(
      <>
        <Toaster />
        <Dialog open title="Rename" />
      </>
    );
    act(() => void toast("Copied", { description: "Paste it anywhere" }));
    void act(() => vi.advanceTimersByTime(100));
    expect(regions(screen.getByRole("dialog"))).toEqual(["Copied. Paste it anywhere"]);
  });
});
