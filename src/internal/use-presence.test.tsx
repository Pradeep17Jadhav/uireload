import { act, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Dialog, Drawer } from "uireload";

/** Gives every element one animation, and returns what ends it. */
function animate(endTime = 100): () => Promise<void> {
  let finish = (): void => undefined;
  const finished = new Promise<void>((resolve) => {
    finish = resolve;
  });
  Element.prototype.getAnimations = () =>
    [{ finished, effect: { getComputedTiming: () => ({ endTime }) } }] as unknown as Animation[];
  return async () => {
    await act(async () => {
      finish();
      await finished;
    });
  };
}

describe("closing", () => {
  afterEach(() => {
    Reflect.deleteProperty(Element.prototype, "getAnimations");
  });

  it("is immediate without an animation", () => {
    const { rerender } = render(<Dialog open title="A" />);
    rerender(<Dialog open={false} title="A" />);
    expect(document.querySelector(".uir-dialog, .uir-dialog__backdrop")).toBeNull();
  });

  it("does not wait for an animation that never ends", () => {
    animate(Infinity);
    const { rerender } = render(<Dialog open title="A" />);
    rerender(<Dialog open={false} title="A" />);
    expect(document.querySelector(".uir-dialog")).toBeNull();
  });

  it.each([
    ["Dialog", Dialog, ".uir-dialog"],
    ["Drawer", Drawer, ".uir-drawer"],
  ] as const)(
    "keeps a %s, with what it showed, until its animation has ended",
    async (_, Surface, part) => {
      const end = animate();
      const { rerender } = render(
        <Surface open title="Delete Asha?">
          Asha will be gone.
        </Surface>
      );
      rerender(
        <Surface open={false} title="Delete ?">
          {null}
        </Surface>
      );
      const surface = document.querySelector(part);
      expect(surface).toHaveAttribute("data-closing");
      expect(surface).toHaveTextContent(/Delete Asha\?.*Asha will be gone/);
      /* The page is in use again, so nothing may still find a dialog there. */
      expect(screen.queryByRole("dialog")).toBeNull();
      await end();
      expect(document.querySelector(part)).toBeNull();
    }
  );

  it("stays when it is opened again on its way out", async () => {
    const end = animate();
    const { rerender } = render(<Dialog open title="A" />);
    rerender(<Dialog open={false} title="A" />);
    rerender(<Dialog open title="A" />);
    await end();
    expect(screen.getByRole("dialog")).not.toHaveAttribute("data-closing");
  });

  it("gives the focus back at once", () => {
    animate();
    vi.spyOn(console, "warn").mockImplementation(() => undefined);
    const page = (open: boolean) => (
      <>
        <button type="button">Open</button>
        <Dialog open={open} title="A" />
      </>
    );
    const { rerender } = render(page(false));
    screen.getByRole("button", { name: "Open" }).focus();
    rerender(page(true));
    rerender(page(false));
    expect(screen.getByRole("button", { name: "Open" })).toHaveFocus();
  });
});
