import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useRef, useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { Tour, type TourProps } from "uireload/components/tour";

const steps = [
  { title: "Welcome", content: "Hello" },
  { target: "#create", title: "Create", content: "Start here" },
  { title: "Done" },
];
const button = (name: string) => screen.getByRole("button", { name });
const card = (name: string) => screen.getByRole("dialog", { name });
afterEach(() => vi.useRealTimers());

function Page(props: Partial<TourProps>) {
  const opener = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" ref={opener} onClick={() => setOpen(true)}>
        Show me
      </button>
      <button type="button" id="create">
        New
      </button>
      <Tour steps={steps} open={open} onOpenChange={setOpen} {...props} />
    </>
  );
}

describe("Tour", () => {
  it("goes through the steps, and gives the focus back at the end", async () => {
    const onStepChange = vi.fn();
    const onFinish = vi.fn();
    const onSkip = vi.fn();
    render(<Page onStepChange={onStepChange} onFinish={onFinish} onSkip={onSkip} />);
    await userEvent.click(button("Show me"));
    expect(card("Welcome")).toHaveAccessibleDescription("Hello");
    expect(button("Next")).toHaveFocus();
    expect(screen.queryByRole("button", { name: "Back" })).toBeNull();
    await userEvent.click(button("Next"));
    expect(card("Create")).toHaveTextContent("Step 2 of 3");
    await userEvent.click(button("Next"));
    await userEvent.click(button("Done"));
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(onFinish).toHaveBeenCalledOnce();
    expect(onSkip).not.toHaveBeenCalled();
    expect(onStepChange.mock.calls.flat()).toEqual([1, 2, 0]);
    expect(button("Show me")).toHaveFocus();
  });

  it("goes on with the arrow keys, and keeps the focus when Back goes away", async () => {
    render(<Page />);
    await userEvent.click(button("Show me"));
    await userEvent.keyboard("{ArrowRight}");
    expect(card("Create")).toBeInTheDocument();
    await userEvent.click(button("Back"));
    expect(card("Welcome")).toContainElement(document.activeElement as HTMLElement);
    await userEvent.keyboard("{ArrowLeft}");
    expect(card("Welcome")).toBeInTheDocument();
  });

  it("says how someone left", async () => {
    const onSkip = vi.fn();
    render(<Page onSkip={onSkip} closeOnMaskPress />);
    const open = async () => userEvent.click(button("Show me"));
    await open();
    await userEvent.click(button("Skip"));
    await open();
    await userEvent.click(button("Close"));
    await open();
    await userEvent.keyboard("{Escape}");
    await open();
    await userEvent.click(document.querySelector(".uir-tour__mask") as Element);
    expect(onSkip.mock.calls).toEqual([
      ["skip", 0],
      ["close", 0],
      ["escape", 0],
      ["mask-press", 0],
    ]);
  });

  it("cannot be left when that is not allowed", async () => {
    render(<Page skippable={false} />);
    await userEvent.click(button("Show me"));
    await userEvent.keyboard("{Escape}");
    expect(card("Welcome")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Skip" })).toBeNull();
  });

  it("is not modal while people may use what it points at", () => {
    render(<Tour defaultOpen steps={[{ title: "Try it", interactive: true }]} />);
    expect(card("Try it")).not.toHaveAttribute("aria-modal");
  });

  it("finds a target that comes later", () => {
    vi.useFakeTimers();
    render(<Tour defaultOpen steps={[{ title: "Late", target: "#late" }]} />);
    const late = document.body.appendChild(document.createElement("div"));
    late.id = "late";
    late.getBoundingClientRect = () => new DOMRect(100, 100, 50, 20);
    act(() => {
      vi.advanceTimersByTime(200);
    });
    const light = document.querySelector<HTMLElement>(".uir-tour__spotlight");
    expect(light?.style.width).toBe("66px");
    late.remove();
  });

  it("shows nothing without steps", () => {
    render(<Tour defaultOpen steps={[]} />);
    expect(screen.queryByRole("dialog")).toBeNull();
  });
});

describe("Tour: more", () => {
  const steps = [{ title: "One" }, { title: "Two" }];

  it("keeps its last step on the card until it is gone", async () => {
    let gone: (() => void) | undefined;
    const animation = {
      effect: { getComputedTiming: () => ({ endTime: 100 }) },
      finished: new Promise<void>((done) => {
        gone = done;
      }),
    };
    Object.defineProperty(HTMLElement.prototype, "getAnimations", {
      configurable: true,
      value: () => [animation],
    });
    try {
      render(<Tour defaultOpen defaultStep={1} steps={steps} />);
      await userEvent.click(screen.getByRole("button", { name: "Done" }));
      const card = document.querySelector(".uir-tour__card");
      expect(card).toHaveTextContent("Two");
      expect(card).toHaveTextContent("Step 2 of 2");
      await act(() => Promise.resolve(gone?.()));
    } finally {
      Reflect.deleteProperty(HTMLElement.prototype, "getAnimations");
    }
    expect(document.querySelector(".uir-tour__card")).toBeNull();
  });

  it("leaves the arrow keys alone with arrowKeys={false}", async () => {
    const onStepChange = vi.fn();
    const { unmount } = render(<Tour defaultOpen steps={steps} onStepChange={onStepChange} />);
    await userEvent.keyboard("{ArrowRight}");
    expect(onStepChange).toHaveBeenCalledExactlyOnceWith(1);
    unmount();
    render(<Tour defaultOpen arrowKeys={false} steps={steps} onStepChange={onStepChange} />);
    await userEvent.keyboard("{ArrowRight}");
    expect(onStepChange).toHaveBeenCalledOnce();
  });
});
