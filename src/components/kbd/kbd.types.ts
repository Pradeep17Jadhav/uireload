import type { CSSProperties, HTMLAttributes, ReactNode, Ref } from "react";
import type { Size } from "../../foundations";
import type { Messages } from "../../i18n";
import type { PartClassNames } from "../../types";

/** Inner parts of a shortcut, for `classNames`. */
export type KbdPart = "root" | "key";

export interface KbdOwnProps {
  /**
   * The shortcut, written as for `useHotkey`: `"mod+k"`, `"shift+enter"`. `mod` is ⌘ on a Mac and Ctrl
   * elsewhere.
   */
  keys?: string | undefined;
  /** One key as it is, such as `F1`. Not used with `keys`. */
  children?: ReactNode | undefined;
  /** Size of the keys. @default "md" */
  size?: Size | undefined;
  /** Replaces the built-in strings, for translation. */
  messages?: Messages | undefined;
  /** Extra class names per inner part. */
  classNames?: PartClassNames<KbdPart> | undefined;
  /** Extra class name for the root element. */
  className?: string | undefined;
  /** Extra styles for the root element. */
  style?: CSSProperties | undefined;
  /** Forwarded to the root element. */
  ref?: Ref<HTMLElement> | undefined;
}

export type KbdProps = KbdOwnProps & Omit<HTMLAttributes<HTMLElement>, keyof KbdOwnProps>;
