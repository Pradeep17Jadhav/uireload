/**
 * StatGroup: a strip of short figures, each with a label. Built on `Tile`.
 */

import { forwardRef } from "react";
import { cx, isRenderable, useDefaultProps } from "../../internal";
import { Tile } from "../tile";
import type { StatGroupProps } from "./stat-group.types";

/** One row up to four, then rows of three or four, whichever leaves fewer gaps. */
function defaultColumns(count: number): 1 | 2 | 3 | 4 {
  if (count <= 4) return Math.max(1, count) as 1 | 2 | 3 | 4;
  return count % 4 !== 0 && count % 3 === 0 ? 3 : 4;
}

export const StatGroup = forwardRef<HTMLElement, StatGroupProps>(function StatGroup(inProps, ref) {
  const {
    items,
    layout = "joined",
    columns = defaultColumns(items.length),
    align = "center",
    size = "md",
    tone = "neutral",
    className,
    classNames,
    ...rest
  } = useDefaultProps("StatGroup", inProps);

  return (
    <Tile
      {...rest}
      ref={ref}
      padding="none"
      tone={tone}
      className={cx("uir-stat-group", classNames?.root, className)}
      data-layout={layout}
      data-columns={columns}
      data-align={align}
      data-size={size}
    >
      <dl className={cx("uir-stat-group__list", classNames?.list)}>
        {items.map((item, index) => (
          <div key={item.id ?? index} className={cx("uir-stat-group__item", classNames?.item)}>
            {/* The term comes first in the source, as a definition list needs; CSS shows it second. */}
            <dt className={cx("uir-stat-group__label", classNames?.label)}>{item.label}</dt>
            <dd className={cx("uir-stat-group__value", classNames?.value)}>
              {isRenderable(item.icon) ? (
                <span className={cx("uir-stat-group__icon", classNames?.icon)} aria-hidden="true">
                  {item.icon}
                </span>
              ) : null}
              {item.value}
            </dd>
            {isRenderable(item.description) ? (
              <dd className={cx("uir-stat-group__description", classNames?.description)}>
                {item.description}
              </dd>
            ) : null}
          </div>
        ))}
      </dl>
    </Tile>
  );
});
