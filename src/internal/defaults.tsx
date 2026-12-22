/**
 * Default props.
 *
 * The one React context in the library, and it carries *props*, never styles: styles are CSS
 * custom properties, which already inherit and already cost zero renders. What CSS cannot
 * express is "every `Select` in this app is `size="sm"`" or "every `Button` is `solid`", and
 * that is all this does.
 *
 * Three properties keep it cheap and safe:
 *
 * - **Optional.** With no provider, `useDefaultProps` returns the props it was given, so
 *   every component works without it and server output does not change.
 * - **One instance.** The context lives in a global registry keyed by `Symbol.for`, so the
 *   per-component entry points and the barrel share it even in CommonJS builds, where each
 *   entry carries its own copy of this module. It is created on first use, never at import.
 * - **Explicit props win.** A default fills only a prop the call site left `undefined`.
 */

import { createContext, useContext } from "react";
import type { Context, ReactElement, ReactNode } from "react";

/** Default props keyed by component name (`"Button"`, `"Select"`, …). */
export type DefaultsMap = Readonly<Record<string, Readonly<Record<string, unknown>> | undefined>>;

const KEY = Symbol.for("uireload.defaults");

type Registry = { [KEY]?: Context<DefaultsMap> };

const EMPTY: DefaultsMap = Object.freeze({});

/** The shared context, created on first use. */
export function getDefaultsContext(): Context<DefaultsMap> {
  const registry = globalThis as Registry;
  let context = registry[KEY];
  if (context === undefined) {
    context = createContext<DefaultsMap>(EMPTY);
    context.displayName = "UIReloadDefaults";
    registry[KEY] = context;
  }
  return context;
}

/**
 * The props a component should render with: its configured defaults under the props it was
 * given. A prop passed as `undefined` counts as not passed, which is what lets a wrapper
 * forward an optional prop without silently erasing the app-wide default.
 */
export function useDefaultProps<P extends object>(name: string, props: P): P {
  const defaults = useContext(getDefaultsContext())[name];
  if (defaults === undefined) return props;

  const merged: Record<string, unknown> = { ...defaults };
  for (const [key, value] of Object.entries(props)) {
    if (value !== undefined) merged[key] = value;
  }
  return merged as P;
}

/**
 * Gives the components named in `names` the same defaults, for everything inside.
 *
 * A group uses it to style its members. It goes on top of the app's own defaults, only for the props that
 * are set, and a member's own props still win.
 */
export function MemberDefaults({
  names,
  props,
  children,
}: {
  names: readonly string[];
  props: Readonly<Record<string, unknown>>;
  children: ReactNode;
}): ReactElement {
  const Defaults = getDefaultsContext();
  const outer = useContext(Defaults);
  const set = Object.fromEntries(Object.entries(props).filter(([, value]) => value !== undefined));
  const value = {
    ...outer,
    ...Object.fromEntries(names.map((name) => [name, { ...outer[name], ...set }])),
  };
  return <Defaults.Provider value={value}>{children}</Defaults.Provider>;
}
