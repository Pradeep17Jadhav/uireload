/**
 * Public hooks.
 *
 * All of them are SSR safe: they return a stable default during render and on the server,
 * and sync to the real value in a layout effect, so server and client markup always match.
 */

import { useCallback, useEffect, useRef, useState, type RefObject } from "react";
import { useSurfaceDocument } from "./internal/surface";
import { documentOf, focusedElement, isFocusable, targetOf } from "./internal/dom";
import { BREAKPOINT_KEYS, BREAKPOINTS, breakpointQuery } from "./foundations";
import type { Breakpoint } from "./foundations";
import { isInField, matchesHotkey, parseHotkey } from "./internal/keys";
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

/* ------------------------------------------------------------- clipboard --- */

/** Settings of `useClipboard`. */
export interface UseClipboardOptions {
  /** How long `copied` stays true, in milliseconds. @default 2000 */
  timeout?: number | undefined;
  onCopy?: ((text: string) => void) | undefined;
  onError?: ((error: unknown) => void) | undefined;
}

export interface UseClipboardResult {
  /** Copies the text, and tells whether it worked. */
  copy: (text: string) => Promise<boolean>;
  /** True for a moment after copying. */
  copied: boolean;
  /** Why the last try failed, or `null`. */
  error: unknown;
  /** Puts `copied` and `error` back at once. */
  reset: () => void;
}

/** The way for a page with no secure origin, where there is no clipboard to write to. */
function copyBySelection(text: string): void {
  const from = focusedElement();
  /* Inside the surface in use, or its focus trap would take the focus back before the copy. */
  const host = from?.closest("[role=dialog], [role=alertdialog], dialog") ?? document.body;
  const field = document.createElement("textarea");
  field.value = text;
  field.readOnly = true;
  field.style.position = "fixed";
  field.style.opacity = "0";
  host.append(field);
  field.select();
  const done = document.execCommand("copy");
  field.remove();
  if (isFocusable(from)) from.focus({ preventScroll: true });
  if (!done) throw new Error("The browser did not copy the text.");
}

/**
 * Copies text to the clipboard, and says for a moment that it did.
 *
 * ```tsx
 * const { copy, copied } = useClipboard();
 * <Button onClick={() => copy(link)}>{copied ? "Copied" : "Copy link"}</Button>;
 * ```
 */
export function useClipboard({
  timeout = 2000,
  onCopy,
  onError,
}: UseClipboardOptions = {}): UseClipboardResult {
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<unknown>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const latest = useRef({ timeout, onCopy, onError });
  latest.current = { timeout, onCopy, onError };
  const mounted = useRef(false);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      clearTimeout(timer.current);
    };
  }, []);

  const copy = useCallback(async (text: string): Promise<boolean> => {
    try {
      if (typeof navigator !== "undefined" && navigator.clipboard?.writeText !== undefined) {
        await navigator.clipboard.writeText(text);
      } else {
        copyBySelection(text);
      }
    } catch (reason) {
      clearTimeout(timer.current);
      setCopied(false);
      setError(reason);
      latest.current.onError?.(reason);
      return false;
    }
    setError(null);
    setCopied(true);
    /* Here and not before the wait: another copy may have started a timer meanwhile. */
    clearTimeout(timer.current);
    if (mounted.current) {
      timer.current = setTimeout(() => setCopied(false), latest.current.timeout);
    }
    latest.current.onCopy?.(text);
    return true;
  }, []);
  const reset = useCallback(() => {
    clearTimeout(timer.current);
    setCopied(false);
    setError(null);
  }, []);

  return { copy, copied, error, reset };
}

/* ------------------------------------------------------------------ time --- */

/** Calls `callback` every `delay` milliseconds, always the latest one. `null` stops it. */
export function useInterval(callback: () => void, delay: number | null): void {
  const latest = useRef(callback);
  latest.current = callback;
  useEffect(() => {
    if (delay === null) return;
    const timer = setInterval(() => latest.current(), delay);
    return () => clearInterval(timer);
  }, [delay]);
}

