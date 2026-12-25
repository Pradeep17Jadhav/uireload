/**
 * Tile.
 *
 * A surface that groups related content. A `<div>` when it is only a surface, a `<button>` or an
 * `<a>` when it is activatable — because "the whole card is clickable" is a real interaction and the
 * only correct way to express it is with the element that means it.
 */

import { forwardRef, useRef } from "react";
import { cx, useDefaultProps, useIsomorphicLayoutEffect } from "../../internal";

/*
 * NOTE: this file deliberately does NOT import "./tile.css".
 *
 * Component CSS is assembled into `uireload/styles.css` by `scripts/bundle-css.mjs`.
 */

import type { TileProps } from "./tile.types";

/** Whether a slot has anything to render. */
function isRenderable(node: unknown): boolean {
  return node !== undefined && node !== null && node !== false;
}

/**
 * A bordered surface that groups related content: the library's card.
 *
 * **Use when** content needs its own box, with an optional header and footer.
 *
 * **Use instead:** `ActionCard` for a card with an icon, title and link, `Box` for spacing
 * without a surface.
 *
 * **Note:** With `href` or `interactive` the whole tile is one link or button, so do not put
 * other controls inside it.
 *
 * @example
 * ```tsx
 * import { Tile } from "uireload/components/tile";
 *
 * <Tile header="Storage" footer="Resets on 1 April">
 *   12 GB of 50 GB used
 * </Tile>;
 * ```
 */
