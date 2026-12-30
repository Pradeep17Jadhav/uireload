/**
 * Drawer tests.
 *
 * The centre of gravity is that modal is *off* by default, and what each mode does about focus. The
 * non-modal path is the one that gets skipped in implementations, and it is the reason a non-modal
 * drawer is often unreachable with a keyboard.
 */

import { useState, useRef } from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { renderWithProviders } from "uireload-test";

import { Drawer } from "uireload/components/drawer";

describe("Drawer: rendering", () => {
  it("renders nothing when closed", () => {
    const { container } = render(<Drawer title="Navigation">Body</Drawer>);

    /*
     * A drawer that is always in the DOM and merely hidden puts a `role="dialog"` in the
     * accessibility tree for a panel nobody is looking at. Unlike a tooltip's description, a dialog's
     * existence is announced the moment it appears.
     */
    expect(container).toBeEmptyDOMElement();
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("renders a dialog when open", () => {
    render(
      <Drawer open title="Navigation">
        Body
      </Drawer>
    );

    expect(screen.getByRole("dialog")).toBeInTheDocument();
  });

  it("is portalled to the end of the body", () => {
    const { container } = render(
      <Drawer open title="Navigation">
        Body
      </Drawer>
    );

    // A drawer rendered inside a container with `overflow: hidden` or a stacking context would be
    // clipped by it; a panel overlaying the page is a property of the page.
    expect(container).toBeEmptyDOMElement();
    expect(document.body.querySelector(".uir-drawer")).toBeInTheDocument();
  });

  it("is a dialog but not modal by default", () => {
    render(
      <Drawer open title="Navigation">
        Body
      </Drawer>
    );

    const dialog = screen.getByRole("dialog");
    expect(dialog).toBeInTheDocument();
    // `aria-modal` is a promise about the rest of the page, and this component only makes it when it
    // has trapped focus and locked scrolling to keep it.
    expect(dialog).not.toHaveAttribute("aria-modal");
  });

  it("states aria-modal only when modal", () => {
    render(
      <Drawer open modal title="Navigation">
        Body
      </Drawer>
    );

    expect(screen.getByRole("dialog")).toHaveAttribute("aria-modal", "true");
  });

  it("names itself from the title", () => {
    render(
      <Drawer open title="Navigation">
        Body
      </Drawer>
    );

    // `aria-labelledby` to a real `<h2>`, so the drawer appears in a heading list.
    expect(screen.getByRole("dialog")).toHaveAccessibleName("Navigation");
    expect(screen.getByRole("heading", { level: 2 })).toBeInTheDocument();
  });

  it("falls back to an aria-label when there is no title", () => {
    render(
      <Drawer open aria-label="Filters">
        Body
      </Drawer>
    );

    expect(screen.getByRole("dialog")).toHaveAccessibleName("Filters");
  });

  it("renders header, body and footer", () => {
    render(
      <Drawer open header={<span>Header</span>} footer={<span>Footer</span>} title="Nav">
        Body
      </Drawer>
    );

    expect(screen.getByText("Header")).toBeInTheDocument();
    expect(screen.getByText("Body")).toBeInTheDocument();
    expect(screen.getByText("Footer")).toBeInTheDocument();
  });
});

describe("Drawer: backdrop", () => {
  it("renders no backdrop when not modal", () => {
    render(
      <Drawer open title="Nav">
        Body
      </Drawer>
    );

    // A non-modal drawer has no backdrop; the page beside it stays usable and visible.
    expect(document.querySelector(".uir-drawer__backdrop")).toBeNull();
  });

  it("renders a backdrop when modal", () => {
    render(
      <Drawer open modal title="Nav">
        Body
      </Drawer>
    );

    const backdrop = document.querySelector(".uir-drawer__backdrop");
    expect(backdrop).toBeInTheDocument();
    // A backdrop in the accessibility tree is a focusable stop that goes nowhere.
    expect(backdrop).toHaveAttribute("aria-hidden", "true");
  });

  it("dismisses on a backdrop click when asked", () => {
    const onClose = vi.fn();
    render(
      <Drawer open modal title="Nav" onClose={onClose}>
        Body
      </Drawer>
    );

    fireEvent.click(document.querySelector(".uir-drawer__backdrop") as Element);

    expect(onClose).toHaveBeenCalledWith("dismiss");
  });

  it("ignores a backdrop click when asked not to", () => {
    const onClose = vi.fn();
    render(
      <Drawer open modal dismissOnBackdropClick={false} title="Nav" onClose={onClose}>
        Body
      </Drawer>
    );

    fireEvent.click(document.querySelector(".uir-drawer__backdrop") as Element);

    expect(onClose).not.toHaveBeenCalled();
  });
});

describe("Drawer: dismissal", () => {
  it("dismisses with Escape", () => {
    const onClose = vi.fn();
    render(
      <Drawer open title="Nav" onClose={onClose}>
        Body
      </Drawer>
    );

    screen
      .getByRole("dialog")
      .dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));

    expect(onClose).toHaveBeenCalledWith("escape");
  });

  it("dismisses with the close control", () => {
    const onClose = vi.fn();
    render(
      <Drawer open title="Nav" onClose={onClose}>
        Body
      </Drawer>
    );

    screen.getByRole("button", { name: "Close" }).click();

    expect(onClose).toHaveBeenCalledWith("dismiss");
  });

  it("hides the close control when asked", () => {
    render(
      <Drawer open showClose={false} title="Nav">
        Body
      </Drawer>
    );

    expect(screen.queryByRole("button", { name: "Close" })).not.toBeInTheDocument();
  });

  it("accepts a custom close label", () => {
    render(
      <Drawer open closeLabel="Close navigation" title="Nav">
        Body
      </Drawer>
    );

    expect(screen.getByRole("button", { name: "Close navigation" })).toBeInTheDocument();
  });

  it("reports the new state and the reason, controlled or not", () => {
    for (const state of [{ open: true }, { defaultOpen: true }]) {
      const onClose = vi.fn();
      const onOpenChange = vi.fn();
      const { unmount } = render(
        <Drawer {...state} title="Nav" onClose={onClose} onOpenChange={onOpenChange}>
          Body
        </Drawer>
      );

      fireEvent.click(screen.getByRole("button", { name: "Close" }));

      expect(onOpenChange.mock.calls).toEqual([[false]]);
      expect(onClose.mock.calls).toEqual([["dismiss"]]);
      unmount();
    }
  });
});