/** Settings of `useCountdown`. */
export interface UseCountdownOptions {
  /** The moment to count to. */
  to?: Date | number | string | undefined;
  /** How long to count, in seconds, from the moment it starts. Used when `to` is not given. */
  seconds?: number | undefined;
  /** Counts the time since `to`, or since it started, instead of the time left. @default "down" */
  direction?: "down" | "up" | undefined;
  /** Whether it runs. Turning it off holds the time where it is. @default true */
  running?: boolean | undefined;
  /** How often it looks at the clock, in milliseconds. @default 1000 */
  interval?: number | undefined;
  /** Called once, when no time is left. */
  onFinish?: (() => void) | undefined;
}

export interface UseCountdownResult {
  /** Milliseconds left, or passed. `null` on the server and before the first look at the clock. */
  time: number | null;
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  /** No time is left. */
  finished: boolean;
  /** Starts `seconds` over. */
  restart: () => void;
}

const SECOND = 1000;
const MINUTE = 60 * SECOND;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

/**
 * The time left until a moment, in days, hours, minutes and seconds.
 *
 * It reads the clock each time rather than counting its own ticks, so a tab that slept is right again as
 * soon as it wakes.
 */
export function useCountdown({
  to,
  seconds = 0,
  direction = "down",
  running = true,
  interval = SECOND,
  onFinish,
}: UseCountdownOptions): UseCountdownResult {
  const target = to === undefined ? undefined : new Date(to).getTime();
  const [time, setTime] = useState<number | null>(null);
  const [round, setRound] = useState(0);
  const latest = useRef(onFinish);
  latest.current = onFinish;
  /** What was on the clock when it was stopped, so that a length of time goes on from there. */
  const held = useRef<number | null>(null);

  useEffect(() => {
    held.current = null;
  }, [target, seconds, direction, round]);

  useEffect(() => {
    if (target !== undefined && Number.isNaN(target)) return;
    const begun = Date.now();
    const first = held.current ?? (direction === "down" ? seconds * SECOND : 0);
    const read = (): number => {
      const now = Date.now();
      if (target !== undefined) {
        return Math.max(0, direction === "down" ? target - now : now - target);
      }
      return Math.max(0, direction === "down" ? first - (now - begun) : first + (now - begun));
    };
    let timer: ReturnType<typeof setTimeout> | undefined;
    const started = read();
    setTime(started);
    held.current = started;
    if (!running || (direction === "down" && started === 0)) return;
    const tick = (): void => {
      const now = read();
      setTime(now);
      held.current = now;
      if (direction === "down" && now === 0) {
        latest.current?.();
        return;
      }
      /* To the next whole step of the display, so that it does not skip one when a timer is late. */
      const rest = direction === "down" ? now % interval : interval - (now % interval);
      timer = setTimeout(tick, rest === 0 ? interval : rest);
    };
    const rest = direction === "down" ? started % interval : interval - (started % interval);
    timer = setTimeout(tick, rest === 0 ? interval : rest);
    return () => {
      held.current = read();
      clearTimeout(timer);
    };
  }, [target, seconds, direction, running, interval, round]);

  const restart = useCallback(() => setRound((now) => now + 1), []);
  /* Down is rounded up, so that ten seconds start at 10 and end when 0 shows. */
  const shown =
    time === null
      ? 0
      : interval >= SECOND
        ? (direction === "down" ? Math.ceil(time / SECOND) : Math.floor(time / SECOND)) * SECOND
        : time;
  return {
    time,
    days: Math.floor(shown / DAY),
    hours: Math.floor((shown % DAY) / HOUR),
    minutes: Math.floor((shown % HOUR) / MINUTE),
    seconds: Math.floor((shown % MINUTE) / SECOND),
    finished: direction === "down" && time === 0,
    restart,
  };
}

