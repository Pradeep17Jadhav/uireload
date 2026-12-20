/**
 * App-wide default props.
 *
 * ```tsx
 * <UIReloadConfigProvider defaults={{ Button: { variant: "solid" }, Select: { size: "sm" } }}>
 *   <App />
 * </UIReloadConfigProvider>
 * ```
 *
 * This supplies *props* only. Visual theming is CSS custom properties (see `createTheme`),
 * which need no provider. Every component works without this provider, renders the same on
 * the server, and lets an explicit prop win over a configured default. Providers nest: an
 * inner provider's defaults merge over the outer one's, per component.
 */

import { useContext, useMemo } from "react";
import type { ReactNode } from "react";
import { getDefaultsContext } from "./internal/defaults";
import type { DefaultsMap } from "./internal/defaults";
import type { ComponentDefaults } from "./config.types";

export type { ComponentDefaults } from "./config.types";

export interface UIReloadConfigProviderProps {
  /** Default props per component, keyed by component name. */
  defaults?: ComponentDefaults | undefined;
  children?: ReactNode;
}

export function UIReloadConfigProvider({
  defaults,
  children,
}: UIReloadConfigProviderProps): ReactNode {
  const Context = getDefaultsContext();
  const parent = useContext(Context);

  const value = useMemo<DefaultsMap>(() => {
    if (defaults === undefined) return parent;
    const merged: Record<string, Record<string, unknown> | undefined> = { ...parent };
    for (const [name, props] of Object.entries(defaults)) {
      merged[name] = { ...parent[name], ...(props as Record<string, unknown> | undefined) };
    }
    return merged;
  }, [parent, defaults]);

  return <Context.Provider value={value}>{children}</Context.Provider>;
}