export const Tile = forwardRef<HTMLElement, TileProps>(function Tile(inProps, ref) {
  const props = useDefaultProps("Tile", inProps);
  const {
    children,
    elevation = "flat",
    interactive: interactiveProp,
    href,
    target,
    rel,
    header,
    media,
    mediaPosition = "top",
    selected,
    footer,
    tone = "neutral",
    padding = "md",
    maxHeight,
    radius,
    outlined,
    fullHeight = false,
    loading = false,
    classNames,
    className,
    style,
    as,
    onClick,
    ...rest
  } = props;

  /*
   * `href` implies interactive.
   *
   * A link-shaped tile that is not activatable is a link with no link behaviour: it looks like a
   * destination, takes no pointer, and is not in the tab order. Inferring rather than requiring both
   * props removes the state a consumer can get wrong.
   */
  const interactive = interactiveProp ?? href !== undefined;

  /*
   * While loading, nothing in the body can be reached. `aria-hidden` alone would leave its links and
   * buttons in the tab order with no name. Set by hand because React 18 and 19 spell `inert` differently.
   */
  const bodyRef = useRef<HTMLDivElement>(null);
  useIsomorphicLayoutEffect(() => {
    bodyRef.current?.toggleAttribute("inert", loading);
  }, [loading]);

  const numericElevation = typeof elevation === "number";
  const shadowStep = numericElevation ? Math.min(5, Math.max(0, Math.round(elevation))) : undefined;
  const namedRadius = radius === "none" || radius === "sm" || radius === "md" || radius === "lg";

  const data = {
    "data-elevation": numericElevation ? "custom" : elevation,
    "data-shadow": shadowStep,
    "data-radius": radius === undefined ? undefined : namedRadius ? radius : "custom",
    "data-outlined": outlined === undefined ? undefined : outlined ? "true" : "false",
    "data-tone": tone,
    "data-padding": padding,
    "data-interactive": interactive ? "" : undefined,
    "data-link": href !== undefined ? "" : undefined,
    "data-full-height": fullHeight ? "" : undefined,
    "data-bounded": maxHeight === undefined ? undefined : "",
    "data-loading": loading ? "" : undefined,
    "data-selected": selected === true ? "" : undefined,
    "data-media": isRenderable(media) ? mediaPosition : undefined,
    "data-has-header": isRenderable(header) ? "" : undefined,
    "data-has-footer": isRenderable(footer) ? "" : undefined,
  };

  /*
   * The bound for an internally-scrolling body, resolved once.
   *
   * A prop rather than a CSS custom property because the consumer has to be able to set it
   * conditionally — a tile that scrolls at 320px and does not at 480px is a real case, and a token
   * cannot express it.
   *
   * `max-block-size` rather than `max-height`, so a consumer writing in a vertical-rtl script gets the
   * bound in the right physical direction.
   */
  const custom: Record<string, string> = {};
  if (maxHeight !== undefined) {
    custom["maxBlockSize"] = typeof maxHeight === "number" ? `${maxHeight}px` : maxHeight;
  }
  if (radius !== undefined && !namedRadius) {
    custom["--uir-tile-radius"] = typeof radius === "number" ? `${radius}px` : radius;
  }
  const rootStyle = Object.keys(custom).length === 0 ? style : { ...custom, ...style };

  const parts = (
    <>
      {isRenderable(header) ? (
        <div className={cx("uir-tile__header", classNames?.["header"])} data-uir-part="header">
          {header}
        </div>
      ) : null}

      {/*
        The body.
        *
        `aria-hidden` while loading, and the reason is the skeleton rather than the busy flag: the
        placeholder is what a sighted user sees, and a screen reader should not read out text the user
        cannot see is stale. `aria-busy` on the root says the region is loading.
        */}
      <div
        ref={bodyRef}
        className={cx("uir-tile__body", classNames?.["body"])}
        data-uir-part="body"
        aria-hidden={loading || undefined}
      >
        {children}
      </div>

      {isRenderable(footer) ? (
        <div className={cx("uir-tile__footer", classNames?.["footer"])} data-uir-part="footer">
          {footer}
        </div>
      ) : null}
    </>
  );
  const beside = isRenderable(media) && mediaPosition === "start";
  const body = (
    <>
      {isRenderable(media) ? (
        <div className={cx("uir-tile__media", classNames?.["media"])} data-uir-part="media">
          {media}
        </div>
      ) : null}
      {beside ? <div className="uir-tile__column">{parts}</div> : parts}
    </>
  );

  /*
   * A link tile.
   *
   * An `<a>`, so the destination is announced, the context menu works, and the middle-click opens a
   * new tab — none of which a `<button>` with a click handler can do.
   */
  if (href !== undefined) {
    return (
      <a
        {...rest}
        ref={ref as React.Ref<HTMLAnchorElement>}
        href={loading ? undefined : href}
        target={target}
        rel={rel}
        className={cx("uir-tile", classNames?.root, className)}
        style={rootStyle}
        {...data}
        aria-busy={loading ? true : rest["aria-busy"]}
        onClick={onClick}
      >
        {body}
      </a>
    );
  }

  /*
   * A button tile.
   *
   * `type="button"` is not optional: a tile inside a form that defaulted to `submit` would submit it.
   *
   * The consumer's `onClick` is passed through rather than composed. There is no internal click
   * behaviour to compose with — it is a `<button>` and the browser already does everything a button
   * does — so composing would call the handler twice.
   */
  if (interactive) {
    return (
      <button
        {...rest}
        ref={ref as React.Ref<HTMLButtonElement>}
        type="button"
        className={cx("uir-tile", classNames?.root, className)}
        style={rootStyle}
        {...data}
        aria-busy={loading ? true : rest["aria-busy"]}
        aria-pressed={selected}
        disabled={loading}
        onClick={onClick}
      >
        {body}
      </button>
    );
  }

  /*
   * A plain tile.
   *
   * A `<div>` by default. `aria-busy` and not a live region: the tile's *arrival* is what a consumer
   * announces, and a live region inside every loading tile is a screen reader talking over itself.
   */
  const Element = as ?? "div";

  return (
    <Element
      {...rest}
      ref={ref}
      className={cx("uir-tile", classNames?.root, className)}
      style={rootStyle}
      {...data}
      aria-busy={loading ? true : rest["aria-busy"]}
      onClick={onClick}
    >
      {body}
    </Element>
  );
});
