/**
 * The language of an app: its locale and its translated strings.
 *
 * `UIReloadConfigProvider` supplies it, and it is optional. A component's own `locale` and `messages` win,
 * and whatever nobody translated is English.
 *
 * The context is in a global registry for the reason that `defaults.tsx` gives.
 */

import { pluralRules } from "./intl";
import { createContext, useContext, type Context } from "react";
import {
  BASE_MESSAGES,
  formatMessage,
  type MessageKey,
  type Messages,
  type MessageValues,
} from "../i18n";

export interface LanguageContextValue {
  locale: string | undefined;
  messages: Messages | undefined;
}

const KEY = Symbol.for("uireload.language");

type Registry = { [KEY]?: Context<LanguageContextValue> };

const NONE: LanguageContextValue = Object.freeze({ locale: undefined, messages: undefined });

/** The shared context, created on first use. */
export function getLanguageContext(): Context<LanguageContextValue> {
  const registry = globalThis as Registry;
  let context = registry[KEY];
  if (context === undefined) {
    context = createContext<LanguageContextValue>(NONE);
    context.displayName = "UIReloadLanguage";
    registry[KEY] = context;
  }
  return context;
}

/** A component's own `locale`, or the app's. `undefined` stands for the browser's. */
export function useLocale(own: string | undefined): string | undefined {
  const { locale } = useContext(getLanguageContext());
  return own ?? locale;
}

/** Looks up one string and fills its placeholders. */
export type Translate = (key: MessageKey, values?: MessageValues) => string;

/** The number a message is about. `max` is the count in a message about a limit. */
function countIn(values: MessageValues | undefined): number | undefined {
  const count = values?.["count"] ?? values?.["max"];
  return typeof count === "number" ? count : undefined;
}

/** Which plural form a language uses for a number. A locale the browser does not know counts as English. */
function pluralCategory(locale: string | undefined, count: number): string {
  try {
    return pluralRules(locale ?? "en").select(count);
  } catch {
    return pluralRules("en").select(count);
  }
}

/**
 * The lookup for a component: its `messages` prop, then the app's, then English, for each string.
 *
 * A message about a number can have one text for each plural form of the language, under the key followed by
 * `#` and the form, such as `"multiCombobox.count#few"`. The key alone is the text for the rest.
 */
export function useTranslator(messages: Messages | undefined, locale?: string): Translate {
  const app = useContext(getLanguageContext());

  return (key, values) => {
    const count = countIn(values);
    const form =
      count === undefined ? undefined : `${key}#${pluralCategory(locale ?? app.locale, count)}`;
    for (const catalog of [messages, app.messages]) {
      const text = (form === undefined ? undefined : catalog?.[form]) || catalog?.[key];
      if (text) return formatMessage(text, values);
    }
    return formatMessage(BASE_MESSAGES[key], values);
  };
}
