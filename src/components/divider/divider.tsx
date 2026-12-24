/**
 * Divider.
 *
 * A rule between things. `role="separator"`, which is the only role it ever needs.
 *
 * A divider is the smallest component in the library and the one most likely to be gotten wrong
 * silently: it renders identically whether or not it is in the accessibility tree, so a rule that
 * should be announced and is not looks exactly the same on screen as one that should not be.
 */

import { forwardRef, useId } from "react";
import { cx, useDefaultProps } from "../../internal";

/*
 * NOTE: this file deliberately does NOT import "./divider.css".
 *
 * Component CSS is assembled into `uireload/styles.css` by `scripts/bundle-css.mjs`.
 */

import type { DividerProps } from "./divider.types";

/** Whether a slot has anything to render. */
function isRenderable(node: unknown): boolean {
  return node !== undefined && node !== null && node !== false;
}

/**
 * A thin line between two things, horizontal or vertical, with an optional label.
 *
 * **Use when** spacing alone does not separate groups well enough.
 *
 * **Use instead:** `Stack` with `divider` for a line between every child, `ListItem` with
 * `divider` in a list.
 *
 * **Note:** Set `decorative` when the line is only visual, so screen readers skip it.
 *
 * @example
 * ```tsx
 * import { Divider } from "uireload/components/divider";
 *
 * <Divider label="or" />;
 * ```
 */
export const Divider = forwardRef<HTMLDivElement, DividerProps>(function Divider(inProps, ref) {
  const props = useDefaultProps("Divider", inProps);
  const {
    orientation = "horizontal",
    label,
    weight = "thin",
    variant = "solid",
    labelAlign = "center",
    decorative = false,
    classNames,
    className,
    style,
    ...rest
  } = props;

  const hasLabel = isRenderable(label);
  const labelId = useId();
  const ownName = rest["aria-label"] ?? rest["aria-labelledby"];

  /*
   * The label, when it can be named.
   *
   * `role="separator"` is a structure role, and structure roles do not take their name from their
   * contents — the text inside the rule is *not* its accessible name, however obviously it looks like
   * one. So a string label is stated explicitly, and any other node is pointed at by its id. A name the
   * consumer gives wins over both.
   */
  const labelText = typeof label === "string" ? label : undefined;

  /*
   * A vertical rule with a label is coerced to horizontal rather than refused.
   *
   * The type says the combination does not exist, and it does not — but a consumer who has a label and
   * flips `orientation` should get a horizontal rule rather than a component that throws. Coercion is
   * silent, so it is documented in the README and asserted in the test rather than left to be
   * discovered.
   */
  const resolvedOrientation = hasLabel ? "horizontal" : orientation;

  return (
    <div
      {...rest}
      ref={ref}
      className={cx("uir-divider", classNames?.root, className)}
      style={style}
      data-orientation={resolvedOrientation}
      data-weight={weight}
      data-variant={variant}
      data-label-align={hasLabel ? labelAlign : undefined}
      data-labelled={hasLabel ? "" : undefined}
      /*
       * `role="separator"`, or `presentation` when decorative.
       *
       * `role="presentation"` rather than `aria-hidden="true"`: a hidden element is still reached by
       * some screen readers when focus lands inside it, and the role-based way to remove decoration
       * from the tree is to say it has no role.
       *
       * `aria-orientation` is stated only for vertical, because `horizontal` is the default value and
       * stating it is redundant markup on every rule in an application.
       */
      role={decorative ? "presentation" : "separator"}
      aria-orientation={resolvedOrientation === "vertical" ? "vertical" : undefined}
      aria-label={
        decorative ? undefined : (rest["aria-label"] ?? (ownName ? undefined : labelText))
      }
      aria-labelledby={
        decorative
          ? undefined
          : (rest["aria-labelledby"] ??
            (hasLabel && labelText === undefined && ownName === undefined ? labelId : undefined))
      }
    >
      {hasLabel ? (
        /*
         * The label.
         *
         * Inside the separator rather than beside it, so it is part of the separator's name. A label
         * in a sibling element would be loose text on the page that a screen reader meets before the
         * rule it belongs to.
         */
        <span className={cx("uir-divider__label", classNames?.["label"])} id={labelId}>
          {label}
        </span>
      ) : null}
    </div>
  );
});
