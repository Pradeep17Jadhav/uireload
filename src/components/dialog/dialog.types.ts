import type { PartClassNames } from "../../types";
/**
 * Dialog prop types.
 *
 * The reasoning behind each choice is in `README.md`.
 */

import type { CSSProperties, HTMLAttributes, ReactNode, Ref, RefObject } from "react";
import type { Size, Tone } from "../../foundations";
import type { Messages } from "../../i18n";

/**
 * How urgent the dialog is, and therefore what role it takes.
 *
 * Urgency is a separate axis rather than a value state, because deriving the role from the
 * colour couples two independent decisions together.
 *
 * Splitting them means a consumer can say "this is urgent" with a name that means urgency rather
 * than with a colour that means it, and can say "success" without accidentally becoming an
 * assertive live region.
 *
 * `alertdialog` is the consequential one. An `alertdialog` is an assertive live region: assistive
 * technology announces the dialog *as soon as it appears*, interrupting whatever the user was
 * doing. That is correct for a destructive confirmation that must not be missed, and wrong for
 * almost everything else.
 */
export type DialogUrgency = "normal" | "alert";

/**
 * Why the dialog asked to close.
 *
 * The reason is a named value rather than a boolean, because "the user pressed Escape" and
 * "the user pressed the backdrop" are different things to react to and a boolean cannot tell them
 * apart.
 *
 * Named here in the past tense, like `Popover`'s, so the callback reads as a description of what
 * happened rather than as an instruction.
 */
export type DialogCloseReason = "escape" | "backdrop-press";

/**
 * Where focus goes when the dialog opens.
 *
 * The APG dialog pattern says focus moves to the element inside the dialog that is most useful
 * for the interaction, and that is often not the first one. A delete confirmation should focus
 * Cancel, not the heading and not the destructive button.
 */
export type DialogInitialFocus = "auto" | "container";

/** A fixed width cap, on the shared layout breakpoints. */
export type DialogMaxWidth = "xs" | "sm" | "md" | "lg" | "xl";

/** Where a tall dialog scrolls: inside the surface (`paper`) or the whole overlay (`body`). */
export type DialogScroll = "paper" | "body";

/** Inner parts of a dialog, for `classNames`: each takes a class next to the stable `uir-dialog__<part>` one. */
export type DialogPart =
  | "root"
  | "backdrop"
  | "close"
  | "content"
  | "footer"
  | "header"
  | "header-content"
  | "scroller"
  | "title";

export interface DialogOwnProps {
  /**
   * Controlled open state. `undefined` means uncontrolled; see `useControllableState`.
   *
   * When closed, nothing is rendered unless `prerender` is set — see `Popover` for why an inert surface is worse than no
   * surface.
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

  /** Initial state when uncontrolled. @default false */
  defaultOpen?: boolean | undefined;

  /** Called whenever the component intends to change `open`. */
  onOpenChange?: ((open: boolean) => void) | undefined;

  /**
   * Called when the dialog asks to close, with why.
   *
   * Fires for Escape and for a backdrop press, and always fires regardless of whether the close
   * is accepted — use `onOpenChange` to veto.
   */
  onClose?: ((reason: DialogCloseReason) => void) | undefined;

  /**
   * How urgent this is. `alert` takes `role="alertdialog"`, which announces the dialog as soon as
   * it appears.
   *
   * @default "normal"
   */
  urgency?: DialogUrgency | undefined;

  /**
   * Visible heading, and the element `aria-labelledby` points at.
   *
   * Strongly recommended: a dialog with no name is announced as "dialog" and nothing else. Pass
   * `label` for the case where the heading is rendered by the consumer instead.
   */
  title?: ReactNode | undefined;

  /** Accessible name, applied as `aria-label` when there is no `title`. */
  label?: string | undefined;

  /**
   * Intent of the surface's border and the footer.
   *
   * This is the *visual* tone and is deliberately separate from {@link urgency}. A single
   * `state` value that drives both the role and the colour makes a negative dialog red *and*
   * assertive whether or not that was meant. Splitting them is the point of the two axes existing
   * at all.
   *
   * @default "neutral"
   */
  tone?: Tone | undefined;

  /**
   * Maximum width.
   *
   * A dialog's size is a content decision, not an emphasis one, so this is the shared `Size`
   * scale read as a width rather than a height — and it is why there is no `variant`.
   * `lg` is wide enough for a form; below 30rem the surface goes edge to edge instead, which is
   * what a phone user expects from a modal.
   *
   * The size does not change the padding, type scale or control sizes: a dialog containing one
   * field and a dialog containing a form should use the same controls, so the two read as one
   * system. Set `data-size` from your own CSS if you need it to.
   *
   * @default "md"
   */
  size?: Size | undefined;

  /**
   * A width cap on the layout breakpoints: `xs` 444px, `sm` 600px, `md` 900px, `lg` 1200px,
   * `xl` 1536px; `false` for no cap beyond the viewport. Overrides `size` when set.
   */
  maxWidth?: DialogMaxWidth | false | undefined;

