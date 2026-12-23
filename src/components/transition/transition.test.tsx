import { act, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { UIReloadConfigProvider } from "../../config";
import { Transition } from "./transition";
import { mergeEntries, TransitionGroup } from "./transition-group";

const root = (): HTMLElement => document.querySelector<HTMLElement>(".uir-transition")!;

/** Stands in for the browser: every element has one animation, which ends when the test says so. */
function fakeAnimations(): () => Promise<void> {
  let end: () => void = () => undefined;
  let finished = new Promise<void>((resolve) => {
    end = resolve;
  });
  Element.prototype.getAnimations = () =>
    [
      { finished, effect: { getComputedTiming: () => ({ endTime: 100 }) } },
    ] as unknown as Animation[];
  return async () => {
    await act(async () => {
      end();
      await finished;
    });
    finished = new Promise<void>((resolve) => {
      end = resolve;
    });
  };
}

afterEach(() => {
  delete (Element.prototype as Partial<Element>).getAnimations;
});

describe("Transition", () => {
  it("is there at once, without playing, unless asked", () => {
    const { unmount } = render(<Transition>Hello</Transition>);
    expect(root()).toHaveAttribute("data-state", "in");
    unmount();

    const done = vi.fn();
    render(
      <Transition appear onTransitionDone={done}>
        Hello
      </Transition>
    );
    expect(root()).toHaveAttribute("data-state", "in");
    return waitFor(() => expect(done).toHaveBeenCalledWith(true));
  });

  it("keeps its content but takes it from everyone while it is out", () => {
    const { rerender } = render(<Transition in>Hello</Transition>);
    rerender(<Transition in={false}>Hello</Transition>);
    expect(root()).toHaveAttribute("data-state", "out");
    expect(root()).toHaveAttribute("aria-hidden", "true");
    expect(root().inert).toBe(true);
    rerender(<Transition in>Hello</Transition>);
    expect(root()).not.toHaveAttribute("aria-hidden");
    expect(root().inert).toBe(false);
  });

  it("leaves the page only once it has gone", async () => {
    const finish = fakeAnimations();
    const done = vi.fn();
    const { rerender } = render(
      <Transition unmountOnExit onTransitionDone={done}>
        Hello
      </Transition>
    );
    rerender(
      <Transition in={false} unmountOnExit onTransitionDone={done}>
        Hello
      </Transition>
    );
    expect(screen.getByText("Hello")).toHaveAttribute("data-moving");
    await finish();
    expect(screen.queryByText("Hello")).toBeNull();
    expect(done).toHaveBeenCalledTimes(1);
    expect(done).toHaveBeenCalledWith(false);
  });

  it("says nothing about a way out that was turned around", async () => {
    const finish = fakeAnimations();
    const done = vi.fn();
    const show = (open: boolean) => (
      <Transition in={open} unmountOnExit onTransitionDone={done}>
        Hello
      </Transition>
    );
    const { rerender } = render(show(true));
    rerender(show(false));
    rerender(show(true));
    await finish();
    expect(screen.getByText("Hello")).toHaveAttribute("data-state", "in");
    expect(done.mock.calls).toEqual([[true]]);
  });

  it("turns its settings into variables", () => {
    render(
      <Transition
        effect="slide"
        direction="end"
        distance={16}
        duration={{ enter: "fast", exit: 80 }}
        easing="linear"
        delay={50}
        origin="top"
        as="section"
        style={{ color: "red" }}
        className="mine"
        data-x="1"
      >
        Hello
      </Transition>
    );
    const node = root();
    expect(node.tagName).toBe("SECTION");
    expect(node).toHaveClass("mine");
    expect(node).toHaveAttribute("data-x", "1");
    expect(node).toHaveAttribute("data-direction", "end");
    expect(node).toHaveAttribute("data-near");
    expect(node.style.color).toBe("red");
    const read = (name: string): string => node.style.getPropertyValue(`--uir-transition-${name}`);
    expect(read("enter")).toBe("var(--uir-duration-fast)");
    expect(read("exit")).toBe("80ms");
    expect(read("easing")).toBe("linear");
    expect(read("delay")).toBe("50ms");
    expect(read("distance")).toBe("16px");
    expect(read("origin")).toBe("top");
  });

  it("takes defaults from the provider and forwards its ref", () => {
    const ref = vi.fn();
    render(
      <UIReloadConfigProvider defaults={{ Transition: { effect: "zoom" } }}>
        <Transition ref={ref}>Hello</Transition>
      </UIReloadConfigProvider>
    );
    expect(root()).toHaveAttribute("data-effect", "zoom");
    expect(ref).toHaveBeenCalledWith(root());
  });
});

describe("TransitionGroup", () => {
  const list = (names: string[]) => (
    <TransitionGroup as="ul" itemAs="li" stagger={30} itemClassName="row">
      {names.map((name) => (
        <span key={name}>{name}</span>
      ))}
    </TransitionGroup>
  );
  const shown = (): string[] =>
    [...document.querySelectorAll("li")].map(
      (node) => `${node.textContent}${node.dataset["state"] === "out" ? "-" : ""}`
    );

  it("keeps one that was taken away in its place until it has gone", async () => {
    const finish = fakeAnimations();
    const { rerender } = render(list(["a", "b", "c"]));
    rerender(list(["a", "c"]));
    expect(shown()).toEqual(["a", "b-", "c"]);
    await finish();
    expect(shown()).toEqual(["a", "c"]);
  });

  it("brings one back that was on its way out", async () => {
    const finish = fakeAnimations();
    const { rerender } = render(list(["a", "b"]));
    rerender(list(["a"]));
    rerender(list(["a", "b"]));
    await finish();
    expect(shown()).toEqual(["a", "b"]);
  });

  it("lets those that come at once follow each other", () => {
    fakeAnimations();
    const { rerender } = render(list(["a"]));
    expect(document.querySelector("li")).toHaveClass("row");
    rerender(list(["a", "b", "c"]));
    const waits = [...document.querySelectorAll<HTMLElement>("li")].map((node) =>
      node.style.getPropertyValue("--uir-transition-delay")
    );
    expect(waits).toEqual(["", "", "30ms"]);
  });

  it("puts leaving items after the neighbour they had", () => {
    const entry = (key: string) => ({ key, child: <i key={key} />, leaving: false });
    const keys = (before: string[], after: string[]): string[] =>
      mergeEntries(
        before.map(entry),
        after.map((key) => <i key={key} />)
      ).map((item) => item.key);
    expect(keys(["a", "b", "c"], ["c"])).toEqual(["a", "b", "c"]);
    expect(keys(["a", "b", "c"], ["c", "a"])).toEqual(["c", "a", "b"]);
    expect(keys(["a"], [])).toEqual(["a"]);
    expect(keys([], ["a"])).toEqual(["a"]);
  });
});
