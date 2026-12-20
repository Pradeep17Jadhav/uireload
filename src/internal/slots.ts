/**
 * Per-part styling hooks.
 *
 * Every component with inner parts accepts two optional maps keyed by part name:
 *
 * - `classNames`: extra class names merged onto a part, next to its stable
 *   `uir-<component>__<part>` class.
 * - `slotProps`: native attributes spread onto a part (`data-testid`, `aria-*`, `style`, an
 *   `id`), merged under the attributes the component itself owns.
 *
 * Both are plain data, so they cost nothing when unused and never re-render anything.
 */

import type { HTMLAttributes } from "react";
import { cx } from "./classnames";

/** Extra class names per part. `root` is the element `className` also targets. */
export type PartClassNames<Part extends string> = Partial<Record<Part, string>>;

/** Native attributes per part. */
export type PartSlotProps<Part extends string> = Partial<
  Record<Part, HTMLAttributes<HTMLElement> & Record<`data-${string}`, string | undefined>>
>;

/**
 * Props for one inner part: the consumer's `slotProps[part]`, then the stable class, the
 * consumer's `classNames[part]` and `slotProps[part].className` merged into one.
 *
 * Returned as a plain object to spread *before* the component's own attributes, so a part's
 * role, id wiring and event handlers cannot be overwritten by accident.
 */
export function partProps<Part extends string>(
  part: Part,
  baseClass: string,
  classNames: PartClassNames<Part> | undefined,
  slotProps: PartSlotProps<Part> | undefined,
  ...extra: (string | false | null | undefined)[]
): Record<string, unknown> & { className: string } {
  const slot = slotProps?.[part];
  return {
    ...(slot as Record<string, unknown> | undefined),
    className: cx(baseClass, ...extra, classNames?.[part], slot?.className),
  };
}