/** The value as it was once it stopped changing for `delay` milliseconds. For a search as you type. */
export function useDebouncedValue<T>(value: T, delay = 300): T {
  const [settled, setSettled] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setSettled(() => value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);
  return settled;
}

/* ------------------------------------------------------------ the page --- */

/** Settings of `useClickAway`. */
export interface UseClickAwayOptions {
  /** @default true */
  enabled?: boolean | undefined;
  /** Counts focus that moves out as well. @default false */
  focus?: boolean | undefined;
}

/**
 * Calls `onAway` when someone presses outside the element. Several refs count as one.
 *
 * What React draws elsewhere for this part of the tree, such as a menu it opened, counts as outside: add
 * its ref.
 */
export function useClickAway(
  refs: RefObject<Element | null> | readonly RefObject<Element | null>[],
  onAway: (event: PointerEvent | FocusEvent) => void,
  { enabled = true, focus = false }: UseClickAwayOptions = {}
): void {
  const latest = useRef({ refs, onAway });
  latest.current = { refs, onAway };
  useEffect(() => {
    if (!enabled) return;
    const handle = (event: PointerEvent | FocusEvent): void => {
      const { refs: now, onAway: call } = latest.current;
      const list = "current" in now ? [now] : now;
      /* The path, because what was pressed may be gone from the page by now. */
      const path = event.composedPath();
      if (list.some((ref) => ref.current !== null && path.includes(ref.current))) return;
      call(event);
    };
    const first = latest.current.refs;
    const doc = documentOf(("current" in first ? first : first[0])?.current);
    doc.addEventListener("pointerdown", handle, true);
    if (focus) doc.addEventListener("focusin", handle);
    return () => {
      doc.removeEventListener("pointerdown", handle, true);
      doc.removeEventListener("focusin", handle);
    };
  }, [enabled, focus]);
}

/** The size of an element without its border, in pixels, kept up to date. Zero until it is measured. */
export function useElementSize(ref: RefObject<Element | null>): { width: number; height: number } {
  const [size, setSize] = useState({ width: 0, height: 0 });
  useEffect(() => {
    const node = ref.current;
    if (node === null) return;
    const read = (): void => {
      const width = node.clientWidth;
      const height = node.clientHeight;
      setSize((now) => (now.width === width && now.height === height ? now : { width, height }));
    };
    read();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(read);
    observer.observe(node);
    return () => observer.disconnect();
  }, [ref]);
  return size;
}

/** Settings of `useInView`. */
export interface UseInViewOptions {
  /** How much has to be in view, from 0 to 1. @default 0 */
  amount?: number | undefined;
  /** Grows or shrinks the view, as in CSS: `"200px 0px"`. */
  margin?: string | undefined;
  /** Stays true once it has been seen. @default false */
  once?: boolean | undefined;
  /** Whether to look. Set it once the element is there, when it is not always. @default true */
  enabled?: boolean | undefined;
}

/**
 * Whether an element is on the screen. For showing something as it is scrolled to, or loading more.
 *
 * It is `false` on a server. Render text that a search engine should find either way, and use this for how it comes in.
 */
export function useInView(
  ref: RefObject<Element | null>,
  { amount = 0, margin, once = false, enabled = true }: UseInViewOptions = {}
): boolean {
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const node = ref.current;
    if (!enabled || node === null) return;
    if (typeof IntersectionObserver === "undefined") {
      setInView(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        const seen = entries.at(-1)?.isIntersecting === true;
        setInView(seen);
        if (seen && once) observer.disconnect();
      },
      { threshold: amount, ...(margin === undefined ? {} : { rootMargin: margin }) }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [ref, amount, margin, once, enabled]);
  return inView;
}

/** Settings of `useHotkey`. */
export interface UseHotkeyOptions {
  /** @default true */
  enabled?: boolean | undefined;
  /** Works while typing in a field too. Keys with `mod`, `ctrl` or `alt` always do. @default false */
  inFields?: boolean | undefined;
}

