import type { ReactElement, ReactNode, Ref } from "react";
import type { Size, Tone } from "../../foundations";
import type { Messages } from "../../i18n";
import type { PartClassNames } from "../../types";
import type { PopoverProps } from "../popover";

/** How the user backed out. */
export type ConfirmPopoverCancelReason = "cancel" | "escape" | "outside-press";

/** Inner parts of a confirm popover, for `classNames`. */
export type ConfirmPopoverPart =
  | "root"
  | "body"
  | "icon"
  | "copy"
  | "title"
  | "description"
  | "content"
  | "error"
  | "actions"
  | "cancel"
  | "confirm";

export interface ConfirmPopoverOwnProps {
  /** The button that asks. One element, which takes a `ref` and `onClick`. */
  children: ReactElement;
  /** The question, naming what it is about: "Remove Asha?". */
  title: ReactNode;
  /** What happens on confirming. */
  description?: ReactNode | undefined;
  /** Something under the description, such as a checkbox. */
  content?: ReactNode | undefined;
  /** Whether the question is open, when controlled. */
  open?: boolean | undefined;
  /** Whether the question starts open, when uncontrolled. @default false */
  defaultOpen?: boolean | undefined;
  /** Called with the new state when the question opens or closes. */
  onOpenChange?: ((open: boolean) => void) | undefined;
  /**
   * Runs on the confirm button. Return a promise to keep the question open and busy until it settles: it
   * closes when the promise resolves, and stays open with `errorText` when it rejects.
   */
  onConfirm?: (() => void | Promise<unknown>) | undefined;
  /** Runs when the user backs out, with how they did it. */
  onCancel?: ((reason: ConfirmPopoverCancelReason) => void) | undefined;
  /** Does the step at once, without a question, while there is nothing to lose. @default false */
  skip?: boolean | undefined;
  /** Text of the confirm button. Name the action, such as "Remove". "Confirm" by default. */
  confirmLabel?: ReactNode | undefined;
  /** Text of the cancel button. "Cancel" by default. */
  cancelLabel?: ReactNode | undefined;
  /** Leaves out the cancel button. Escape and a press outside still cancel. @default false */
  hideCancel?: boolean | undefined;
  /** `danger` for a step that cannot be undone. Colours the icon and the confirm button. @default "primary" */
  tone?: Tone | undefined;
  /** Icon beside the title. The tone's own icon by default; `false` for none. */
  icon?: ReactNode | undefined;
  /** Shown when `onConfirm` rejects. Give a function to build it from the error. */
  errorText?: ReactNode | ((error: unknown) => ReactNode) | undefined;
  /** Button focused on opening. `cancel` by default when the tone is `danger`, otherwise `confirm`. */
  initialFocus?: "cancel" | "confirm" | undefined;
  /** Puts the buttons side by side at the end, or gives each half of the width. @default "end" */
  actionsAlign?: "end" | "fill" | undefined;
  /** Size of the buttons. @default "sm" */
  size?: Size | undefined;
  /** Replaces the built-in strings, for translation. */
  messages?: Messages | undefined;
  /** Extra class names per inner part. */
  classNames?: PartClassNames<ConfirmPopoverPart> | undefined;
  /** Forwarded to the surface. */
  ref?: Ref<HTMLDivElement> | undefined;
}

export type ConfirmPopoverProps = ConfirmPopoverOwnProps &
  Pick<
    PopoverProps,
    "placement" | "align" | "offset" | "viewportPadding" | "arrow" | "className" | "style" | "id"
  >;
