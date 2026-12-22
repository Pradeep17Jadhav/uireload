import type { ReactNode, Ref } from "react";
import type { Messages } from "../../i18n";
import type { Size, Tone } from "../../foundations";
import type { PartClassNames } from "../../types";
import type { DialogProps } from "../dialog";

/** How the question was turned down. */
export type ConfirmDialogCancelReason = "cancel" | "escape" | "backdrop-press";

/** Inner parts of a confirm dialog, for `classNames`. */
export type ConfirmDialogPart =
  | "root"
  | "body"
  | "icon"
  | "copy"
  | "title"
  | "description"
  | "content"
  | "require"
  | "error"
  | "actions"
  | "cancel"
  | "confirm";

export interface ConfirmDialogOwnProps {
  /** The question, naming the thing it is about: "Delete the March report?". */
  title: ReactNode;
  /** What happens on confirming, and whether it can be undone. */
  description?: ReactNode | undefined;
  /** Extra content under the description, such as a checkbox or a list of what is affected. */
  children?: ReactNode | undefined;
  /** Whether the dialog is open, when controlled. */
  open?: boolean | undefined;
  /** Whether the dialog starts open, when uncontrolled. @default false */
  defaultOpen?: boolean | undefined;
  /** Called with the new state when the dialog asks to open or close. */
  onOpenChange?: ((open: boolean) => void) | undefined;
  /**
   * Runs on the confirm button. Return a promise to keep the dialog open and busy until it settles:
   * it closes when the promise resolves, and stays open with `errorText` when it rejects.
   */
  onConfirm?: (() => void | Promise<unknown>) | undefined;
  /** Runs when the user backs out, with how they did it. */
  onCancel?: ((reason: ConfirmDialogCancelReason) => void) | undefined;
  /** Text of the confirm button. Name the action, such as "Delete". @default "Confirm" */
  confirmLabel?: ReactNode | undefined;
  /** Text of the cancel button. @default "Cancel" */
  cancelLabel?: ReactNode | undefined;
  /** Leaves out the cancel button, for a notice with one way on. @default false */
  hideCancel?: boolean | undefined;
  /** `danger` for a step that cannot be undone. Colours the icon and the confirm button. @default "primary" */
  tone?: Tone | undefined;
  /** Icon beside the title. The tone's own icon by default; `false` for none. */
  icon?: ReactNode | undefined;
  /** Keeps the confirm button busy, when you track the work yourself. @default false */
  loading?: boolean | undefined;
  /** Keeps the confirm button off, for example until a checkbox in `children` is ticked. @default false */
  confirmDisabled?: boolean | undefined;
  /** Text the user has to type before confirming, for the rare step that needs a second thought. */
  requireText?: string | undefined;
  /** Shown when `onConfirm` rejects. Give a function to build it from the error. */
  errorText?: ReactNode | ((error: unknown) => ReactNode) | undefined;
  /** Button focused on opening. `cancel` by default when the tone is `danger`, otherwise `confirm`. */
  initialFocus?: "cancel" | "confirm" | undefined;
  /** Lets a press outside the dialog cancel it. @default false */
  closeOnBackdropPress?: boolean | undefined;
  /** Centres the icon and the text, with full-width buttons. @default "start" */
  align?: "start" | "center" | undefined;
  /** Size of the dialog. @default "sm" */
  size?: Size | undefined;
  /** Replaces the built-in strings, by key. */
  messages?: Messages | undefined;
  /** Extra class names per inner part. */
  classNames?: PartClassNames<ConfirmDialogPart> | undefined;
  /** Forwarded to the dialog element. */
  ref?: Ref<HTMLDivElement> | undefined;
}

export type ConfirmDialogProps = ConfirmDialogOwnProps &
  Omit<DialogProps, keyof ConfirmDialogOwnProps | "onClose" | "urgency" | "header" | "footer">;
