import { act, fireEvent, renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  down,
  up,
  useBreakpoint,
  useClickAway,
  useClipboard,
  useCountdown,
  useDebouncedValue,
  useElementSize,
  useHotkey,
  useInterval,
  useInView,
  useMediaQuery,
  usePrefersDark,
  usePrefersReducedMotion,
  useStoredState,
} from "./hooks";
import { BREAKPOINTS, breakpointQuery } from "./foundations";

function mockMatchMedia(width: number, extra: Record<string, boolean> = {}): void {
  vi.stubGlobal(
    "matchMedia",
    vi.fn((query: string) => {
      const min = /min-width:\s*([\d.]+)px/.exec(query);
      const max = /max-width:\s*([\d.]+)px/.exec(query);
      const matches =
        extra[query] ??
        (min !== null ? width >= Number(min[1]) : max !== null ? width <= Number(max[1]) : false);
      return {
        matches,
        media: query,
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        addListener: vi.fn(),
        removeListener: vi.fn(),
      };
    })
  );
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("breakpoints", () => {
  it("matches the common layout grid", () => {
    expect(BREAKPOINTS).toEqual({ xs: 0, sm: 600, md: 900, lg: 1200, xl: 1536 });
    expect(breakpointQuery("md")).toBe("(min-width: 900px)");
    expect(up("lg")).toBe("(min-width: 1200px)");
    expect(down("md")).toBe("(max-width: 899.95px)");
  });
});

describe("useMediaQuery", () => {
  it("accepts a query with a leading @media", () => {
    mockMatchMedia(1000);
    const { result } = renderHook(() => useMediaQuery("@media (min-width: 900px)"));
    expect(result.current).toBe(true);
  });

  it("reports the OS preferences", () => {
    mockMatchMedia(400, {
      "(prefers-color-scheme: dark)": true,
      "(prefers-reduced-motion: reduce)": false,
    });
    expect(renderHook(() => usePrefersDark()).result.current).toBe(true);
    expect(renderHook(() => usePrefersReducedMotion()).result.current).toBe(false);
  });
});

describe("useBreakpoint", () => {
  it.each([
    [320, "xs"],
    [700, "sm"],
    [1000, "md"],
    [1300, "lg"],
    [1700, "xl"],
  ] as const)("at %ipx is %s", (width, expected) => {
    mockMatchMedia(width);
    expect(renderHook(() => useBreakpoint()).result.current).toBe(expected);
  });
});

describe("useClipboard", () => {
  it("copies, says so for a moment, and reports a failure", async () => {
    vi.useFakeTimers();
    const writeText = vi.fn().mockResolvedValue(undefined);
    vi.stubGlobal("navigator", { ...navigator, clipboard: { writeText } });
    const onError = vi.fn();
    const { result } = renderHook(() => useClipboard({ timeout: 500, onError }));
    await act(async () => {
      expect(await result.current.copy("hi")).toBe(true);
    });
    expect(result.current.copied).toBe(true);
    act(() => {
      vi.advanceTimersByTime(500);
    });
    expect(result.current.copied).toBe(false);

    writeText.mockRejectedValueOnce(new Error("no"));
    await act(async () => {
      expect(await result.current.copy("hi")).toBe(false);
    });
    expect(result.current.error).toEqual(new Error("no"));
    expect(onError).toHaveBeenCalledTimes(1);
    vi.useRealTimers();
  });
});

describe("useCountdown", () => {
  afterEach(() => vi.useRealTimers());

  it("counts down, finishes once and starts over", () => {
    vi.useFakeTimers();
    const onFinish = vi.fn();
    const { result } = renderHook(() => useCountdown({ seconds: 2, onFinish }));
    expect(result.current.seconds).toBe(2);
    act(() => {
      vi.advanceTimersByTime(1000);
    });
    expect(result.current.seconds).toBe(1);
    expect(result.current.finished).toBe(false);
    act(() => {
      vi.advanceTimersByTime(5000);
    });
    expect(result.current).toMatchObject({ seconds: 0, finished: true });
    expect(onFinish).toHaveBeenCalledTimes(1);
    act(() => result.current.restart());
    expect(result.current).toMatchObject({ seconds: 2, finished: false });
  });

  it("holds the time while it is stopped", () => {
    vi.useFakeTimers();
    const { result, rerender } = renderHook(
      ({ running }) => useCountdown({ seconds: 10, running }),
      { initialProps: { running: true } }
    );
    act(() => {
      vi.advanceTimersByTime(3000);
    });
    rerender({ running: false });
    act(() => {
      vi.advanceTimersByTime(60_000);
    });
    expect(result.current.seconds).toBe(7);
    rerender({ running: true });
    act(() => {
      vi.advanceTimersByTime(2000);
    });
    expect(result.current.seconds).toBe(5);
  });

  it("splits the time until a moment, and counts up from one", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-01-01T00:00:00Z"));
    const { result } = renderHook(() => useCountdown({ to: "2026-01-02T03:04:05Z" }));
    expect(result.current).toMatchObject({ days: 1, hours: 3, minutes: 4, seconds: 5 });
    const up = renderHook(() => useCountdown({ to: "2025-12-31T23:59:00Z", direction: "up" }));
    act(() => {
      vi.advanceTimersByTime(5000);
    });
    expect(up.result.current).toMatchObject({ minutes: 1, seconds: 5, finished: false });
  });
});

