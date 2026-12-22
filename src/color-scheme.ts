/**
 * `useColorScheme`: the user's saved colour scheme, for a theme switch.
 *
 * Optional. The stylesheet follows the system setting with no JavaScript, and `data-uir-scheme` can
 * be set by hand; this is the part every application with a switch would otherwise write itself.
 * There is no provider: the preference lives in `localStorage`, the result on `<html>`, and every
 * component using the hook reads the same store.
 */

import { useCallback, useSyncExternalStore } from "react";

import { COLOR_SCHEME_STORAGE_KEY, type ColorSchemeOptions } from "./color-scheme-script";
import { usePrefersDark } from "./hooks";
import { useIsomorphicLayoutEffect } from "./internal/use-media-query";
import { COLOR_SCHEMES, SCHEME_ATTRIBUTE, type ColorScheme } from "./theme/tokens";

/** What the user picked: a scheme, or `system` to follow the operating system. */
export type ColorSchemePreference = ColorScheme | "system";

export interface UseColorSchemeResult {
  /** The user's choice. `system` on the server, during hydration, and until they choose. */
  preference: ColorSchemePreference;
  /** The scheme on screen: the preference, with `system` resolved to `light` or `dark`. */
  scheme: ColorScheme;
  /** Save a choice and apply it to `<html>`. */
  setPreference: (preference: ColorSchemePreference) => void;
}

const listeners = new Set<() => void>();
/** Choices made while storage is unavailable, such as in a sandboxed frame. */
const unsaved = new Map<string, ColorSchemePreference>();

function parse(value: string | null | undefined): ColorSchemePreference {
  return (COLOR_SCHEMES as readonly string[]).includes(value ?? "")
    ? (value as ColorScheme)
    : "system";
}

function read(key: string): ColorSchemePreference {
  const held = unsaved.get(key);
  if (held !== undefined) return held;
  try {
    return parse(window.localStorage.getItem(key));
  } catch {
    return "system";
  }
}

function write(key: string, preference: ColorSchemePreference): void {
  try {
    window.localStorage.setItem(key, preference);
    unsaved.delete(key);
  } catch {
    unsaved.set(key, preference);
  }
}

function apply(preference: ColorSchemePreference): void {
  const root = document.documentElement;
  if (preference === "system") root.removeAttribute(SCHEME_ATTRIBUTE);
  else root.setAttribute(SCHEME_ATTRIBUTE, preference);
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  // Fired by other tabs, so a choice made in one reaches them all.
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

const serverPreference = (): ColorSchemePreference => "system";

/**
 * Read and change the user's colour scheme.
 *
 * ```tsx
 * const { preference, setPreference } = useColorScheme();
 * ```
 *
 * Pair it with `colorSchemeScript()` in `<head>` so a saved choice is there at first paint.
 */
export function useColorScheme(options: ColorSchemeOptions = {}): UseColorSchemeResult {
  const key = options.storageKey ?? COLOR_SCHEME_STORAGE_KEY;
  const preference = useSyncExternalStore(subscribe, () => read(key), serverPreference);
  const prefersDark = usePrefersDark();

  /*
   * Reads the store rather than the rendered value: during hydration that is still `system`, and
   * applying it would strip the attribute the inline script has just set.
   */
  useIsomorphicLayoutEffect(() => {
    apply(read(key));
  }, [key, preference]);

  const setPreference = useCallback(
    (next: ColorSchemePreference) => {
      write(key, next);
      apply(next);
      for (const listener of listeners) listener();
    },
    [key]
  );

  return {
    preference,
    scheme: preference === "system" ? (prefersDark ? "dark" : "light") : preference,
    setPreference,
  };
}
