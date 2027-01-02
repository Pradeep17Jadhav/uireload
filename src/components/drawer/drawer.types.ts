import type { PartClassNames } from "../../types";
import type { CSSProperties, HTMLAttributes, ReactNode, Ref, RefObject } from "react";
import type { Messages } from "../../i18n";

/** Inner parts of a drawer, for `classNames`: each takes a class next to the stable `uir-drawer__<part>` one. */
export type DrawerPart =
  | "root"
  | "backdrop"
  | "body"
  | "close"
  | "close-glyph"
  | "footer"
  | "handle"
  | "handle-bar"
  | "header"
  | "title"
  | "titlebar";

export interface DrawerOwnProps {
  /** The drawer's content. */
  children?: ReactNode | undefined;

  /**
   * Controlled open state. `undefined` means uncontrolled; see `useControllableState`.
   */
  open?: boolean | undefined;

  /**
   * Keeps the content in the HTML of the page while it is closed, hidden, so that a search engine reads it
   * and follows its links. Without it the content is not there until it opens. The content is mounted
   * again when it opens, so it starts fresh as it always does.
   *
   * @default false
   */
  prerender?: boolean | undefined;

  /**
   * Initial state when uncontrolled.
   *
   * Present for the same reason as on every other component with an open state: an uncontrolled
   * drawer that can only be opened by passing `open` is not uncontrolled at all.
   *
   * @default false
   */
  defaultOpen?: boolean | undefined;

  /** Called with the new open state when the drawer asks to close, controlled or not. */
  onOpenChange?: ((open: boolean) => void) | undefined;

  /**
   * Called when the drawer asks to close, with why.
   *
   * `escape` is the key, `dismiss` the close button or a click on the backdrop, and `programmatic` a
   * consumer closing it from outside. It is called for every close, controlled or not, after
   * `onOpenChange`.
   */
  onClose?: ((reason: DrawerCloseReason) => void) | undefined;

  /**
   * Which edge the drawer slides in from.
   *
   * Logical rather than `left` / `right`: a navigation drawer belongs on the side the reading direction
   * starts from, which is `inline-start` in both scripts without a second prop.
   *
   * @default "inline-start"
   */
  placement?: "inline-start" | "inline-end" | "block-start" | "block-end" | undefined;

  /**
   * Whether the page beside the drawer stays usable.
   *
   * False by default: `modal` is a focus trap and a scroll lock, and both are a real cost to impose
   * on a page. A navigation drawer that traps focus is worse than one that does not, because the user
   * cannot reach the thing they opened the drawer to change.
   *
   * True for the case that genuinely needs it — a destructive confirmation panel, or a filter panel
   * that must be finished with before anything else happens.
   *
   * @default false
   */
  modal?: boolean | undefined;

  /**
   * `none` leaves the inside to you: no space around the content. For a list, a table or a page of its
   * own. The title, the header and the footer keep theirs.
   *
   * @default "md"
   */
  padding?: "md" | "none" | undefined;

  /** What is behind it with `modal`: darker, blurred, or as it was. @default "dim" */
  backdrop?: "dim" | "blur" | "clear" | undefined;

  /**
   * Width or height, as a CSS length.
   *
   * A prop rather than a token because the right value depends entirely on content: a navigation
   * drawer is 16rem, a filter panel is `min(28rem, 100vw)`, and a token cannot be right for both.
   */
  size?: string | undefined;

  /** Leaves room around it and rounds its corners, like a card over the page. @default false */
  floating?: boolean | undefined;

  /** Visible heading, rendered as a real `<h2>`. */
  title?: ReactNode | undefined;

  /**
   * A grab handle on the edge facing the page, for a bottom sheet. Dragging the handle away
   * from the page past a quarter of the panel (or flicking it) dismisses with reason `dismiss`;
   * a shorter drag springs back. Decorative to assistive technology: Escape and the close
   * button are the keyboard paths.
   *
   * @default true for `block-end`, false otherwise
   */
  handle?: boolean | undefined;

  /**
   * Whether a dismiss control is shown in the header.
   *
   * @default true
   */
  showCloseButton?: boolean | undefined;

  /** The older name of `showCloseButton`. @deprecated Use `showCloseButton`. */
  showClose?: boolean | undefined;

  /** Accessible name for the close button, from the i18n catalog by default. */
  closeButtonLabel?: string | undefined;

  /** The older name of `closeButtonLabel`. @deprecated Use `closeButtonLabel`. */
  closeLabel?: string | undefined;

  /** Content pinned to the block-start edge, above the body. */
  header?: ReactNode | undefined;

  /** Content pinned to the block-end edge, below the body. */
  footer?: ReactNode | undefined;

  /**
   * Whether pressing the backdrop closes the drawer.
   *
   * Only when `modal`. A non-modal drawer has no backdrop to press.
   *
   * @default true
   */
  closeOnBackdropPress?: boolean | undefined;

  /** The older name of `closeOnBackdropPress`. @deprecated Use `closeOnBackdropPress`. */
  dismissOnBackdropClick?: boolean | undefined;

  /**
   * Whether Escape closes the drawer. Turn it off only while closing would lose work, and leave another way
   * out that a keyboard can reach.
   *
   * @default true
   */
  closeOnEscape?: boolean | undefined;

  /**
   * Whether focus goes back to where it was when the drawer closes. Turn it off when closing takes the
   * person somewhere else on the page.
   *
   * @default true
   */
  restoreFocus?: boolean | undefined;

  /** Not actionable as a whole. @default false */
  disabled?: boolean | undefined;

  /**
   * Which element receives focus when the drawer opens.
   *
   * `first` is the first focusable thing inside, or the drawer itself if there is none — a drawer
   * whose first focusable element is the close control is correct, and one that focuses the backdrop
   * is not. `container` is the drawer itself, `none` leaves focus where it is, and a ref names one element.
   *
   * @default "first"
   */
  initialFocus?: "first" | "container" | "none" | RefObject<HTMLElement | null> | undefined;

  /** Merged onto the panel, never onto the backdrop. */
  className?: string | undefined;

  /**
   * `slide` moves the panel in from its edge and out again. People who ask for less motion get none.
   *
   * @default "none"
   */
  transition?: "none" | "slide" | undefined;
  /** Replaces the built-in strings, for translation. `UIReloadConfigProvider` sets them for the whole app. */
  messages?: Messages | undefined;

  /** Extra class names per inner part, next to the stable `uir-drawer__<part>` classes. */
  classNames?: PartClassNames<DrawerPart> | undefined;

  /** Inline styles for the panel. Used sparingly. */
  style?: CSSProperties | undefined;

  /** Forwarded to the panel. */
  ref?: Ref<HTMLDivElement> | undefined;
}

export type DrawerCloseReason = "escape" | "dismiss" | "programmatic";

export type DrawerProps = DrawerOwnProps &
  Omit<HTMLAttributes<HTMLDivElement>, keyof DrawerOwnProps | "children">;
