/** What a shortcut looks like on the keyboard of the reader. */

import { useSyncExternalStore } from "react";
import type { MessageKey } from "../i18n";
import { isApple } from "./keys";

export interface KeyName {
  /** What is on the key: "Ctrl", "⌘". */
  text: string;
  /** The message with its name, for a sign that is not read out as one. */
  name?: MessageKey | undefined;
}

const SIGNS: Readonly<Record<string, KeyName>> = {
  enter: { text: "↵", name: "kbd.enter" },
  backspace: { text: "⌫", name: "kbd.backspace" },
  arrowup: { text: "↑", name: "kbd.up" },
  arrowdown: { text: "↓", name: "kbd.down" },
  arrowleft: { text: "←", name: "kbd.left" },
  arrowright: { text: "→", name: "kbd.right" },
  space: { text: "␣", name: "kbd.space" },
  escape: { text: "Esc" },
  delete: { text: "Del" },
  pageup: { text: "PgUp" },
  pagedown: { text: "PgDn" },
};
const COMMAND: KeyName = { text: "⌘", name: "kbd.command" };
const APPLE: Readonly<Record<string, KeyName>> = {
  mod: COMMAND,
  meta: COMMAND,
  ctrl: { text: "⌃", name: "kbd.control" },
  alt: { text: "⌥", name: "kbd.option" },
  shift: { text: "⇧", name: "kbd.shift" },
};
const OTHERS: Readonly<Record<string, KeyName>> = {
  mod: { text: "Ctrl" },
  meta: { text: "Win" },
};

/** The keys of `"mod+shift+k"`, one by one. In `"mod++"` the last one is the plus sign. */
export function keysShown(keys: string, apple: boolean): KeyName[] {
  const parts = keys.endsWith("+") ? [...keys.slice(0, -1).split("+"), "+"] : keys.split("+");
  return parts
    .map((part) => part.trim())
    .filter((part) => part !== "")
    .map((part) => {
      const key = part.toLowerCase();
      return (
        (apple ? APPLE : OTHERS)[key] ??
        SIGNS[key] ?? { text: part.charAt(0).toUpperCase() + part.slice(1) }
      );
    });
}

const never = (): (() => void) => () => undefined;

/** Whether the keyboard is one from Apple. A server cannot know, so it says no and the page corrects it. */
export const useApple = (): boolean => useSyncExternalStore(never, isApple, () => false);
