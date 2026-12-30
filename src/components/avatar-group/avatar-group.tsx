/**
 * AvatarGroup: overlapping avatars, with a count of the ones left out.
 */

import { Children, forwardRef, isValidElement, type CSSProperties } from "react";
import { cx, MemberDefaults, useTranslator, useDefaultProps } from "../../internal";
import { Avatar } from "../avatar";
import type { AvatarGroupProps } from "./avatar-group.types";

const MEMBERS = ["Avatar"] as const;

/**
 * A row of overlapping avatars that ends in "+3".
 *
 * **Use when** showing who is part of something: a team, the reviewers, the people in a chat.
 *
 * **Use instead:** `Avatar` for one person, `List` when the names have to be read.
 *
 * **Note:** give each `Avatar` an `alt` with the person's name, and the group a `label`.
 *
 * @example
 * ```tsx
 * import { Avatar } from "uireload/components/avatar";
 * import { AvatarGroup } from "uireload/components/avatar-group";
 *
 * <AvatarGroup label="Reviewers" max={3}>
 *   <Avatar alt="Asha Rao" initials="AR" />
 *   <Avatar alt="Ben Cole" initials="BC" />
 *   <Avatar alt="Chen Wu" initials="CW" />
 *   <Avatar alt="Dina Roy" initials="DR" />
 * </AvatarGroup>;
 * ```
 */
export const AvatarGroup = forwardRef<HTMLDivElement, AvatarGroupProps>(
  function AvatarGroup(inProps, ref) {
    const {
      children,
      label,
      max,
      total,
      size = "md",
      variant = "circular",
      shape = variant,
      overlap = "normal",
      stacking = "last",
      onMoreClick,
      renderMore,
      messages,
      classNames,
      className,
      ...rest
    } = useDefaultProps("AvatarGroup", inProps);
    const t = useTranslator(messages);

    const avatars = Children.toArray(children).filter(isValidElement);
    const people = Math.max(total ?? 0, avatars.length);
    const limit = max === undefined ? avatars.length : Math.max(0, Math.floor(max));
    const shown = avatars.slice(0, limit);
    const left = people - shown.length;
    const moreName = left === 1 ? t("avatarGroup.moreOne") : t("avatarGroup.more", { count: left });

    const layer = (index: number): CSSProperties | undefined =>
      stacking === "first" ? { zIndex: shown.length - index } : undefined;

    return (
      <div
        role="group"
        aria-label={label}
        {...rest}
        ref={ref}
        className={cx("uir-avatar-group", classNames?.root, className)}
        data-overlap={overlap}
        data-variant={shape}
      >
        <MemberDefaults names={MEMBERS} props={{ size, variant: shape }}>
          {shown.map((avatar, index) => (
            <span
              key={avatar.key ?? index}
              className={cx("uir-avatar-group__item", classNames?.item)}
              style={layer(index)}
            >
              {avatar}
            </span>
          ))}
          {left > 0 ? (
            <span className={cx("uir-avatar-group__item", classNames?.item)}>
              {onMoreClick === undefined ? (
                <Avatar
                  alt={moreName}
                  className={cx("uir-avatar-group__more", classNames?.more)}
                  initials={renderMore === undefined ? `+${left}` : undefined}
                >
                  {renderMore?.(left)}
                </Avatar>
              ) : (
                <Avatar
                  interactive
                  aria-label={moreName}
                  className={cx("uir-avatar-group__more", classNames?.more)}
                  initials={renderMore === undefined ? `+${left}` : undefined}
                  onClick={() => onMoreClick()}
                >
                  {renderMore?.(left)}
                </Avatar>
              )}
            </span>
          ) : null}
        </MemberDefaults>
      </div>
    );
  }
);
