/** What a key press means. Shared, so that every component and `useHotkey` read one the same way. */

import { isFocusable } from "./dom";

interface Modifiers {
  readonly altKey: boolean;
  readonly ctrlKey: boolean;
  readonly metaKey: boolean;
}

/**
 * Whether Alt, Control or Command is down. Such a press is the browser's or the app's: Alt+Left goes back a
 * page. Shift is not one of them, because it only changes what a key does here.
 */
export function hasModifier(event: Modifiers): boolean {
  return event.altKey || event.ctrlKey || event.metaKey;
}

/** Whether `mod` is Command. Only in an effect or a handler: a server cannot know. */
export function isApple(): boolean {
  return /mac|iphone|ipad/i.test(`${navigator.platform} ${navigator.userAgent}`);
}

/** Whether the press goes into a field, where a letter is text. */
export function isInField(target: EventTarget | null): boolean {
  return (
    isFocusable(target) &&
    (target.isContentEditable || target.closest("input, textarea, select") !== null)
  );
}

export interface Hotkey {
  /** In lower case. */
  key: string;
  mod: boolean;
  ctrl: boolean;
  meta: boolean;
  alt: boolean;
  shift: boolean;
}

/** Reads `"mod+shift+k"`. In `"mod++"` the key is the plus sign. */
export function parseHotkey(keys: string): Hotkey {
  const parts = keys.toLowerCase().split("+");
  const last = parts.at(-1) ?? "";
  const names = new Set(parts.slice(0, -1).map((part) => part.trim()));
  return {
    key: last === "" ? "+" : last.trim(),
    mod: names.has("mod"),
    ctrl: names.has("ctrl"),
    meta: names.has("meta"),
    alt: names.has("alt"),
    shift: names.has("shift"),
  };
}

/** Whether the pressed key is the wanted one, by what it writes or else by where it is. */
function isKey(event: KeyboardEvent, { key, alt, shift }: Hotkey): boolean {
  const pressed = event.key === " " ? "space" : event.key.toLowerCase();
  if (pressed === key) return true;
  /* Option on a Mac writes a sign in place of the letter, and Shift one in place of a digit. */
  if (alt && /^[a-z]$/.test(key))
    return !/^[a-z]$/.test(pressed) && event.code === `Key${key.toUpperCase()}`;
  return (
    (alt || shift) && /^\d$/.test(key) && !/^\d$/.test(pressed) && event.code === `Digit${key}`
  );
}

/** Whether a press is exactly this shortcut. */
export function matchesHotkey(event: KeyboardEvent, wanted: Hotkey): boolean {
  /* A browser that fills in a form sends a `keydown` that has no key at all. */
  if (typeof event.key !== "string" || !isKey(event, wanted)) return false;
  const apple = isApple();
  if (event.ctrlKey !== (wanted.ctrl || (wanted.mod && !apple))) return false;
  if (event.metaKey !== (wanted.meta || (wanted.mod && apple))) return false;
  if (event.altKey !== wanted.alt) return false;
  /* A sign such as `?` needs Shift on some keyboards and not on others. */
  const isSign = wanted.key.length === 1 && wanted.key.toUpperCase() === wanted.key;
  return event.shiftKey === wanted.shift || (isSign && !wanted.shift);
}