/**
 * Runs something on a key, anywhere on the page: `useHotkey("mod+k", openSearch)`.
 *
 * `mod` is Command on a Mac and Control elsewhere. The others are `ctrl`, `alt`, `shift` and `meta`. The
 * browser's own action for the keys does not happen.
 */
export function useHotkey(
  keys: string,
  onPress: (event: KeyboardEvent) => void,
  { enabled = true, inFields = false }: UseHotkeyOptions = {}
): void {
  const latest = useRef(onPress);
  latest.current = onPress;
  const surfaceDocument = useSurfaceDocument();
  useEffect(() => {
    if (!enabled) return;
    const wanted = parseHotkey(keys);
    const isChord = wanted.mod || wanted.ctrl || wanted.meta || wanted.alt;
    const handle = (event: KeyboardEvent): void => {
      if (event.defaultPrevented || event.isComposing || !matchesHotkey(event, wanted)) return;
      if (!isChord && !inFields && isInField(targetOf(event))) return;
      event.preventDefault();
      latest.current(event);
    };
    const doc = surfaceDocument();
    doc.addEventListener("keydown", handle);
    return () => doc.removeEventListener("keydown", handle);
  }, [keys, enabled, inFields, surfaceDocument]);
}

/**
 * State that is still there after a reload, and the same in every tab.
 *
 * It starts with `initial` on the server and in the first render, and takes the stored value after that.
 * A value has to be one that JSON can hold.
 */
export function useStoredState<T>(
  key: string,
  initial: T
): [value: T, setValue: (next: T | ((previous: T) => T)) => void, remove: () => void] {
  const [value, setValue] = useState(initial);
  const latest = useRef(value);
  latest.current = value;
  const start = useRef(initial);
  const first = useRef(initial);
  first.current = initial;
  const lastKey = useRef(key);

  useEffect(() => {
    const isOther = lastKey.current !== key;
    if (isOther) {
      lastKey.current = key;
      start.current = first.current;
    }
    const read = (text: string | null): void => {
      if (text === null) {
        setValue(() => start.current);
        return;
      }
      try {
        const stored = JSON.parse(text) as T;
        setValue(() => stored);
      } catch {
        /* Something else wrote it. It is replaced by the next change. */
      }
    };
    try {
      const text = localStorage.getItem(key);
      /* What another key held is not what this one holds. */
      if (text !== null || isOther) read(text);
    } catch {
      /* Storage is off. The state still works, for this visit. */
    }
    const handle = (event: StorageEvent): void => {
      if (event.storageArea !== localStorage) return;
      /* No key: the whole store was emptied. */
      if (event.key === null) read(null);
      else if (event.key === key) read(event.newValue);
    };
    window.addEventListener("storage", handle);
    return () => window.removeEventListener("storage", handle);
  }, [key]);

  const set = useCallback(
    (next: T | ((previous: T) => T)) => {
      const made = typeof next === "function" ? (next as (previous: T) => T)(latest.current) : next;
      latest.current = made;
      setValue(() => made);
      try {
        const text = JSON.stringify(made) as string | undefined;
        if (text === undefined) localStorage.removeItem(key);
        else localStorage.setItem(key, text);
      } catch {
        /* Storage is off or full. */
      }
    },
    [key]
  );
  const remove = useCallback(() => {
    latest.current = start.current;
    setValue(() => start.current);
    try {
      localStorage.removeItem(key);
    } catch {
      /* Storage is off. */
    }
  }, [key]);

  return [value, set, remove];
}

/**
 * Hands an error to the nearest `ErrorBoundary`. React only finds errors that are thrown while drawing, and
 * not those of an event, a timer or a request.
 *
 * `const throwError = useThrowError(); load().catch(throwError);`
 */
export function useThrowError(): (error: unknown) => void {
  const [, update] = useState<null>(null);
  return useCallback((error: unknown) => {
    update(() => {
      throw error;
    });
  }, []);
}
