/**
 * App-wide settings: default props, the language, and where surfaces open.
 *
 * ```tsx
 * import { es } from "uireload/locales/es";
 *
 * <UIReloadConfigProvider
 *   defaults={{ Button: { variant: "solid" }, Select: { size: "sm" } }}
 *   locale="es"
 *   messages={es}
 * >
 *   <App />
 * </UIReloadConfigProvider>;
 * ```
 *
 * Visual theming is not here. It is CSS custom properties (see `createTheme`), which need no provider.
 * Every component works without this provider, renders the same on the server, and lets a prop of its own
 * win. Providers nest: an inner one goes over the outer one per default prop and per string.
 */

import { useContext, useMemo } from "react";
import type { ReactNode } from "react";
import { getDefaultsContext } from "./internal/defaults";
import type { DefaultsMap } from "./internal/defaults";
import { getLanguageContext, type LanguageContextValue } from "./internal/translate";
import {
  getSurfaceContext,
  useSurfaceReader,
  type SurfaceContainerSource,
} from "./internal/surface";
import type { Messages } from "./i18n";
import type { ComponentDefaults } from "./config.types";

export type { ComponentDefaults } from "./config.types";
export type { SurfaceContainer, SurfaceContainerSource } from "./internal/surface";

export interface UIReloadConfigProviderProps {
  /** Default props per component, keyed by component name. */
  defaults?: ComponentDefaults | undefined;
  /**
   * The app's locale, such as `"de"` or `"pt-BR"`, for dates, numbers, sorting and plural forms. A
   * component's own `locale` wins. The browser's by default, so set it where the server renders too.
   */
  locale?: string | undefined;
  /**
   * Translated strings for every component, such as a pack from `uireload/locales`. A component's own
   * `messages` win, and a string that is in neither is English.
   */
  messages?: Messages | undefined;
  /**
   * Where dialogs, menus, lists, tooltips and messages open, for an app in a shadow root or an iframe: an
   * element, a shadow root, or a function that returns one. While it is `null`, they wait. The end of the
   * page by default.
   */
  container?: SurfaceContainerSource | undefined;
  children?: ReactNode;
}

export function UIReloadConfigProvider({
  defaults,
  locale,
  messages,
  container,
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

  const Language = getLanguageContext();
  const outer = useContext(Language);
  const language = useMemo<LanguageContextValue>(
    () => ({
      locale: locale ?? outer.locale,
      messages: messages === undefined ? outer.messages : { ...outer.messages, ...messages },
    }),
    [locale, messages, outer]
  );

  const Surface = getSurfaceContext();
  const surface = useSurfaceReader(container);

  return (
    <Context.Provider value={value}>
      <Language.Provider value={language}>
        <Surface.Provider value={surface}>{children}</Surface.Provider>
      </Language.Provider>
    </Context.Provider>
  );
}
