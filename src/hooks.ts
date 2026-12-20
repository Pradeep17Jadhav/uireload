/**
 * Public hooks.
 *
 * All of them are SSR safe: they return a stable default during render and on the server,
 * and sync to the real value in a layout effect, so server and client markup always match.
 */

import { BREAKPOINT_KEYS, BREAKPOINTS, breakpointQuery } from "./foundations";
import type { Breakpoint } from "./foundations";
import { useMediaQuery as useMediaQueryInternal } from "./internal/use-media-query";

export interface UseMediaQueryOptions {
  /**
   * What to return before the query has been evaluated: on the server and on the first client
   * render. Pick the value most users will end up with to minimise layout shift.
   *
   * @default false
   */
  defaultMatches?: boolean | undefined;
}

/**
 * Whether a media query matches, kept in sync as it changes.
 *
 * Accepts the query with or without a leading `@media`, so a query copied from a stylesheet
 * works as written.
 *
 * ```ts
 * const wide = useMediaQuery("(min-width: 900px)");
 * const wide = useMediaQuery(up("md"));
 * ```
 */
export function useMediaQuery(query: string, options: UseMediaQueryOptions = {}): boolean {
  return useMediaQueryInternal(query.replace(/^\s*@media\s*/i, ""), options.defaultMatches);
}

/** `(min-width: …)` for a breakpoint: `useMediaQuery(up("md"))`. */
export function up(breakpoint: Breakpoint): string {
  return breakpointQuery(breakpoint);
}

/** `(max-width: …)` just below a breakpoint: `useMediaQuery(down("md"))` is "narrower than md". */
export function down(breakpoint: Breakpoint): string {
  return `(max-width: ${BREAKPOINTS[breakpoint] - 0.05}px)`;
}

/** Whether the operating system asks for a dark colour scheme. */
export function usePrefersDark(options: UseMediaQueryOptions = {}): boolean {
  return useMediaQuery("(prefers-color-scheme: dark)", options);
}

/** Whether the operating system asks for reduced motion. */
export function usePrefersReducedMotion(options: UseMediaQueryOptions = {}): boolean {
  return useMediaQuery("(prefers-reduced-motion: reduce)", options);
}

/**
 * The widest breakpoint the viewport currently reaches: `"xs"` … `"xl"`.
 *
 * Returns `defaultBreakpoint` on the server and during the first client render.
 */
export function useBreakpoint(defaultBreakpoint: Breakpoint = "xs"): Breakpoint {
  const fallback = BREAKPOINTS[defaultBreakpoint];
  // One subscription per tier keeps every hook call unconditional, which the rules of hooks need.
  const sm = useMediaQuery(up("sm"), { defaultMatches: fallback >= BREAKPOINTS.sm });
  const md = useMediaQuery(up("md"), { defaultMatches: fallback >= BREAKPOINTS.md });
  const lg = useMediaQuery(up("lg"), { defaultMatches: fallback >= BREAKPOINTS.lg });
  const xl = useMediaQuery(up("xl"), { defaultMatches: fallback >= BREAKPOINTS.xl });
  const reached = [true, sm, md, lg, xl];
  let current: Breakpoint = "xs";
  BREAKPOINT_KEYS.forEach((key, index) => {
    if (reached[index]) current = key;
  });
  return current;
}
