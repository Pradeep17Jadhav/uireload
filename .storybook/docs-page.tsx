import { useSyncExternalStore, type PropsWithChildren } from "react";
import { DocsContainer, type DocsContainerProps } from "@storybook/blocks";
import { GLOBALS_UPDATED, SET_GLOBALS } from "storybook/internal/core-events";
import { addons } from "@storybook/preview-api";
import { create } from "@storybook/theming";
import { dark, light, savedScheme } from "./theme";
import "./docs-page.css";

const THEMES = { light: create(light), dark: create(dark) };

interface Globals {
  globals?: { scheme?: string };
  /** The toolbar's own choices, without what the story on screen sets for itself. */
  userGlobals?: { scheme?: string };
}

let scheme: string = savedScheme();
const listeners = new Set<() => void>();

const follow = ({ globals, userGlobals }: Globals): void => {
  const next = (userGlobals ?? globals)?.scheme;
  if (next === undefined || next === scheme) return;
  scheme = next;
  for (const listener of listeners) listener();
};
addons.getChannel().on(SET_GLOBALS, follow);
addons.getChannel().on(GLOBALS_UPDATED, follow);

const subscribe = (listener: () => void): (() => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

/** A documentation page in the scheme chosen in the toolbar, so that the text matches the examples. */
export function DocsPage({ children, ...props }: PropsWithChildren<DocsContainerProps>) {
  const isDark = useSyncExternalStore(subscribe, () => scheme) === "dark";
  return (
    <DocsContainer {...props} theme={isDark ? THEMES.dark : THEMES.light}>
      {children}
    </DocsContainer>
  );
}
