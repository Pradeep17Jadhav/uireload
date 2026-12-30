import type { PartClassNames } from "../../types";
/**
 * Skeleton prop types.
 *
 * The reconciliation this file's props encode — which reference implementation backed each
 * non-obvious choice — is recorded in `docs/references.md`, which is not published.
 */

import type { CSSProperties, HTMLAttributes, ReactNode, Ref } from "react";
import type { Messages } from "../../i18n";

/** What the skeleton is standing in for. */
export type SkeletonVariant = "text" | "rounded" | "pill" | "square" | "circular";

/** Inner parts of a skeleton, for `classNames`: each takes a class next to the stable `uir-skeleton__<part>` one. */
export type SkeletonPart = "root" | "bar" | "shape";

export interface SkeletonOwnProps {
  /**
   * Shape.
   *
   * `text` is a single line of prose, `rounded` a block, `pill` a chip or a round button, `square` a picture that
   * goes to the edges, and `circular` a dot. A skeleton shaped like
   * what it replaces is the entire point: a page that jumps when the content arrives is a page that
   * reflows under the reader.
   *
   * @default "text"
   */
  variant?: SkeletonVariant | undefined;

  /**
   * How many lines.
   *
   * Only meaningful for `variant="text"`, and the only thing that is worth parameterising: one line
   * does not stand in for a paragraph, and a skeleton whose height does not match the content it
   * replaces is a layout shift waiting to happen.
   *
   * @default 1
   */
  lines?: number | undefined;

  /**
   * Width.
   *
   * A CSS length or a percentage. `100%` fills the container; anything less reads as the last line of
   * a paragraph, which is why `text` defaults to less than full width.
   */
  width?: number | string | undefined;

  /**
   * Height, for the non-text variants.
   */
  height?: number | string | undefined;

  /**
   * Whether the shimmer moves.
   *
   * `prefers-reduced-motion` turns it off regardless, in CSS. It is a prop because a skeleton that is
   * on screen for four seconds as several rows is a distraction with no information in it.
   *
   * The same exception the loading indicator in `button.css` makes, and for the same reason: a stopped
   * skeleton still reads as loading — that is what the shape is for — so the animation is made slower
   * rather than removed.
   *
   * @default true
   */
  animate?: boolean | undefined;

  /** How it moves while `animate` is on: a sheen that passes over it, or a slow fade. @default "wave" */
  animation?: "wave" | "pulse" | undefined;

  /**
   * Announced description of what is loading.
   *
   * `aria-label` on a `role="status"` region. The skeleton itself is `aria-hidden`, because a screen
   * reader announcing a grey rectangle says nothing.
   *
   * @default "Loading"
   */
  label?: string | undefined;

  /** Merged onto the component root. */
  className?: string | undefined;

  /** Replaces the built-in strings, for translation. `UIReloadConfigProvider` sets them for the whole app. */
  messages?: Messages | undefined;

  /** Extra class names per inner part, next to the stable `uir-skeleton__<part>` classes. */
  classNames?: PartClassNames<SkeletonPart> | undefined;

  /** Inline styles for the component root. Used sparingly. */
  style?: CSSProperties | undefined;

  /**
   * Forwarded to the root.
   *
   * Named `ref` because it is the element a consumer measures — a skeleton whose box is not the box
   * the content will occupy is not doing its job.
   */
  ref?: Ref<HTMLDivElement> | undefined;
}

export type SkeletonProps = SkeletonOwnProps &
  Omit<HTMLAttributes<HTMLDivElement>, keyof SkeletonOwnProps | "children">;

/**
 * A row of skeletons with the heights of a list.
 *
 * Not a prop of `Skeleton`. `lines` covers the one case that is genuinely a variant — a paragraph — and
 * a `SkeletonGroup` would be a component whose only job is to map an array to `lines`, which is a
 * `.map` in the consumer's own code.
 */
export type SkeletonRow = {
  /** Row width. Defaults to full width. */
  width?: number | string | undefined;
  /** Row height. Defaults to one text line. */
  height?: number | string | undefined;
};

export type SkeletonChildren = ReactNode | undefined;