  /** Take the full width of the cap rather than shrinking to the content. @default false */
  fullWidth?: boolean | undefined;

  /** Cover the whole viewport, with no radius and no margin. @default false */
  fullScreen?: boolean | undefined;

  /** Fills the screen on small windows only: under 600px with `sm`, under 900px with `md`. For long forms. */
  fullScreenBelow?: "sm" | "md" | undefined;

  /** `top` keeps it near the top, so that it does not move when what is in it grows, as in a search. @default "center" */
  placement?: "center" | "top" | undefined;

  /**
   * `none` leaves the inside to you: no space around the content. For a list, a table or a page of its
   * own. The title, the header and the footer keep theirs.
   *
   * @default "md"
   */
  padding?: "md" | "none" | undefined;

  /** What is behind it: darker, blurred, or as it was. @default "dim" */
  backdrop?: "dim" | "blur" | "clear" | undefined;

  /**
   * Where a tall dialog scrolls. `paper` keeps the header and footer in view and scrolls the
   * content; `body` lets the whole dialog grow and scrolls the overlay instead.
   *
   * @default "paper"
   */
  scroll?: DialogScroll | undefined;

  /**
   * Where focus goes on open.
   *
   * `auto` focuses the first tabbable descendant, or the dialog itself when there is none —
   * which is why an empty dialog is still usable. `container` always focuses the dialog, for the
   * case where focusing the first button would put a keyboard user one keystroke from a
   * destructive action. A ref focuses that element, such as the Cancel button.
   *
   * @default "auto"
   */
  initialFocus?: DialogInitialFocus | RefObject<HTMLElement | null> | undefined;

  /**
   * Restores focus to the element that had it before the dialog opened.
   *
   * Set this to `false` when the trigger was removed, or when something else takes focus on
   * close.
   *
   * @default true
   */
  restoreFocus?: boolean | undefined;

  /**
   * Closes when the user presses Escape.
   *
   * On by default, and it should stay on. A dialog that cannot be dismissed with Escape strands a
   * keyboard user inside it.
   *
   * @default true
   */
  closeOnEscape?: boolean | undefined;

  /**
   * Closes when the user presses the backdrop.
   *
   * On by default. For a destructive confirmation, turn it off — a stray click should not discard
   * the user's work.
   *
   * @default true
   */
  closeOnBackdropPress?: boolean | undefined;

  /** Rendered at the top of the surface, above the heading. */
  header?: ReactNode | undefined;

  /**
   * Rendered at the bottom, in a footer row.
   *
   * Where action buttons belong. The footer is not sticky by default; it
   * scrolls with the content, which is right for a short dialog and wrong for a long one.
   */
  footer?: ReactNode | undefined;

  /**
   * A button that closes the dialog.
   *
   * Rendered inside the header, `aria-hidden` is *not* applied to it — this is a real control, and
   * hiding it from assistive technology would leave a keyboard user with no way out but the footer
   * actions. Give it a label; `aria-label="Close"` is applied only if you supply none.
   *
   * @default false
   */
  showCloseButton?: boolean | undefined;

  /** Accessible name for the close button, from the i18n catalog by default. */
  closeButtonLabel?: string | undefined;

  /** Rendered inside the surface, in the content region. */
  children?: ReactNode | undefined;

  /** Merged onto the surface element. */
  className?: string | undefined;

  /** Replaces the built-in strings, for translation. `UIReloadConfigProvider` sets them for the whole app. */
  messages?: Messages | undefined;

  /** Extra class names per inner part, next to the stable `uir-dialog__<part>` classes. */
  classNames?: PartClassNames<DialogPart> | undefined;

  /** Inline styles for the surface element. Used sparingly. */
  style?: CSSProperties | undefined;

  /**
   * Forwarded to the surface element.
   *
   * The surface is the element that carries `role`, so `aria-label` and `className` belong there.
   */
  ref?: Ref<HTMLDivElement> | undefined;
}

export type DialogProps = DialogOwnProps &
  Omit<HTMLAttributes<HTMLDivElement>, keyof DialogOwnProps | "title" | "role">;

/** `DialogTitle`: the heading, which names the dialog. */
export type DialogTitleProps = HTMLAttributes<HTMLHeadingElement> & {
  /** Forwarded to the root element. */
  ref?: Ref<HTMLHeadingElement> | undefined;
};

/** `DialogContent`: the scrolling body. */
export type DialogContentProps = HTMLAttributes<HTMLDivElement> & {
  /** Rules above and below the content. */
  dividers?: boolean | undefined;
  /** Forwarded to the root element. */
  ref?: Ref<HTMLDivElement> | undefined;
};

/** `DialogActions`: the button row. */
export type DialogActionsProps = HTMLAttributes<HTMLDivElement> & {
  /** Forwarded to the root element. */
  ref?: Ref<HTMLDivElement> | undefined;
};
