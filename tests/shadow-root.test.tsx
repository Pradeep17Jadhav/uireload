/**
 * Surfaces in a shadow root and in an iframe, with `container` on `UIReloadConfigProvider`.
 *
 * jsdom does no layout and moves no focus with Tab, so this is about where surfaces open and what closes them.
 */

import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { useRef, useState, type ReactNode } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { announce, UIReloadConfigProvider, useColorScheme, useHotkey } from "uireload";
import { Button } from "uireload/components/button";
import { Dialog, DialogContent, DialogTitle } from "uireload/components/dialog";
import { LoadingOverlay } from "uireload/components/loading-overlay";
import { Menu } from "uireload/components/menu";
import { Popover } from "uireload/components/popover";
import { Select } from "uireload/components/select";
import { TableOfContents } from "uireload/components/table-of-contents";
import { toast, Toaster } from "uireload/components/toaster";

interface Place {
  /** Where the app is drawn and its surfaces open. */
  home: ShadowRoot | HTMLElement;
  /** What answers questions about the focus there. */
  root: ShadowRoot | Document;
}

const places: Record<string, () => Place> = {
  "a shadow root": () => {
    const host = document.body.appendChild(document.createElement("div"));
    const root = host.attachShadow({ mode: "open" });
    return { home: root, root };
  },
  "an iframe": () => {
    const frame = document.body.appendChild(document.createElement("iframe"));
    const root = frame.contentDocument as Document;
    return { home: root.body, root };
  },
};

describe.each(Object.keys(places))("surfaces in %s", (name) => {
  let place: Place;
  let react: Root;

  beforeEach(() => {
    place = (places[name] as () => Place)();
  });
  afterEach(() => {
    act(() => react.unmount());
    document.body.replaceChildren();
  });

  const show = (children: ReactNode) => {
    const mount = place.root.ownerDocument ?? (place.root as Document);
    const element = place.home.appendChild(mount.createElement("div"));
    react = createRoot(element);
    act(() =>
      react.render(
        <UIReloadConfigProvider container={place.home}>{children}</UIReloadConfigProvider>
      )
    );
  };
  const inside = () => within(place.home as HTMLElement);
  const press = (target: Element) => {
    fireEvent.pointerDown(target, { composed: true });
    fireEvent.mouseDown(target, { composed: true });
    fireEvent.click(target, { composed: true });
  };

  function Editor() {
    const [open, setOpen] = useState(false);
    return (
      <>
        <Button onClick={() => setOpen(true)}>Edit</Button>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTitle>Edit the order</DialogTitle>
          <DialogContent>
            <Select
              label="Size"
              options={[
                { value: "s", label: "Small" },
                { value: "l", label: "Large" },
              ]}
            />
          </DialogContent>
        </Dialog>
      </>
    );
  }

  it("opens a dialog there, moves the focus in, and gives it back", () => {
    show(<Editor />);
    const edit = inside().getByRole("button", { name: "Edit" });
    edit.focus();
    fireEvent.click(edit);

    const dialog = inside().getByRole("dialog", { name: "Edit the order" });
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(dialog.contains(place.root.activeElement)).toBe(true);

    fireEvent.keyDown(place.root.activeElement as Element, { key: "Escape", composed: true });
    expect(inside().queryByRole("dialog")).toBeNull();
    expect(place.root.activeElement).toBe(edit);
  });

  it("picks an option from a list in a dialog, which stays open", () => {
    show(<Editor />);
    fireEvent.click(inside().getByRole("button", { name: "Edit" }));
    press(inside().getByRole("button", { name: /Size/ }));
    press(inside().getByRole("option", { name: "Large" }));

    expect(inside().getByRole("button", { name: /Size/ })).toHaveTextContent("Large");
    expect(inside().getByRole("dialog", { name: "Edit the order" })).toBeTruthy();
  });

  it("keeps a popover open for a press inside, and closes it for one outside", () => {
    show(
      <>
        <Details />
        <p>Outside</p>
      </>
    );
    press(inside().getByRole("button", { name: "Details" }));
    press(inside().getByText("Ships on Monday"));
    expect(inside().getByText("Ships on Monday")).toBeTruthy();

    press(inside().getByText("Outside"));
    expect(inside().queryByText("Ships on Monday")).toBeNull();
  });

  it("moves through a menu with the arrow keys", () => {
    show(<Actions />);
    press(inside().getByRole("button", { name: "Actions" }));
    fireEvent.keyDown(place.root.activeElement as Element, { key: "End", composed: true });

    expect(place.root.activeElement).toBe(inside().getByRole("menuitem", { name: "Move" }));
  });

  it("shows messages there", () => {
    show(<Toaster />);
    act(() => void toast("Saved"));

    expect(inside().getByText("Saved")).toBeTruthy();
    expect(screen.queryByText("Saved")).toBeNull();
    act(() => toast.dismiss());
  });

  it("sets the colour scheme there, and leaves the page around it alone", () => {
    function Switch() {
      const { setPreference } = useColorScheme();
      return <Button onClick={() => setPreference("dark")}>Dark</Button>;
    }
    show(<Switch />);
    fireEvent.click(inside().getByRole("button", { name: "Dark" }));

    const around =
      "host" in place.root ? (place.root as ShadowRoot).host : place.root.documentElement;
    expect(around).toHaveAttribute("data-uir-scheme", "dark");
    expect(document.documentElement).not.toHaveAttribute("data-uir-scheme");
    window.localStorage.clear();
  });

  it("finds the headings of a table of contents there, and in the page around", () => {
    const scrollTo = vi.fn();
    const outside = document.body.appendChild(document.createElement("h2"));
    outside.id = "outside";
    const onActiveChange = vi.fn();
    const items = [
      { id: "inside", label: "Inside" },
      { id: "outside", label: "Outside" },
    ];
    show(
      <>
        <h2
          id="inside"
          ref={(node) => {
            if (node !== null) node.scrollIntoView = scrollTo;
          }}
        >
          Heading
        </h2>
        <TableOfContents items={items} onActiveChange={onActiveChange} />
      </>
    );

    /* Everything is at 0 in jsdom, so the last one that is found is the current one. */
    const isPage = place.root.nodeType === 9;
    expect(onActiveChange).toHaveBeenLastCalledWith(isPage ? "inside" : "outside");

    fireEvent.click(inside().getByRole("link", { name: "Inside" }));
    /* A link to an id does not look into a shadow root, and in a page the browser goes there itself. */
    expect(scrollTo).toHaveBeenCalledTimes(isPage ? 0 : 1);
  });

  it("does not take a letter typed in a field for a shortcut", () => {
    const run = vi.fn();
    function Shortcut() {
      useHotkey("k", run);
      return <input aria-label="Name" />;
    }
    show(<Shortcut />);
    fireEvent.keyDown(inside().getByRole("textbox"), { key: "k", composed: true });

    expect(run).not.toHaveBeenCalled();
  });
});

