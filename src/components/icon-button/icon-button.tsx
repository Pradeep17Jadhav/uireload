/**
 * IconButton.
 *
 * A button whose entire content is an icon. Built by composing `Button` rather than
 * by re-implementing it, so the size, tone, state and focus behaviour are inherited
 * from one place and cannot drift.
 */

import { forwardRef } from "react";
import type { ElementType, ReactElement, Ref } from "react";
import { cx, useDefaultProps } from "../../internal";
import { Button } from "../button";

import type { IconButtonProps } from "./icon-button.types";

/**
 * A button with no visible label, so an accessible name is required: `aria-label`, or visually
 * hidden text as children. There is no `label` prop for it.
 */
type IconButtonImplProps = Omit<IconButtonProps, "as"> & { as?: ElementType | undefined };

const IconButtonImpl = forwardRef<HTMLButtonElement, IconButtonImplProps>(
  function IconButton(inProps, ref) {
    const {
      // `ghost` by default rather than Button's `outline`: an icon button has no label
      // to read as "clickable", so a border is the only affordance it has. Most usage
      // is inside a toolbar that already has other affordances.
      variant = "ghost",
      tone = "neutral",
      size = "md",
      shape = "rounded",
      disabled = false,
      loading = false,
      loadingIndicator,
      edge = false,
      className,
      type = "button",
      children,
      ...rest
    } = useDefaultProps("IconButton", inProps);
    const name = rest["aria-label"];
    const isLink = rest.as !== undefined && (rest as { href?: unknown }).href !== undefined;

    return (
      <Button
        {...rest}
        ref={ref}
        type={type}
        variant={variant}
        tone={tone}
        size={size}
        shape={shape}
        disabled={disabled}
        loading={loading}
        loadingIndicator={loadingIndicator}
        className={cx("uir-icon-button", className)}
        data-edge={edge === false ? undefined : edge}
        /*
         * `startIcon`, not `children`.
         *
         * `Button` wraps `children` in `.uir-button__label`, and a label is a line box: an
         * inline-flex icon inside one sits on the text baseline, with the font descent left below
         * it, so the icon lands a few pixels high. The icon slot is a direct flex child of the
         * root, so `align-items: center` on `.uir-button` centres it, and the label is left empty
         * for the `:empty` collapse.
         */
        startIcon={
          <>
            <span className="uir-icon-button__icon">{children}</span>
            {isLink && name !== undefined ? (
              /* A search engine takes the name of a link from its text, not from `aria-label`. */
              <span className="uir-visually-hidden">{name}</span>
            ) : null}
          </>
        }
      />
    );
  }
);

IconButtonImpl.displayName = "IconButton";

/** Polymorphic signature, as `Button`'s. */
export type IconButtonComponent = (<C extends ElementType = "button">(
  props: IconButtonProps<C> & { ref?: Ref<HTMLButtonElement> | Ref<HTMLElement> | undefined }
) => ReactElement | null) & { displayName?: string };

/**
 * A square button whose whole content is one icon.
 *
 * **Use when** space is tight and the icon is widely understood: close, edit, more.
 *
 * **Use instead:** `Button` with `startIcon` when there is room for a label.
 *
 * **Note:** `aria-label` is required in practice. Without it the button has no name.
 *
 * @example
 * ```tsx
 * import { IconButton } from "uireload/components/icon-button";
 * import EditOutlined from "uireload/icons/EditOutlined";
 *
 * <IconButton aria-label="Edit profile" onClick={() => console.log("edit")}>
 *   <EditOutlined />
 * </IconButton>;
 * ```
 */
export const IconButton = IconButtonImpl as unknown as IconButtonComponent;
