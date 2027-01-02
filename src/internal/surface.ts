/**
 * Where surfaces open: dialogs, menus, lists, tooltips and messages.
 *
 * At the end of the page, unless `UIReloadConfigProvider` has a `container`. An app in a shadow root or an
 * iframe gives its own, because neither the styles nor the events of the one reach the other.
 *
 * The context is in a global registry for the reason that `defaults.tsx` gives.
 */

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type Context,
} from "react";

/** An element or a shadow root. `null` while it is not there yet. */
export type SurfaceContainer = Element | DocumentFragment | null;

export type SurfaceContainerSource = SurfaceContainer | (() => SurfaceContainer);

/** Reads the container. `undefined` in an app that has none, which means the end of the page. */
export type SurfaceContainerReader = () => SurfaceContainer | undefined;

const KEY = Symbol.for("uireload.surface");

type Registry = { [KEY]?: Context<SurfaceContainerReader> };

const endOfPage: SurfaceContainerReader = () => undefined;

/** The shared context, created on first use. */
export function getSurfaceContext(): Context<SurfaceContainerReader> {
  const registry = globalThis as Registry;
  let context = registry[KEY];
  if (context === undefined) {
    context = createContext(endOfPage);
    context.displayName = "UIReloadSurface";
    registry[KEY] = context;
  }
  return context;
}

/**
 * The reader that a provider passes on: a new one when the container is another one, and not before.
 *
 * `() => ref.current` is a new function on every render, and passing that on would start every listener, lock
 * and focus trap again each time. It also gives `null` while the page is drawn for the first time, so it is
 * asked again once the page is there, and what waited for the container is drawn then.
 */
export function useSurfaceReader(
  source: SurfaceContainerSource | undefined
): SurfaceContainerReader {
  const around = useContext(getSurfaceContext());
  const latest = useRef(source);
  latest.current = source;

  const isFunction = typeof source === "function";
  const [found, setFound] = useState<SurfaceContainer>(null);
  // eslint-disable-next-line react-hooks/exhaustive-deps -- It can find another one after any render.
  useEffect(() => {
    if (typeof source === "function") setFound(source());
  });

  const current = isFunction ? found : source;
  const read = useCallback((): SurfaceContainer => {
    const now = latest.current;
    return (typeof now === "function" ? now() : now) ?? null;
    // eslint-disable-next-line react-hooks/exhaustive-deps -- Another container is another reader.
  }, [current]);
  return source === undefined ? around : read;
}

/** Reads the container. Not while rendering on a server, and not before the first effect. */
export function useSurfaceContainer(): SurfaceContainerReader {
  return useContext(getSurfaceContext());
}

/** The document that the surfaces open in. For effects and handlers that have no element to ask. */
export function useSurfaceDocument(): () => Document {
  const read = useSurfaceContainer();
  return useCallback(() => read()?.ownerDocument ?? document, [read]);
}
