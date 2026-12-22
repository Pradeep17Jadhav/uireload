import {
  BASE_MESSAGES,
  formatMessage,
  resolveMessage,
  type MessageKey,
  type Messages,
  type MessageValues,
} from "../i18n";

/** Looks up one string and fills its placeholders. */
export type Translate = (key: MessageKey, values?: MessageValues) => string;

/**
 * A lookup bound to a component's `messages` prop. A key the caller left out falls back to English,
 * so a partial catalog is always valid.
 */
export function translator(messages: Messages | undefined): Translate {
  return (key, values) => formatMessage(resolveMessage(messages, BASE_MESSAGES, key), values);
}