describe("Drawer: controlled and uncontrolled", () => {
  it("stays open when controlled, and only reports", async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    render(
      <Drawer open title="Nav" onClose={onClose}>
        Body
      </Drawer>
    );

    await user.keyboard("{Escape}");

    expect(onClose).toHaveBeenCalledWith("escape");
    // React is the source of truth; we report and the consumer decides.
    expect(screen.getByRole("dialog")).toBeInTheDocument();
  });

  it("closes itself when uncontrolled", async () => {
    const user = userEvent.setup();
    render(
      <Drawer defaultOpen title="Nav">
        Body
      </Drawer>
    );

    // `Portal` renders `null` on its first pass so the server and client markup match, so a portalled
    // surface only exists after the mount effect has run.
    await screen.findByRole("dialog");

    await user.keyboard("{Escape}");

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("closes itself with the close control when uncontrolled", async () => {
    const user = userEvent.setup();
    render(
      <Drawer defaultOpen title="Nav">
        Body
      </Drawer>
    );

    await user.click(await screen.findByRole("button", { name: "Close" }));

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("works controlled by external state", async () => {
    const user = userEvent.setup();

    function Controlled() {
      const [open, setOpen] = useState(true);
      return (
        <>
          <Drawer open={open} title="Nav" onClose={() => setOpen(false)}>
            Body
          </Drawer>
          <button type="button">Elsewhere</button>
        </>
      );
    }

    render(<Controlled />);
    await user.click(screen.getByRole("button", { name: "Close" }));

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });
});

describe("Drawer: focus", () => {
  it("focuses the panel when it is not modal, so a keyboard user can get in", () => {
    render(
      <Drawer open title="Nav">
        <button type="button">Inside</button>
      </Drawer>
    );

    /*
     * The case that gets skipped and is the reason a non-modal drawer is often unreachable: without
     * this, `Tab` from the page goes to the next page element and there is no way in.
     */
    expect(document.activeElement).toBe(screen.getByRole("dialog"));
  });

  it("does not put the panel in the tab order itself", () => {
    render(
      <Drawer open title="Nav">
        <button type="button">Inside</button>
      </Drawer>
    );

    // `tabIndex={-1}` makes it programmatically focusable without adding a stop for content inside.
    expect(screen.getByRole("dialog")).toHaveAttribute("tabindex", "-1");
  });
});

describe("Drawer: presentation", () => {
  it("exposes state as data attributes, not class names", () => {
    render(
      <Drawer open modal placement="inline-end" title="Nav">
        Body
      </Drawer>
    );

    const panel = screen.getByRole("dialog");
    expect(panel).toHaveAttribute("data-placement", "inline-end");
    expect(panel).toHaveAttribute("data-modal", "");
    expect(panel).toHaveAttribute("data-vertical", "");
    expect(panel.className).not.toMatch(/inline-end/);
  });

  it("marks a block drawer as not vertical", () => {
    render(
      <Drawer open placement="block-end" title="Nav">
        Body
      </Drawer>
    );

    expect(screen.getByRole("dialog")).not.toHaveAttribute("data-vertical");
  });

  it("merges a consumer className onto the panel", () => {
    render(
      <Drawer open className="consumer-class" title="Nav">
        Body
      </Drawer>
    );

    expect(screen.getByRole("dialog")).toHaveClass("uir-drawer", "consumer-class");
  });

  it("applies size as an inline size for an inline drawer", () => {
    render(
      <Drawer open size="30rem" title="Nav">
        Body
      </Drawer>
    );

    expect(screen.getByRole("dialog")).toHaveStyle({ inlineSize: "30rem" });
  });

  it("applies size as a block size for a block drawer", () => {
    render(
      <Drawer open placement="block-end" size="12rem" title="Nav">
        Body
      </Drawer>
    );

    expect(screen.getByRole("dialog")).toHaveStyle({ blockSize: "12rem" });
  });
});

describe("Drawer: direction and scheme", () => {
  it("renders in RTL", () => {
    renderWithProviders(
      <Drawer open title="التنقل">
        Body
      </Drawer>,
      { dir: "rtl" }
    );

    // `inline-start` rather than `left`: a drawer pinned to the physical left in an RTL page is on the
    // wrong side of the reading flow.
    expect(screen.getByRole("dialog")).toHaveAttribute("data-placement", "inline-start");
  });

  it("renders in every colour scheme", () => {
    for (const scheme of ["light", "dark", "high-contrast"] as const) {
      const { unmount } = renderWithProviders(
        <Drawer open modal title="Nav">
          Body
        </Drawer>,
        { scheme }
      );

      expect(screen.getByRole("dialog"), scheme).toBeInTheDocument();
      unmount();
    }
  });
});

/** jsdom has no `PointerEvent`, so pointer events are built on `MouseEvent` to keep `clientY`. */
function pointer(target: Element, type: string, clientY: number): void {
  const event = new MouseEvent(type, { bubbles: true, clientY });
  Object.defineProperty(event, "pointerId", { value: 1 });
  fireEvent(target, event);
}

describe("Drawer: bottom sheet handle", () => {
  function sheet(onClose = vi.fn()) {
    render(
      <Drawer open placement="block-end" aria-label="Filters" onClose={onClose}>
        content
      </Drawer>
    );
    const panel = screen.getByRole("dialog", { name: "Filters" });
    panel.getBoundingClientRect = () => ({ height: 400 }) as DOMRect;
    return { panel, handle: panel.querySelector(".uir-drawer__handle")!, onClose };
  }

  it("shows a decorative handle on block-end sheets only", () => {
    const { panel, handle } = sheet();
    expect(panel).toHaveAttribute("data-handle", "");
    expect(handle).toHaveAttribute("aria-hidden", "true");
  });

  it("dismisses when dragged past a quarter of its height", () => {
    const { handle, onClose } = sheet();
    pointer(handle, "pointerdown", 100);
    pointer(handle, "pointermove", 260);
    expect(handle.parentElement).toHaveAttribute("data-dragging", "");
    pointer(handle, "pointerup", 260);
    expect(onClose).toHaveBeenCalledWith("dismiss");
  });

  it("springs back after a short drag", () => {
    const { panel, handle, onClose } = sheet();
    pointer(handle, "pointerdown", 100);
    pointer(handle, "pointermove", 120);
    pointer(handle, "pointerup", 120);
    expect(onClose).not.toHaveBeenCalled();
    expect(panel).not.toHaveAttribute("data-dragging");
  });

  it("has no handle on side drawers unless asked, and none when turned off", () => {
    const { unmount } = render(
      <Drawer open placement="inline-start" aria-label="Nav">
        x
      </Drawer>
    );
    expect(screen.getByRole("dialog").querySelector(".uir-drawer__handle")).toBeNull();
    unmount();
    render(
      <Drawer open placement="block-end" handle={false} aria-label="Sheet">
        x
      </Drawer>
    );
    expect(screen.getByRole("dialog")).not.toHaveAttribute("data-handle");
  });
});

describe("Drawer: focus and Escape", () => {
  it("leaves the caret alone when it renders again", async () => {
    const user = userEvent.setup();
    function Harness() {
      const [text, setText] = useState("");
      return (
        <Drawer open title="Edit" ref={() => undefined}>
          <button type="button">First</button>
          <input aria-label="Name" value={text} onChange={(event) => setText(event.target.value)} />
        </Drawer>
      );
    }
    render(<Harness />);
    const input = screen.getByRole("textbox", { name: "Name" });
    await user.click(input);
    await user.keyboard("Ada");
    expect(input).toHaveFocus();
    expect(input).toHaveValue("Ada");
  });

  it("answers Escape without a modal only when focus is inside", async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    render(
      <>
        <button type="button">Outside</button>
        <Drawer open modal={false} title="Edit" onClose={onClose}>
          <button type="button">Inside</button>
        </Drawer>
      </>
    );
    await user.click(screen.getByRole("button", { name: "Outside" }));
    await user.keyboard("{Escape}");
    expect(onClose).not.toHaveBeenCalled();
    await user.click(screen.getByRole("button", { name: "Inside" }));
    await user.keyboard("{Escape}");
    expect(onClose).toHaveBeenCalledOnce();
  });
});

describe("Drawer: padding", () => {
  it("marks a drawer without padding", () => {
    render(
      <Drawer open modal title="Menu" padding="none">
        Links
      </Drawer>
    );
    expect(screen.getByRole("dialog")).toHaveAttribute("data-padding", "none");
  });
});

describe("Drawer: a missing name", () => {
  it("warns in development, as Dialog does", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => undefined);
    const { rerender } = render(<Drawer open>Content</Drawer>);
    expect(warn).toHaveBeenCalledWith(expect.stringContaining("Drawer: no accessible name"));
    warn.mockClear();
    rerender(
      <Drawer open title="Filters">
        Content
      </Drawer>
    );
    expect(warn).not.toHaveBeenCalled();
    warn.mockRestore();
  });
});

