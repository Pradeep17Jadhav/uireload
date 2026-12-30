import type { PartClassNames } from "../../types";
/**
 * Avatar prop types.
 *
 * The reconciliation this file's props encode — which reference implementation backed each
 * non-obvious choice — is recorded in `docs/references.md`, which is not published.
 */

import type { CSSProperties, HTMLAttributes, ImgHTMLAttributes, ReactNode, Ref } from "react";
import type { Tone } from "../../foundations";
import type { Messages } from "../../i18n";

/**
 * Shape. `circular` for people. `rounded` and `square` for teams, products and companies, so that the two
 * are told apart in a list.
 */
export type AvatarShape = "circular" | "rounded" | "square";

/** Whether someone can be reached. */
export type AvatarStatus = "online" | "away" | "busy" | "offline";

/**
 * Size.
 *
 * Its own five-step ladder rather than the shared `Size`, and the reason is the top of it.
 *
 * `--uir-control-height-*` tops out at 2.75rem, because a control taller than that is not a control —
 * it is a panel. An avatar has no such ceiling: an avatar is a picture of a person, it appears beside
 * prose at whatever size the layout needs, and the sizes that actually matter are the large ones. A
 * gallery header, a comment byline and a 48px avatar in a table row are all ordinary, and none of
 * them fits inside a control height.
 *
 * So `xs` and `xl` are added either side of the shared three. `sm` / `md` / `lg` keep the control
 * heights so an avatar still lines up with the button beside it, and `xl` goes to 4rem, which is
 * large enough to head a section without ceasing to read as the same component as an `lg`.
 */
export type AvatarSize = "xs" | "sm" | "md" | "lg" | "xl";

/** Inner parts of a avatar, for `classNames`: each takes a class next to the stable `uir-avatar__<part>` one. */
export type AvatarPart = "root" | "badge" | "glyph" | "image" | "initials" | "status";

export interface AvatarOwnProps {
  /**
   * Image source.
   *
   * Rendered as a real `<img>` with `alt`, and the initials are the fallback for when it is missing
   * or fails to load. An avatar's image failing is normal — a revoked gravatar, a moved file — and a
   * broken-image glyph is a worse answer than the initials the component already has.
   */
  src?: string | undefined;

  /**
   * Image alt text.
   *
   * The person's name when the avatar identifies a person, because the image *is* that person's
   * likeness and a screen reader announcing "photograph" has said nothing.
   *
   * Empty string when the avatar is decorative — beside a name that is already visible. An `alt=""` is
   * not a missing alt; it is the correct declaration that the image carries no information.
   *
   * @default ""
   */
  alt?: string | undefined;

  /**
   * Up to two initials, shown when there is no image.
   *
   * Rendered as text inside the avatar, so it is part of the accessible name whether or not `alt` is
   * set — the alternative is an avatar announced as an empty shape beside a name.
   */
  initials?: string | undefined;

  /**
   * Shape. `circular` for people, `rounded` or `square` for teams and companies.
   *
   * @default "circular"
   */
  shape?: AvatarShape | undefined;

  /** The older name of `shape`. @deprecated Use `shape`. */
  variant?: AvatarShape | undefined;

  /**
   * Size.
   *
   * `xs` … `xl`. See `AvatarSize`: the shared control ladder tops out at 2.75rem because a taller
   * control is a panel, which is the right ceiling for a button and the wrong one for a picture of a
   * person. `sm` / `md` / `lg` keep the control heights so an avatar still lines up with the control
   * beside it.
   *
   * A number is a diameter in pixels and a string any CSS length; the initials scale with it.
   *
   * @default "md"
   */
  size?: AvatarSize | number | (string & {}) | undefined;

  /**
   * How the image fills the avatar. `contain` suits logos, which should not be cropped.
   *
   * @default "cover"
   */
  fit?: "cover" | "contain" | undefined;

  /**
   * Fallback content when there is no image (or it failed): an icon, or initials computed by the
   * caller. `initials` wins when both are given.
   */
  children?: ReactNode;

  /** Props for the inner image, such as `loading` or `onError`. */
  slotProps?:
    | {
        /** Attributes for the `<img>`. */
        img?: ImgHTMLAttributes<HTMLImageElement> | undefined;
      }
    | undefined;

  /**
   * Fill when there is no image. `auto` takes one of the tones by the name in `alt` or the initials, always
   * the same one for the same name, so that people in a list are easier to tell apart.
   *
   * @default "neutral"
   */
  tone?: Tone | "auto" | undefined;

  /**
   * Whether the whole avatar is activatable.
   *
   * Renders a `<button type="button">` — one tab stop, Space and Enter activate it natively. The common
   * case is an avatar that opens a profile menu, and a `<div>` with a click handler gets close to that
   * while losing the platform's activation semantics.
   *
   * @default false
   */
  interactive?: boolean | undefined;

  /**
   * Trailing badge — a presence dot, a count.
   *
   * Rendered outside the avatar's box and `aria-hidden`: a presence dot has no announcement, and a
   * count that matters belongs in the avatar's name or beside it, not in a corner that a screen reader
   * meets as an unlabelled shape.
   */
  badge?: ReactNode | undefined;

  /** Whether the person can be reached, as a mark in the corner that is also read out. `badge` goes before it. */
  status?: AvatarStatus | undefined;

  /** Replaces the built-in strings, for translation. `UIReloadConfigProvider` sets them for the whole app. */
  messages?: Messages | undefined;

  /** Not actionable. Native `disabled` when interactive. @default false */
  disabled?: boolean | undefined;

  /** Merged onto the component root, never onto the image. */
  className?: string | undefined;

  /** Extra class names per inner part, next to the stable `uir-avatar__<part>` classes. */
  classNames?: PartClassNames<AvatarPart> | undefined;

  /** Inline styles for the component root. Used sparingly. */
  style?: CSSProperties | undefined;

  /**
   * Forwarded to the interactive element when there is one, and to the root otherwise.
   *
   * `Ref<HTMLElement>` because `interactive` decides the element, so a narrower ref would make the
   * button variant untypeable.
   */
  ref?: Ref<HTMLElement> | undefined;
}

export type AvatarProps = AvatarOwnProps & Omit<HTMLAttributes<HTMLElement>, keyof AvatarOwnProps>;
