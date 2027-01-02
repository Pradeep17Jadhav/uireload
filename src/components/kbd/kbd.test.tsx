import { render, screen } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";

import { UIReloadConfigProvider } from "uireload";
import { Kbd } from "uireload/components/kbd";

const onMac = (): void => {
  vi.spyOn(navigator, "platform", "get").mockReturnValue("MacIntel");
};
const keysOf = (container: Element): string[] =>
  [...container.querySelectorAll(".uir-kbd__key")].map(
    (key) => key.querySelector("[aria-hidden]")?.textContent ?? key.textContent ?? ""
  );

afterEach(() => vi.restoreAllMocks());

describe("Kbd", () => {
  it("writes the keys of a shortcut for the keyboard of the reader", () => {
    const { container, unmount } = render(<Kbd keys="mod+shift+k" />);
    expect(keysOf(container)).toEqual(["Ctrl", "Shift", "K"]);
    unmount();

    onMac();
    const mac = render(<Kbd keys="mod+shift+alt+k" />);
    expect(keysOf(mac.container)).toEqual(["⌘", "⇧", "⌥", "K"]);
  });

  it.each([
    ["ctrl++", ["Ctrl", "+"]],
    ["+", ["+"]],
    ["?", ["?"]],
    ["escape", ["Esc"]],
    ["f12", ["F12"]],
    ["ArrowUp", ["↑"]],
    ["meta + Tab", ["Win", "Tab"]],
  ])("writes %s", (keys, shown) => {
    expect(keysOf(render(<Kbd keys={keys} />).container)).toEqual(shown);
  });

  it("gives a sign its name for a screen reader, in the language of the app", () => {
    onMac();
    render(
      <UIReloadConfigProvider messages={{ "kbd.command": "Befehl" }}>
        <Kbd keys="mod+enter" data-testid="keys" />
      </UIReloadConfigProvider>
    );
    expect(screen.getByText("⌘")).toHaveAttribute("aria-hidden", "true");
    expect(screen.getByText("Befehl")).toHaveClass("uir-visually-hidden");
    expect(screen.getByText("Enter")).toHaveClass("uir-visually-hidden");
  });

  it("writes Ctrl on a server, where nobody knows the keyboard", () => {
    onMac();
    expect(renderToString(<Kbd keys="mod+k" />)).toContain(">Ctrl<");
  });

  it("shows one key as it is, and passes the rest to the root", () => {
    const ref = { current: null as HTMLElement | null };
    render(
      <Kbd ref={ref} size="lg" className="mine" classNames={{ key: "cap" }} title="Help" id="k">
        F1
      </Kbd>
    );
    expect(screen.getByText("F1")).toHaveClass("uir-kbd__key", "cap");
    expect(ref.current).toHaveClass("uir-kbd", "mine");
    expect(ref.current).toHaveAttribute("data-size", "lg");
    expect(ref.current).toHaveAttribute("title", "Help");
    expect(ref.current?.tagName).toBe("KBD");
  });
});
