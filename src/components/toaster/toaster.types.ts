import type { CSSProperties, HTMLAttributes, ReactNode, Ref } from "react";
import type { Messages } from "../../i18n";
import type { Tone } from "../../foundations";
import type { PartClassNames } from "../../types";

/** Where the stack of toasts sits on the screen. */
export type ToastPlacement =
  "top-start" | "top-center" | "top-end" | "bottom-start" | "bottom-center" | "bottom-end";

/** Why a toast closed. */
export type ToastCloseReason = "timeout" | "dismiss" | "action" | "swipe" | "code";

/** The button in a toast. */
export interface ToastAction {
  /** The button's text, such as "Undo". */
  label: ReactNode;
  /** Runs when it is pressed. The toast closes afterwards. */
  onClick: () => void;
  /** Leaves the toast open after the press. @default false */
  keepOpen?: boolean | undefined;
}

export interface ToastOptions {
  /** Your own id. Calling `toast` again with the same one updates that toast in place. */
  id?: string | undefined;
  /** A second line under the message. */
  description?: ReactNode | undefined;
  /** Colour and default icon. @default "neutral" */
  tone?: Tone | undefined;
  /** Replaces the tone's icon. `false` for none. */
  icon?: ReactNode | undefined;
  /** Shows a spinner as the icon, for work under way. @default false */
  loading?: boolean | undefined;
  /** Milliseconds before it closes. `null` keeps it until it is closed. */
  duration?: number | null | undefined;
  /** One button, such as "Undo". */
  action?: ToastAction | undefined;
  /** Shows a close button. */
  closable?: boolean | undefined;
  /** `assertive` interrupts a screen reader. Danger toasts do so by default. */
  live?: "polite" | "assertive" | undefined;
  /** Runs once when the toast closes, with the reason. */
  onClose?: ((reason: ToastCloseReason) => void) | undefined;
  /** The `Toaster` to show it in, when the page has more than one. */
  toasterId?: string | undefined;
  /** Extra class name for this toast. */
  className?: string | undefined;
  /** Extra styles for this toast. */
  style?: CSSProperties | undefined;
}

/** A toast in the queue. */
export interface ToastRecord extends ToastOptions {
  id: string;
  message: ReactNode;
  /** Goes up on every update, which restarts the countdown. */
  version: number;
}

/** What `toast.promise` shows at each stage. */
export interface ToastPromiseMessages<T> {
  /** While it runs. */
  loading: ReactNode;
  /** When it resolves. A function gets the result. */
  success: ReactNode | ((result: T) => ReactNode);
  /** When it rejects. A function gets the error. */
  error: ReactNode | ((error: unknown) => ReactNode);
}

/** Shows a message from anywhere, inside or outside React. */
export interface Toast {
  /** Shows a message and returns its id. */
  (message: ReactNode, options?: ToastOptions): string;
  /** A message in the success tone. */
  success: (message: ReactNode, options?: ToastOptions) => string;
  /** A message in the danger tone. */
  error: (message: ReactNode, options?: ToastOptions) => string;
  /** A message in the warning tone. */
  warning: (message: ReactNode, options?: ToastOptions) => string;
  /** A message in the info tone. */
  info: (message: ReactNode, options?: ToastOptions) => string;
  /** A message with a spinner that stays until you update or dismiss it. */
  loading: (message: ReactNode, options?: ToastOptions) => string;
  /** Follows a promise: loading, then success or error, in one toast. Returns the same promise. */
  promise: <T>(
    promise: Promise<T>,
    messages: ToastPromiseMessages<T>,
    options?: ToastOptions
  ) => Promise<T>;
  /** Closes one toast, or all of them without an id. */
  dismiss: (id?: string) => void;
}

/** Inner parts of a toaster, for `classNames`. */
export type ToasterPart =
  | "root"
  | "list"
  | "toast"
  | "icon"
  | "copy"
  | "message"
  | "description"
  | "action"
  | "close"
  | "progress";

export interface ToasterOwnProps {
  /** Corner or edge of the screen that the stack sits on. @default "bottom-end" */
  placement?: ToastPlacement | undefined;
  /** Most toasts on screen at once. The rest wait their turn. @default 3 */
  max?: number | undefined;
  /** Milliseconds before a toast closes, unless it sets its own. At least 5000. `null` keeps it. @default 7000 */
  duration?: number | null | undefined;
  /** Shows a close button on every toast. @default true */
  closable?: boolean | undefined;
  /** Paints the whole toast in a soft shade of its tone. @default false */
  tinted?: boolean | undefined;
  /** Shows how long is left as a line along the edge. @default false */
  showProgress?: boolean | undefined;
  /** Stops the countdown while the pointer or the focus is on the stack. @default true */
  pauseOnHover?: boolean | undefined;
  /** Lets a finger swipe a toast away. @default true */
  swipeToDismiss?: boolean | undefined;
  /** Key that moves the focus to the newest toast. `null` for none. @default "F8" */
  hotkey?: string | null | undefined;
  /** Name for this toaster, when the page has more than one. Matched against `toasterId`. */
  toasterId?: string | undefined;
  /** Accessible name of the region. @default "Notifications" */
  label?: string | undefined;
  /** Where to render the stack. The end of the page by default. */
  container?: Element | null | undefined;
  /** Replaces the built-in strings, by key. */
  messages?: Messages | undefined;
  /** Extra class names per inner part. */
  classNames?: PartClassNames<ToasterPart> | undefined;
  /** Extra class name for the root element. */
  className?: string | undefined;
  /** Extra styles for the root element. */
  style?: CSSProperties | undefined;
  /** Forwarded to the region element. */
  ref?: Ref<HTMLElement> | undefined;
}

export type ToasterProps = ToasterOwnProps &
  Omit<HTMLAttributes<HTMLElement>, keyof ToasterOwnProps | "children">;