describe("Drawer: the prop names it shares with Dialog", () => {
  it("takes the new names, and still takes the old ones", () => {
    const { rerender } = render(
      <Drawer open title="Filters" closeButtonLabel="Leave">
        x
      </Drawer>
    );
    expect(screen.getByRole("button", { name: "Leave" })).toBeInTheDocument();
    rerender(
      <Drawer open title="Filters" closeLabel="Go">
        x
      </Drawer>
    );
    expect(screen.getByRole("button", { name: "Go" })).toBeInTheDocument();
    for (const off of [{ showCloseButton: false }, { showClose: false }]) {
      rerender(
        <Drawer open title="Filters" {...off}>
          x
        </Drawer>
      );
      expect(screen.queryByRole("button")).toBeNull();
    }
  });

  it.each([
    [{ closeOnBackdropPress: false }, 0],
    [{ dismissOnBackdropClick: false }, 0],
    [{}, 1],
  ])("closes from the backdrop with %o: %i times", async (props, times) => {
    const onClose = vi.fn();
    render(
      <Drawer open modal title="Filters" onClose={onClose} {...props}>
        x
      </Drawer>
    );
    await userEvent.click(document.querySelector(".uir-drawer__backdrop") as Element);
    expect(onClose).toHaveBeenCalledTimes(times);
  });

  it.each([true, false])("keeps Escape from closing it when asked to, modal %s", async (modal) => {
    const onClose = vi.fn();
    render(
      <Drawer open modal={modal} title="Filters" closeOnEscape={false} onClose={onClose}>
        x
      </Drawer>
    );
    await userEvent.keyboard("{Escape}");
    expect(onClose).not.toHaveBeenCalled();
  });

  it.each([true, false])("focuses the element of a ref, modal %s", (modal) => {
    function Example() {
      const field = useRef<HTMLInputElement>(null);
      return (
        <Drawer open modal={modal} title="Filters" initialFocus={field}>
          <button type="button">First</button>
          <input ref={field} aria-label="Name" />
        </Drawer>
      );
    }
    render(<Example />);
    expect(screen.getByLabelText("Name")).toHaveFocus();
  });

  it.each([true, false])("leaves focus alone on closing when asked to, modal %s", (modal) => {
    const view = (open: boolean) => (
      <>
        <button type="button">Open</button>
        <Drawer open={open} modal={modal} title="Filters" restoreFocus={false}>
          x
        </Drawer>
      </>
    );
    const { rerender } = render(view(false));
    screen.getByText("Open").focus();
    rerender(view(true));
    expect(screen.getByText("Open")).not.toHaveFocus();
    rerender(view(false));
    expect(screen.getByText("Open")).not.toHaveFocus();
  });
});
