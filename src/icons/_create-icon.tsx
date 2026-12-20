/**
 * Shared icon machinery. Private.
 *
 * The `_` prefix keeps this module out of the export map, the entry-point list and the
 * published surface, which is the same signal `_template` uses in `src/components`.
 * Every icon module is one call to one of the two factories below, so all of
 * them share one accessibility contract, one sizing contract and one class name and
 * cannot drift apart.
 */

import { forwardRef, useId } from "react";
import type { CSSProperties, ReactNode, Ref, SVGProps } from "react";
import { isSize } from "../foundations";
import type { Size } from "../types";

/*
 * Imported from the module rather than from `src/internal`.
 *
 * The barrel is right for components, which need most of it. An icon needs one
 * twenty-line function, and going through the barrel drags the focus trap, the overlay
 * positioning maths and the scroll lock into every icon's chunk - fifteen kilobytes a
 * consumer of a single glyph never runs.
 */
import { cx } from "../internal/classnames";

/**
 * Size.
 *
 * The three token names resolve to `--uir-icon-size-*`, so an icon in a control matches
 * the control it sits in. Any other string is a CSS length and is applied directly, which
 * is what makes an icon usable outside a control - in prose, in a gallery, at 3rem.
 *
 * Omitted entirely means `1em`, so an icon beside text is the size of that text without
 * the consumer having to say so.
 */
export type IconSize = Size | (string & {});

export interface IconOwnProps {
  /**
   * Size: `sm` | `md` | `lg` for the shared icon tokens, or any CSS length.
   *
   * @default "1em"
   */
  size?: IconSize | undefined;

  /**
   * Accessible name.
   *
   * Supplying it makes the icon an image with a name (`role="img"` plus a `<title>`).
   * Omitting it makes the icon decorative, which is what an icon beside a visible label
   * almost always is: a screen reader announcing "image, settings" immediately before the
   * word "Settings" is noise, not information.
   *
   * A decorative icon is removed from the accessibility tree entirely. An icon that is
   * the only content of a control is not decorative and needs this, or `aria-label` on
   * the control around it.
   */
  title?: string | undefined;

  /** Merged onto the `<svg>`. */
  className?: string | undefined;

  /** Inline styles for the `<svg>`. `size` is merged in first, so this wins. */
  style?: CSSProperties | undefined;

  /** Forwarded to the `<svg>` element. */
  ref?: Ref<SVGSVGElement> | undefined;
}

export type IconProps = IconOwnProps &
  Omit<SVGProps<SVGSVGElement>, keyof IconOwnProps | "children">;

/**
 * Presentation attributes a single icon overrides.
 *
 * Applied to the `<svg>`, so a consumer can still override any of them per instance.
 */
export interface IconTuning {
  fill?: string;
  stroke?: string;
  strokeWidth?: number;
  strokeLinecap?: "round" | "butt" | "square";
  strokeLinejoin?: "round" | "bevel" | "miter";
}

/** Every icon is drawn on this grid, so the set shares one optical scale. */
export const VIEW_BOX = "0 0 24 24";

/** The one stroke weight of the set, for outlines, lines and knockouts alike. */
export const LINE_WEIGHT = 1.75;

/** Line tuning, shared by every outlined and single-form icon. */
export const LINE_TUNING: IconTuning = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: LINE_WEIGHT,
  strokeLinecap: "round",
  strokeLinejoin: "round",
};

/** Props of the shared `<svg>` renderer. */
export interface SvgBaseProps extends IconProps {
  /** Presentation defaults, applied before consumer attributes. */
  tuning: IconTuning;
  /** The coordinate system. */
  viewBox?: string | undefined;
  /** Content; a function receives a per-instance id for masks. */
  content: ReactNode | ((id: string) => ReactNode);
}

/**
 * The `<svg>` every icon renders, with the accessibility and sizing contract.
 *
 * Shared by the generated set, the public `Icon` component and `createIcon`, so all three
 * behave identically.
 */
