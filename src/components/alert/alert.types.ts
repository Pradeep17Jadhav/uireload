/**
 * Alert prop types.
 *
 * The reconciliation this file's props encode — which reference implementation backed each
 * non-obvious choice — is recorded in `docs/references.md`, which is not published.
 */

import type { CSSProperties, HTMLAttributes, ReactNode, Ref } from "react";
import type { Size, Tone } from "../../foundations";
import type { PartClassNames, PartSlotProps } from "../../internal/slots";
import type { Messages } from "../../i18n";

/**
 * How insistently the alert announces itself.
 *
 * Separate from `tone`, and deliberately: an error that is `assertive` *and* `danger` would be two
 * props agreeing about one thing, and a consumer who sets one and forgets the other gets an error
 * that interrupts or an info banner that shouts.
 */
/** How loud it looks. A page of solid alerts is a page of stop signs. */
export type AlertVariant = "soft" | "outline" | "solid" | "line" | "accent";

/** Inner parts of an alert, for `classNames` and `slotProps`. */
export type AlertPart = "root" | "icon" | "body" | "title" | "message" | "action" | "dismiss";

export type AlertUrgency = "polite" | "assertive";

export interface AlertOwnProps {
  /** The message. The only required prop. */
  children?: ReactNode | undefined;

  /**
   * What the alert is about.
   *
   * `alert` for `urgency="assertive"`, `status` for `polite`.
   *
   * This is not a stylistic choice. `role="alert"` is an implicit `aria-live="assertive"` region and
   * `role="status"` is `polite`, so the role and the urgency are the same fact stated twice — and a
   * component that let them disagree would produce an error banner that waits its turn to be read.
   *
   * @default derived: "alert" for `tone="danger"`, "status" otherwise
   */
  role?: "alert" | "status" | undefined;

  /**
   * Whether the message interrupts.
   *
   * `assertive` for `tone="danger"` — the one tone here that means "this will cost you" — and `polite`
   * for everything else. Assertive interrupts a screen reader mid-sentence, which is only worth it for
   * something the user must know about immediately.
   */
  urgency?: AlertUrgency | undefined;

  /**
   * Advisory intent.
   *
   * Every library tone. `info`, `success`, `warning` and `danger` each draw their own glyph shape
   * (a circled "i", a circled tick, a triangle, an octagon), so the status does not depend on
   * colour alone. `primary` and `secondary` take the information glyph; `neutral` takes none.
   *
   * @default "info"
   */
  tone?: Tone | undefined;

  /**
   * How loud it looks.
   *
   * `soft` is the tone's pale fill, `outline` a tone border on the surface, `solid` a filled tone and `line` a
   * bar at the start (`accent` is its older name). A page of solid
   * alerts is a page of stop signs, so solid is for the one thing that is actually wrong.
   *
   * @default "soft"
   */
  variant?: AlertVariant | undefined;

  /**
   * `sm` has less space and smaller text, for a message inside a form or a card. `lg` has more, for one that
   * has a part of the page to itself.
   *
   * @default "md"
   */
  size?: Size | undefined;

  /** Goes from edge to edge without corners, for a message about the whole page or app. @default false */
  banner?: boolean | undefined;

  /**
   * Visible heading above the message.
   *
   * Rendered as a real heading element so the alert appears in a screen reader's heading list, which
   * is how a user skips past it to the content they came for.
   */
  title?: ReactNode | undefined;

  /**
   * Which heading level the title uses.
   *
   * `h3` by default because an alert is nested inside a section and should not outrank it. A consumer
   * with a different document outline sets it.
   *
   * @default "h3"
   */
  titleAs?: "h2" | "h3" | "h4" | "h5" | "h6" | undefined;

  /** Trailing actions — "Retry", "Dismiss", "View details". */
  action?: ReactNode | undefined;

  /** `end` puts the action in line with the message, when there is room. @default "below" */
  actionPlacement?: "below" | "end" | undefined;

  /**
   * Whether a dismiss control is shown.
   *
   * Off by default. An alert that dismisses itself is a message the user can lose, and an alert is
   * almost always information they need to still have. The close control is for the ones that really
   * are dismissible.
   *
   * @default false
   */
  dismissible?: boolean | undefined;

  /**
   * Announced name for the dismiss control.
   *
   * @default "Close"
   */
  dismissLabel?: string | undefined;

  /** Called when the dismiss control is activated. The alert does not remove itself. */
  onDismiss?: (() => void) | undefined;

  /**
   * Leading adornment.
   *
   * A tone glyph when absent, suppressed for `tone="neutral"` — an information mark beside text that
   * says nothing is decoration. Pass `false` to hide the glyph for any tone.
   */
  icon?: ReactNode | false | undefined;

  /** Merged onto the component root. */
  className?: string | undefined;

  /** Replaces the built-in strings, for translation. `UIReloadConfigProvider` sets them for the whole app. */
  messages?: Messages | undefined;

  /** Extra class names per inner part, next to the stable `uir-alert__<part>` classes. */
  classNames?: PartClassNames<AlertPart> | undefined;

  /** Native attributes per inner part. */
  slotProps?: PartSlotProps<AlertPart> | undefined;

  /** Inline styles for the component root. Used sparingly. */
  style?: CSSProperties | undefined;

  /** Forwarded to the root. */
  ref?: Ref<HTMLDivElement> | undefined;
}

export type AlertProps = AlertOwnProps &
  Omit<HTMLAttributes<HTMLDivElement>, keyof AlertOwnProps | "children">;
