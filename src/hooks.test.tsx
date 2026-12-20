import { renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  down,
  up,
  useBreakpoint,
  useMediaQuery,
  usePrefersDark,
  usePrefersReducedMotion,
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
