import type { PartClassNames } from "../../types";
/**
 * Tab bar prop types.
 *
 * The reconciliation this file's props encode — which reference implementation backed each
 * non-obvious choice — is recorded in `docs/references.md`, which is not published.
 */

import type { CSSProperties, HTMLAttributes, ReactNode, Ref } from "react";
import type { Size, Tone } from "../../foundations";
import type { Messages } from "../../i18n";

/** One tab. */
export interface TabItem {
  /** `data-*` attributes for the tab, such as a test id. */
  [data: `data-${string}`]: string | undefined;
  /**
   * The value reported by `onValueChange`. Required and stable, and it must be unique within the bar.
   */
  value: string;

  /** What the user reads. */
  label: ReactNode;
  /** An icon before the label. Decorative. */
  icon?: ReactNode | undefined;
  /** Leaves the cross out with `false`, when the bar has `onClose`. */
  closable?: boolean | undefined;

  /**
   * Not selectable.
   *
   * A disabled tab is skipped by the arrow keys and by `Home` / `End`. It stays rendered and stays
   * visible — a tab strip with a gap in it is a tab strip whose positions move, and one with a tab
   * missing entirely is a tab strip that lies about what the section contains.
   */
  disabled?: boolean | undefined;

  /**
   * Small text beside the label, for a count or a unit.
   *
   * Rendered inside the tab's label, so it is part of the accessible name. A count inside a tab that
   * a screen reader does not announce is a count only sighted users see.
   */
  badge?: ReactNode | undefined;

  /**
   * Advisory intent of the selected tab's underline.
   *
   * Per-tab rather than per-bar, because a tab strip routinely mixes states — a "3 errors" tab
   * beside a normal one — and a single bar-wide tone cannot express it.
   */
  tone?: Tone | undefined;

  /**
   * Announced name for the tab, when `label` is not plain text.
   *
   * Required only when `label` contains elements or images: a tab's accessible name comes from its
   * content, and arbitrary content often yields nothing useful.
   */
  textValue?: string | undefined;

  /**
   * The panel this tab reveals.
   *
   * Rendered inside a `tabpanel` this component owns, with `role="tabpanel"` and
   * `aria-labelledby` pointing back at the tab. Passing the panel rather than a render prop means the
   * component controls the association, which is the part that is easy to get wrong by hand.
   *
   * When omitted, the tab renders without a panel and the consumer renders their own.
   */
  panel?: ReactNode | undefined;
}

/** Inner parts of a tab bar, for `classNames`: each takes a class next to the stable `uir-tab-bar__<part>` one. */
export type TabBarPart =
  "root" | "badge" | "label" | "panel" | "strip" | "tab" | "icon" | "close" | "actions";

export interface TabBarOwnProps {
  /** Accessible name for the whole tab bar. */
  label?: string | undefined;

  /** The tabs. */
  items: readonly TabItem[];

  /**
   * Controlled selected value. `undefined` means uncontrolled.
   *
   * `null` is not accepted. A tab bar with nothing selected has no correct state: a `tablist` must
   * have exactly one selected tab for the association to mean anything, and representing "none" would
   * produce a bar whose panels are all `aria-hidden`.
   */
  value?: string | undefined;

  /** Initial selection when uncontrolled. The first selectable item when omitted. */
  defaultValue?: string | undefined;

  /** Called with the newly selected value. */
  onValueChange?: ((value: string) => void) | undefined;

  /**
   * Lets the user put the tabs in another order, by dragging one or with Alt and an arrow key. Called with
   * the values in their new order. Reorder `items` by it.
   */
  onReorder?: ((order: string[]) => void) | undefined;

  /** Adds a cross to each tab, for pages or files that people open and close. The Delete key does the same. Take the tab out of `items`. */
  onClose?: ((value: string) => void) | undefined;

  /** Something at the end of the row, such as a button that adds a tab. */
  actions?: ReactNode | undefined;

  /** Replaces the built-in strings, for translation. `UIReloadConfigProvider` sets them for the whole app. */
  messages?: Messages | undefined;

  /**
   * Whether the panels are rendered only for the selected tab.
   *
   * Off by default. Hiding a panel removes it from the accessibility tree and from find-in-page, so a
   * user searching the page for text they can see in another tab cannot find it. Mounting every panel
   * costs the consumer's own code; the choice is theirs.
   *
   * @default false
   */
  lazy?: boolean | undefined;

  /**
   * Layout direction.
   *
   * Also selects the arrow-key axis: `horizontal` responds to Left/Right, `vertical` to Up/Down.
   *
   * @default "horizontal"
   */
  orientation?: "horizontal" | "vertical" | undefined;

  /**
   * The look of the strip.
   *
   * `underline` draws a line under the selected tab. `pill` puts the tabs in a tinted track and raises the
   * selected one, for switching a small area such as a card. `enclosed` joins the selected tab to the panel
   * under it. `soft` tints the selected tab and `solid` fills it, with no line under the strip.
   * `indicatorPosition` has an effect on `underline` alone.
   *
   * @default "underline"
   */
  variant?: "underline" | "pill" | "enclosed" | "soft" | "solid" | undefined;

  /** Colour of the selected tab, for tabs that have no `tone` of their own. @default "primary" */
  tone?: Tone | undefined;

  /** Height and text size of the tabs. @default "md" */
  size?: Size | undefined;

  /** Shares the width of the strip evenly between the tabs. @default false */
  fullWidth?: boolean | undefined;

  /**
   * Which edge the selection indicator sits on.
   *
   * Automatic by default and named in logical terms, so a `vertical` bar puts it on the inline-end
   * edge — the indicator has to be on the edge the tabs advance toward, and that edge is not the same
   * one in both orientations.
   *
   * @default "auto"
   */
  indicatorPosition?: "auto" | "block-end" | "block-start" | "inline-end" | undefined;

  /**
   * Whether the strip scrolls horizontally when the tabs do not fit.
   *
   * On by default, because a tab strip that wraps puts two tabs on one line and stops being a strip.
   * Overflowing tabs move out of reach entirely, and hidden tabs are not discoverable.
   *
   * @default true
   */
  scrollable?: boolean | undefined;

  /**
   * Which way the activation key moves selection.
   *
   * `auto` follows the platform: on a horizontal bar Enter or Space activates the focused tab,
   * on a vertical one ArrowUp/ArrowDown do. `automatic` selects the tab that gets focus, and `manual`
   * waits for Enter or Space, on either. Set one of them when a design insists, which
   * `Select` does — typing commits there, because a listbox has no concept of activation.
   *
   * @default "auto"
   */
  activation?: "auto" | "automatic" | "manual" | undefined;

  /** Not actionable. Every tab leaves the tab order. @default false */
  disabled?: boolean | undefined;

  /** Merged onto the component root, never onto a tab. */
  className?: string | undefined;

  /** Extra class names per inner part, next to the stable `uir-tab-bar__<part>` classes. */
  classNames?: PartClassNames<TabBarPart> | undefined;

  /** Inline styles for the component root. Used sparingly. */
  style?: CSSProperties | undefined;

  /** Forwarded to the `<div role="tablist">`. */
  ref?: Ref<HTMLDivElement> | undefined;
}

export type TabBarProps = TabBarOwnProps &
  Omit<HTMLAttributes<HTMLDivElement>, keyof TabBarOwnProps | "children">;
