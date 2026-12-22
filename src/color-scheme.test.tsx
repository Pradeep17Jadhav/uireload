import { act, render, renderHook, screen } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { hydrateRoot } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { useColorScheme } from "./color-scheme";
import { colorSchemeScript, COLOR_SCHEME_STORAGE_KEY } from "./color-scheme-script";

const root = document.documentElement;
const pinned = (): string | null => root.getAttribute("data-uir-scheme");

/** Runs the script the way a browser would run it from `<head>`. */
function run(source: string): void {
  // Indirect, so it runs in the global scope as an inline script does.
  (0, eval)(source);
}

beforeEach(() => {
  localStorage.clear();
  root.removeAttribute("data-uir-scheme");
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe("useColorScheme", () => {
  it("follows the system until the user chooses", () => {
    const { result } = renderHook(() => useColorScheme());
    expect(result.current.preference).toBe("system");
    expect(result.current.scheme).toBe("light");
    expect(pinned()).toBeNull();
  });

  it("applies and saves a choice, and hands back to the system", () => {
    const { result } = renderHook(() => useColorScheme());

    act(() => result.current.setPreference("dark"));
    expect(result.current).toMatchObject({ preference: "dark", scheme: "dark" });
    expect(pinned()).toBe("dark");
    expect(localStorage.getItem(COLOR_SCHEME_STORAGE_KEY)).toBe("dark");

    act(() => result.current.setPreference("system"));
    expect(result.current.preference).toBe("system");
    expect(pinned()).toBeNull();
  });

  it("applies a saved choice on mount, and ignores a value it does not know", () => {
    localStorage.setItem("a", "high-contrast");
    localStorage.setItem("b", "sepia");
    const first = renderHook(() => useColorScheme({ storageKey: "a" }));
    expect(first.result.current.scheme).toBe("high-contrast");
    expect(pinned()).toBe("high-contrast");
    first.unmount();

    const second = renderHook(() => useColorScheme({ storageKey: "b" }));
    expect(second.result.current.preference).toBe("system");
    expect(pinned()).toBeNull();
  });

  it("keeps every user of the hook in step, and follows another tab", () => {
    const one = renderHook(() => useColorScheme());
    const two = renderHook(() => useColorScheme());

    act(() => one.result.current.setPreference("dark"));
    expect(two.result.current.preference).toBe("dark");

    act(() => {
      localStorage.setItem(COLOR_SCHEME_STORAGE_KEY, "light");
      window.dispatchEvent(new StorageEvent("storage", { key: COLOR_SCHEME_STORAGE_KEY }));
    });
    expect(one.result.current.preference).toBe("light");
    expect(pinned()).toBe("light");
  });

  it("still works for the visit when storage is blocked", () => {
    const { result } = renderHook(() => useColorScheme({ storageKey: "blocked" }));
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("denied");
    });
    act(() => result.current.setPreference("dark"));
    expect(result.current.preference).toBe("dark");
    expect(pinned()).toBe("dark");
  });

  it("hydrates without a mismatch and never drops the attribute the script set", async () => {
    function Probe() {
      return <output>{useColorScheme().preference}</output>;
    }
    localStorage.setItem(COLOR_SCHEME_STORAGE_KEY, "dark");
    const html = renderToString(<Probe />);
    expect(html).toContain("system");

    run(colorSchemeScript());
    const removed = vi.spyOn(root, "removeAttribute");
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    const host = document.createElement("div");
    host.innerHTML = html;
    document.body.append(host);
    let app: ReturnType<typeof hydrateRoot> | undefined;
    await act(() => {
      app = hydrateRoot(host, <Probe />);
      return Promise.resolve();
    });

    expect(host).toHaveTextContent("dark");
    expect(pinned()).toBe("dark");
    expect(removed).not.toHaveBeenCalled();
    expect(error).not.toHaveBeenCalled();
    act(() => app?.unmount());
    host.remove();
  });

  it("drives a switch", () => {
    function Switcher() {
      const { preference, setPreference } = useColorScheme();
      return <button onClick={() => setPreference("dark")}>{preference}</button>;
    }
    render(<Switcher />);
    act(() => screen.getByRole("button").click());
    expect(screen.getByRole("button")).toHaveTextContent("dark");
  });
});

describe("colorSchemeScript", () => {
  it("pins a saved scheme, and leaves the page alone otherwise", () => {
    run(colorSchemeScript());
    expect(pinned()).toBeNull();

    localStorage.setItem(COLOR_SCHEME_STORAGE_KEY, "system");
    run(colorSchemeScript());
    expect(pinned()).toBeNull();

    localStorage.setItem("mine", "dark");
    run(colorSchemeScript({ storageKey: "mine" }));
    expect(pinned()).toBe("dark");
  });

  it("cannot be closed early by its key", () => {
    const key = "</script><script>alert(1)</script>";
    expect(colorSchemeScript({ storageKey: key })).not.toContain("<");
    localStorage.setItem(key, "dark");
    run(colorSchemeScript({ storageKey: key }));
    expect(pinned()).toBe("dark");
  });
});
