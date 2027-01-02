/** CopyButton: puts a text on the clipboard and says so. Built on `Button` and `IconButton`. */

import { forwardRef, useState, type MouseEvent } from "react";
import { useAnnounce } from "../../internal/use-announce";
import { useClipboard } from "../../hooks";
import {
  composeHandlers,
  cx,
  glyph,
  isRenderable,
  useDefaultProps,
  useTranslator,
} from "../../internal";
import { Button } from "../button";
import { IconButton } from "../icon-button";
import type { CopyButtonProps } from "./copy-button.types";

/**
 * A button that copies a text and shows for a moment that it did.
 *
 * **Use when** people take something from the page to another place: a link, a key, a command, a number.
 *
 * **Use instead:** `Button` for anything that does more than copy.
 *
 * **Note:** give `value` a function when the text has to be fetched. The button is busy until it is there.
 *
 * @example
 * ```tsx
 * import { CopyButton } from "uireload/components/copy-button";
 *
 * <CopyButton display="field" label="Copy link" value="https://example.com/r/8f2k" />;
 * ```
 */
export const CopyButton = forwardRef<HTMLButtonElement, CopyButtonProps>(
  function CopyButton(inProps, ref) {
    const {
      value,
      display = "icon",
      label: labelProp,
      copiedLabel: copiedProp,
      children,
      timeout = 2000,
      onCopied,
      onCopyError,
      variant = "ghost",
      tone = "neutral",
      size = "md",
      fullWidth = false,
      disabled = false,
      messages,
      className,
      classNames,
      style,
      onClick,
      ...rest
    } = useDefaultProps("CopyButton", inProps);
    const t = useTranslator(messages);
    const announce = useAnnounce();
    const label = labelProp ?? t("copyButton.copy");
    const copiedLabel = copiedProp ?? t("copyButton.copied");
    const [busy, setBusy] = useState(false);
    const { copy, copied } = useClipboard({
      timeout,
      onCopy: (text) => {
        announce(copiedLabel);
        onCopied?.(text);
      },
      onError: (error) => {
        announce(t("copyButton.failed"), { urgent: true });
        onCopyError?.(error);
      },
    });

    const press = (): void => {
      if (busy || disabled) return;
      if (typeof value === "string") {
        void copy(value);
        return;
      }
      const run = async (): Promise<void> => {
        /* Only a text that has to be waited for makes the button busy. */
        const slow = setTimeout(() => setBusy(true), 150);
        try {
          await copy(await value());
        } catch (error) {
          announce(t("copyButton.failed"), { urgent: true });
          onCopyError?.(error);
        } finally {
          clearTimeout(slow);
          setBusy(false);
        }
      };
      void run();
    };

    /* Both icons are there, one over the other, so that one can turn into the other. */
    const icon = (
      <span className={cx("uir-copy-button__icon", classNames?.icon)} aria-hidden="true">
        {glyph("copy", "uir-copy-button__copy")}
        {glyph("check", "uir-copy-button__check")}
      </span>
    );
    const inField = display === "field";
    const shared = {
      ...rest,
      ref,
      variant,
      tone: copied ? ("success" as const) : tone,
      disabled,
      loading: busy,
      "data-copied": copied ? "" : undefined,
      onClick: composeHandlers<MouseEvent<HTMLButtonElement>>(press, onClick),
    };

    if (display === "button") {
      return (
        <Button
          {...shared}
          size={size}
          fullWidth={fullWidth}
          startIcon={icon}
          style={style}
          className={cx("uir-copy-button", classNames?.root, classNames?.button, className)}
        >
          <span className="uir-copy-button__words">
            {/* Both words hold their room, so that the button keeps its width. */}
            <span data-shown={copied ? undefined : ""}>{label}</span>
            <span data-shown={copied ? "" : undefined} aria-hidden={!copied}>
              {copied ? copiedLabel : <span className="uir-copy-button__room">{copiedLabel}</span>}
            </span>
          </span>
        </Button>
      );
    }

    const button = (
      <IconButton
        aria-label={label}
        title={copied ? copiedLabel : label}
        {...shared}
        size={inField ? "sm" : size}
        style={inField ? undefined : style}
        className={cx(
          "uir-copy-button",
          classNames?.button,
          inField ? undefined : classNames?.root,
          inField ? undefined : className
        )}
      >
        {icon}
      </IconButton>
    );
    if (!inField) return button;
    return (
      <span
        className={cx("uir-copy-button__field", classNames?.root, className)}
        style={style}
        data-size={size}
        data-full-width={fullWidth ? "" : undefined}
        data-disabled={disabled ? "" : undefined}
      >
        <span dir="auto" className={cx("uir-copy-button__text", classNames?.text)}>
          {isRenderable(children) ? children : typeof value === "string" ? value : null}
        </span>
        {button}
      </span>
    );
  }
);