export const SvgBase = forwardRef<SVGSVGElement, SvgBaseProps>(function SvgBase(
  { size, title, className, style, tuning, viewBox = VIEW_BOX, content, ...rest },
  ref
) {
  const { fill, stroke, strokeWidth, strokeLinecap, strokeLinejoin } = tuning;

  /*
   * `useId` is called unconditionally (the rules of hooks), and only consumed by a glyph
   * that cuts detail out of a solid body. It is stable across server and client, so a mask
   * id never mismatches on hydration.
   */
  const id = `uir-i${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;

  /*
   * A named icon is an image; an unnamed one is decoration. Both halves are set together:
   * a `role="img"` with no name is announced as an unlabelled image, which is the one
   * outcome worse than either alternative.
   */
  const named = title !== undefined && title !== "";

  /*
   * A token size is a `data-*` hook so the value lives in CSS and stays overridable; a raw
   * length has no token to key on and becomes an inline size.
   */
  const token = isSize(size) ? size : undefined;
  const length = token === undefined && size !== undefined ? size : undefined;

  const fromSize: CSSProperties | undefined =
    length === undefined ? undefined : { inlineSize: length, blockSize: length };

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox={viewBox}
      width="1em"
      height="1em"
      // `focusable="false"` alongside `aria-hidden`, so an older engine cannot put a
      // decorative SVG in the tab order on the strength of the image role alone.
      focusable="false"
      role={named ? "img" : undefined}
      aria-hidden={named ? undefined : true}
      fill={fill}
      stroke={stroke}
      strokeWidth={strokeWidth}
      strokeLinecap={strokeLinecap}
      strokeLinejoin={strokeLinejoin}
      // Consumer attributes land last so `fill`, `stroke` and `strokeWidth` can be
      // overridden on one instance without forking the set.
      {...rest}
      ref={ref}
      className={cx("uir-icon", className)}
      style={fromSize === undefined ? style : { ...fromSize, ...style }}
      data-size={token}
    >
      {named ? <title>{title}</title> : null}
      {typeof content === "function" ? content(id) : content}
    </svg>
  );
});

/** A named icon component around {@link SvgBase}. */
export function svgIcon(
  name: string,
  content: ReactNode | ((id: string) => ReactNode),
  tuning: IconTuning,
  viewBox: string = VIEW_BOX
) {
  const Icon = forwardRef<SVGSVGElement, IconProps>(function Icon(props, ref) {
    return <SvgBase {...props} ref={ref} tuning={tuning} viewBox={viewBox} content={content} />;
  });

  Icon.displayName = `${name}Icon`;

  return Icon;
}

/**
 * One piece of a glyph: a role and its path data.
 *
 * | Role | Outlined           | Filled                           |
 * | ---- | ------------------ | -------------------------------- |
 * | `s`  | stroked            | filled and stroked (a solid body) |
 * | `k`  | stroked            | stroked out of the body (a cut)  |
 * | `kf` | filled             | filled out of the body (a hole)  |
 * | `l`  | stroked            | stroked                          |
 * | `f`  | filled             | filled                           |
 * | `o`  | stroked            | omitted (the body already says it) |
 * | `g`  | omitted            | a gap: filled and stroked out    |
 *
 * The same list draws both forms, which is what keeps a pair a pair: the filled form is
 * the outline with its bodies filled, never a second drawing.
 */
export type GlyphRole = "s" | "k" | "kf" | "l" | "f" | "o" | "g";
export type GlyphPart = readonly [GlyphRole, string];

const FILL_ONLY = { fill: "currentColor", stroke: "none" } as const;

function outlinedParts(parts: readonly GlyphPart[]): ReactNode {
  return parts.map(([role, d], index) => {
    if (role === "g") return null;
    return role === "f" || role === "kf" ? (
      <path key={index} d={d} {...FILL_ONLY} />
    ) : (
      <path key={index} d={d} />
    );
  });
}

/** Whether a filled glyph cuts anything out of its bodies. */
function cuts(parts: readonly GlyphPart[]): boolean {
  return parts.some(([role]) => role === "k" || role === "kf" || role === "g");
}

const WHITE = "#fff";
const BLACK = "#000";

/*
 * The mask paints with literal white and black because a mask reads luminance, not
 * colour: those two values mean "keep" and "cut", and are never seen. The visible paint is
 * the one rectangle behind it, in `currentColor`.
 */
function maskPart([role, d]: GlyphPart, index: number): ReactNode {
  switch (role) {
    case "s":
      return <path key={index} d={d} fill={WHITE} stroke={WHITE} />;
    case "k":
      return <path key={index} d={d} fill="none" stroke={BLACK} />;
    case "kf":
      return <path key={index} d={d} fill={BLACK} stroke="none" />;
    case "g":
      return <path key={index} d={d} fill={BLACK} stroke={BLACK} />;
    case "l":
      return <path key={index} d={d} fill="none" stroke={WHITE} />;
    case "f":
      return <path key={index} d={d} fill={WHITE} stroke="none" />;
    default:
      return null;
  }
}

function plainPart([role, d]: GlyphPart, index: number): ReactNode {
  switch (role) {
    case "s":
      return <path key={index} d={d} stroke="currentColor" />;
    case "l":
      return <path key={index} d={d} fill="none" stroke="currentColor" />;
    case "f":
      return <path key={index} d={d} />;
    default:
      return null;
  }
}

/**
 * A `Filled` icon.
 *
 * Bodies are filled and stroked at the shared weight, so a filled glyph has exactly the
 * footprint of its outline. Detail inside a body is cut out through a mask, so it shows
 * whatever is behind the icon rather than a guessed background colour.
 */
export function filledIcon(name: string, parts: readonly GlyphPart[]) {
  const tuning: IconTuning = {
    fill: "currentColor",
    strokeWidth: LINE_WEIGHT,
    strokeLinecap: "round",
    strokeLinejoin: "round",
  };

  if (!cuts(parts)) return svgIcon(name, parts.map(plainPart), tuning);

  return svgIcon(
    name,
    (id) => (
      <>
        <mask id={id} maskUnits="userSpaceOnUse" x="0" y="0" width="24" height="24">
          {parts.map(maskPart)}
        </mask>
        <rect width="24" height="24" mask={`url(#${id})`} />
      </>
    ),
    tuning
  );
}

/**
 * An `Outlined` icon, or a glyph with only one form.
 *
 * A 1.75 stroke with round caps and joins. The weight is the same everywhere in the set,
 * because an outline that is 2 in one icon and 1.5 in the next does not read as two
 * weights, it reads as two sets.
 */
export function outlinedIcon(name: string, parts: readonly GlyphPart[]) {
  return svgIcon(name, outlinedParts(parts), LINE_TUNING);
}