describe("useDebouncedValue and useInterval", () => {
  it("waits for a value to settle", () => {
    vi.useFakeTimers();
    const { result, rerender } = renderHook(({ value }) => useDebouncedValue(value, 100), {
      initialProps: { value: "a" },
    });
    rerender({ value: "b" });
    act(() => {
      vi.advanceTimersByTime(60);
    });
    rerender({ value: "c" });
    act(() => {
      vi.advanceTimersByTime(60);
    });
    expect(result.current).toBe("a");
    act(() => {
      vi.advanceTimersByTime(40);
    });
    expect(result.current).toBe("c");
    vi.useRealTimers();
  });

  it("calls the latest callback, and stops with null", () => {
    vi.useFakeTimers();
    const first = vi.fn();
    const second = vi.fn();
    const { rerender } = renderHook(
      ({ call, delay }: { call: () => void; delay: number | null }) => useInterval(call, delay),
      { initialProps: { call: first, delay: 100 as number | null } }
    );
    rerender({ call: second, delay: 100 });
    vi.advanceTimersByTime(200);
    rerender({ call: second, delay: null });
    vi.advanceTimersByTime(200);
    expect(first).not.toHaveBeenCalled();
    expect(second).toHaveBeenCalledTimes(2);
    vi.useRealTimers();
  });
});

describe("useClickAway", () => {
  it("answers presses outside every one of its elements", () => {
    const [a, b, c] = [0, 1, 2].map(() => document.body.appendChild(document.createElement("p")));
    const onAway = vi.fn();
    const refs = [{ current: a! }, { current: b! }];
    const { rerender } = renderHook(({ enabled }) => useClickAway(refs, onAway, { enabled }), {
      initialProps: { enabled: true },
    });
    fireEvent.pointerDown(a!);
    fireEvent.pointerDown(b!);
    expect(onAway).not.toHaveBeenCalled();
    fireEvent.pointerDown(c!);
    expect(onAway).toHaveBeenCalledTimes(1);
    rerender({ enabled: false });
    fireEvent.pointerDown(c!);
    expect(onAway).toHaveBeenCalledTimes(1);
  });
});

describe("useHotkey", () => {
  it("needs exactly its keys, and leaves typing alone", () => {
    const find = vi.fn();
    const help = vi.fn();
    renderHook(() => {
      useHotkey("mod+k", find);
      useHotkey("?", help);
    });
    fireEvent.keyDown(document.body, { key: "k" });
    fireEvent.keyDown(document.body, { key: "k", ctrlKey: true, shiftKey: true });
    expect(find).not.toHaveBeenCalled();
    const field = document.body.appendChild(document.createElement("input"));
    expect(fireEvent.keyDown(field, { key: "K", ctrlKey: true })).toBe(false);
    expect(find).toHaveBeenCalledTimes(1);
    fireEvent.keyDown(field, { key: "?", shiftKey: true });
    expect(help).not.toHaveBeenCalled();
    fireEvent.keyDown(document.body, { key: "?", shiftKey: true });
    expect(help).toHaveBeenCalledTimes(1);
  });
});

describe("useStoredState", () => {
  it("remembers, follows other tabs, and forgets", () => {
    const { result, unmount } = renderHook(() => useStoredState("test", { open: false }));
    act(() => result.current[1]((now) => ({ open: !now.open })));
    expect(localStorage.getItem("test")).toBe('{"open":true}');
    unmount();
    const again = renderHook(() => useStoredState("test", { open: false }));
    expect(again.result.current[0]).toEqual({ open: true });
    act(() => {
      window.dispatchEvent(
        new StorageEvent("storage", {
          key: "test",
          newValue: '{"open":false}',
          storageArea: localStorage,
        })
      );
    });
    expect(again.result.current[0]).toEqual({ open: false });
    act(() => again.result.current[2]());
    expect(localStorage.getItem("test")).toBeNull();
  });
});

describe("useElementSize and useInView", () => {
  it("measures an element, and says when it is on the screen", () => {
    const node = document.createElement("div");
    Object.defineProperty(node, "clientWidth", { value: 120 });
    Object.defineProperty(node, "clientHeight", { value: 40 });
    const { result } = renderHook(() => useElementSize({ current: node }));
    expect(result.current).toEqual({ width: 120, height: 40 });

    let report: (entries: { isIntersecting: boolean }[]) => void = () => undefined;
    const disconnect = vi.fn();
    vi.stubGlobal(
      "IntersectionObserver",
      class {
        constructor(callback: typeof report) {
          report = callback;
        }
        observe = vi.fn();
        disconnect = disconnect;
      }
    );
    const ref = { current: node };
    const view = renderHook(() => useInView(ref, { once: true }));
    expect(view.result.current).toBe(false);
    act(() => report([{ isIntersecting: true }]));
    expect(view.result.current).toBe(true);
    expect(disconnect).toHaveBeenCalled();
  });
});