function Details() {
  const anchor = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button ref={anchor} onClick={() => setOpen(!open)}>
        Details
      </Button>
      <Popover anchor={anchor} open={open} onOpenChange={setOpen} title="Details">
        Ships on Monday
      </Popover>
    </>
  );
}

function Actions() {
  const anchor = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button ref={anchor} onClick={() => setOpen(!open)}>
        Actions
      </Button>
      <Menu
        label="Actions"
        anchor={anchor}
        open={open}
        onOpenChange={setOpen}
        items={[
          { id: "copy", label: "Copy" },
          { id: "move", label: "Move" },
        ]}
      />
    </>
  );
}

describe("container", () => {
  it("draws no surface until the container is there", () => {
    const { rerender, container } = render(
      <UIReloadConfigProvider container={null}>
        <Dialog open>
          <DialogTitle>Hello</DialogTitle>
        </Dialog>
      </UIReloadConfigProvider>
    );
    expect(document.querySelector("[role=dialog]")).toBeNull();

    rerender(
      <UIReloadConfigProvider container={container}>
        <Dialog open>
          <DialogTitle>Hello</DialogTitle>
        </Dialog>
      </UIReloadConfigProvider>
    );
    expect(container.querySelector("[role=dialog]")).not.toBeNull();
  });

  it("takes a function, and lets a provider further in leave it as it is", () => {
    const home = document.body.appendChild(document.createElement("section"));
    render(
      <UIReloadConfigProvider container={() => home}>
        <UIReloadConfigProvider locale="de">
          <Dialog open>
            <DialogTitle>Hallo</DialogTitle>
          </Dialog>
        </UIReloadConfigProvider>
      </UIReloadConfigProvider>
    );

    expect(within(home).getByRole("dialog", { name: "Hallo" })).toBeTruthy();
    home.remove();
  });

  /** An app that makes its container itself, as most do: a ref, and a function that is new on every render. */
  function Own({ children }: { children: ReactNode }) {
    const home = useRef<HTMLElement | null>(null);
    return (
      <UIReloadConfigProvider container={() => home.current}>
        {children}
        <section ref={home} />
      </UIReloadConfigProvider>
    );
  }

  it("draws what was open from the start once the container is there, and locks the page then", () => {
    const { container, unmount } = render(
      <Own>
        <Dialog open>
          <DialogTitle>Hello</DialogTitle>
        </Dialog>
      </Own>
    );

    expect(container.querySelector("section [role=dialog]")).not.toBeNull();
    expect(document.documentElement.style.overflow).toBe("hidden");
    unmount();
    expect(document.documentElement.style.overflow).toBe("");
  });

  it("looks again after the page has changed, for a container that came late", () => {
    const home: { current: HTMLElement | null } = { current: null };
    const find = () => home.current;
    const dialog = (
      <Dialog open>
        <DialogTitle>Hello</DialogTitle>
      </Dialog>
    );
    const app = (ready: boolean) => (
      <>
        <UIReloadConfigProvider container={find}>{dialog}</UIReloadConfigProvider>
        {ready ? <section ref={(node) => void (home.current = node)} /> : null}
      </>
    );
    const { container, rerender } = render(app(false));
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(document.documentElement.style.overflow).toBe("");

    rerender(app(true));
    expect(container.querySelector("section [role=dialog]")).not.toBeNull();
    expect(document.documentElement.style.overflow).toBe("hidden");
  });

  it("does not lock the page for a dialog that has nowhere to go", () => {
    render(
      <UIReloadConfigProvider container={() => null}>
        <Dialog open>
          <DialogTitle>Hello</DialogTitle>
        </Dialog>
      </UIReloadConfigProvider>
    );

    expect(document.querySelector("[role=dialog]")).toBeNull();
    expect(document.documentElement.style.overflow).toBe("");
  });

  it("gives the focus back after the page was drawn again with a new function", () => {
    function App() {
      const [open, setOpen] = useState(false);
      const [count, setCount] = useState(0);
      return (
        <Own key="own">
          <Button onClick={() => setOpen(true)}>Edit</Button>
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTitle>Edit the order</DialogTitle>
            <DialogContent>
              <Button onClick={() => setCount(count + 1)}>More: {count}</Button>
            </DialogContent>
          </Dialog>
        </Own>
      );
    }
    render(<App />);
    const edit = screen.getByRole("button", { name: "Edit" });
    edit.focus();
    fireEvent.click(edit);
    fireEvent.click(screen.getByRole("button", { name: "More: 0" }));
    expect(screen.getByRole("button", { name: "More: 1" })).toBeTruthy();

    fireEvent.keyDown(document.activeElement as Element, { key: "Escape" });
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(document.activeElement).toBe(edit);
  });

  it("starts a shortcut once, however often the page is drawn", () => {
    const listen = vi.spyOn(document, "addEventListener");
    function Keys() {
      useHotkey("mod+k", () => undefined);
      return null;
    }
    const app = (count: number) => (
      <Own>
        <p>{count}</p>
        <Keys />
      </Own>
    );
    const { rerender } = render(app(0));
    const before = listen.mock.calls.filter(([name]) => name === "keydown").length;
    rerender(app(1));
    rerender(app(2));

    expect(listen.mock.calls.filter(([name]) => name === "keydown")).toHaveLength(before);
    listen.mockRestore();
  });

  it("leaves the scheme of the page alone while the container is not there", () => {
    const scheme = () => document.documentElement.dataset["uirScheme"];
    document.documentElement.dataset["uirScheme"] = "light";
    window.localStorage.setItem("uireload-color-scheme", "dark");
    const host = document.body.appendChild(document.createElement("div"));
    const root = host.attachShadow({ mode: "open" });
    let pick: ReturnType<typeof useColorScheme>["setPreference"] = () => undefined;
    function Scheme() {
      pick = useColorScheme().setPreference;
      return null;
    }
    const app = (home: ShadowRoot | null) => (
      <UIReloadConfigProvider container={() => home}>
        <Scheme />
      </UIReloadConfigProvider>
    );

    const { rerender } = render(app(null));
    expect(scheme()).toBe("light");
    act(() => pick("high-contrast"));
    expect(scheme()).toBe("light");

    rerender(app(root));
    expect(host.dataset["uirScheme"]).toBe("high-contrast");
    expect(scheme()).toBe("light");

    window.localStorage.clear();
    delete document.documentElement.dataset["uirScheme"];
    host.remove();
  });

  it("puts what components and the app announce into the container", () => {
    vi.useFakeTimers();
    const home = document.body.appendChild(document.createElement("section"));
    const { rerender } = render(
      <UIReloadConfigProvider container={home}>
        <LoadingOverlay loading={false} delay={0} />
      </UIReloadConfigProvider>
    );
    rerender(
      <UIReloadConfigProvider container={home}>
        <LoadingOverlay loading delay={0} label="Loading orders" />
      </UIReloadConfigProvider>
    );
    announce("Saved", { container: home });
    act(() => void vi.advanceTimersByTime(500));

    const said = home.querySelector("[data-uir-announcer]");
    expect(said).toHaveTextContent("Loading orders");
    expect(said).toHaveTextContent("Saved");
    expect(document.querySelector("body > [data-uir-announcer]")).toBeNull();
    home.remove();
    vi.useRealTimers();
  });

  it("hides the region for announcements without a stylesheet", () => {
    announce("Saved");

    const region = document.querySelector<HTMLElement>("body > [aria-live]");
    expect(region?.style.position).toBe("absolute");
    region?.remove();
  });
});
