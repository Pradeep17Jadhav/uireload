import type { ButtonHTMLAttributes, CSSProperties, ReactNode, Ref } from "react";
import type { Shape, Size, Tone, Variant } from "../../foundations";
import type { Messages } from "../../i18n";
import type { PartClassNames } from "../../types";
import type { MenuEntry, MenuPlacement } from "../menu";

/** Inner parts of a split button, for `classNames`. */
export type SplitButtonPart = "root" | "button" | "toggle" | "menu";

export interface SplitButtonOwnProps {
  /** The main action, in a word or two: "Save". */
  children?: ReactNode | undefined;
  /** The other actions, as in `Menu`. */
  items: readonly MenuEntry[];
  /** Called with the `id` of the action picked from the menu. */
  onAction?: ((id: string) => void) | undefined;
  /** Look of both halves. @default "outline" */
  variant?: Variant | undefined;
  /** Colour of both halves. @default "neutral" */
  tone?: Tone | undefined;
  /** Size of both halves. @default "md" */
  size?: Size | undefined;

  /** Corners of the two buttons together. @default "rounded" */
  shape?: Shape | undefined;
  /** Disables both halves. @default false */
  disabled?: boolean | undefined;
  /** Disables only the arrow, when there is no other way to do it right now. @default false */
  menuDisabled?: boolean | undefined;
  /** Shows that the main action is running, and keeps both halves from being pressed. @default false */
  loading?: boolean | undefined;
  /** An icon before the text of the main action. */
  startIcon?: ReactNode | undefined;
  /** Accessible name of the arrow and its menu. @default "More options" */
  menuLabel?: string | undefined;
  /** Where the menu opens. @default "bottom" */
  placement?: MenuPlacement | undefined;
  /** Whether the menu is open, when you control it. */
  open?: boolean | undefined;
  /** Whether the menu starts open. @default false */
  defaultOpen?: boolean | undefined;
  /** Called when the menu opens or closes. */
  onOpenChange?: ((open: boolean) => void) | undefined;
  /** Fills the width. The main action takes what the arrow leaves. @default false */
  fullWidth?: boolean | undefined;
  /** Replaces the built-in strings, for translation. */
  messages?: Messages | undefined;
  /** Extra class names per inner part. */
  classNames?: PartClassNames<SplitButtonPart> | undefined;
  /** Merged onto the root. */
  className?: string | undefined;
  /** Inline styles for the root. */
  style?: CSSProperties | undefined;
  /** Forwarded to the main button, which also takes every native button attribute. */
  ref?: Ref<HTMLButtonElement> | undefined;
}

export type SplitButtonProps = SplitButtonOwnProps &
  Omit<ButtonHTMLAttributes<HTMLButtonElement>, keyof SplitButtonOwnProps>;
