/** Kbd: a key, or the keys of a shortcut, in running text. */

import { forwardRef } from "react";
import { cx, useDefaultProps, useTranslator } from "../../internal";
import { keysShown, useApple } from "../../internal/key-names";
import type { KbdProps } from "./kbd.types";

/**
 * A key or a shortcut, drawn as the keys to press.
 *
 * **Use when** a text, a tooltip or a menu says which keys do something.
 *
 * **Use instead:** `useHotkey` to make the keys work. This one only shows them.
 *
 * **Note:** write `mod` for the key that is ⌘ on a Mac and Ctrl elsewhere. A server cannot know which, so it writes
 * Ctrl and the page corrects it.
 *
 * @example
 * ```tsx
 * import { Kbd } from "uireload/components/kbd";
 *
 * <p>
 *   Press <Kbd keys="mod+k" /> to search.
 * </p>;
 * ```
 */
export const Kbd = forwardRef<HTMLElement, KbdProps>(function Kbd(inProps, ref) {
  const {
    keys,
    children,
    size = "md",
    messages,
    classNames,
    className,
    ...rest
  } = useDefaultProps("Kbd", inProps);
  const t = useTranslator(messages);
  const apple = useApple();
  const key = cx("uir-kbd__key", classNames?.key);

  return (
    <kbd
      {...rest}
      ref={ref}
      className={cx("uir-kbd", classNames?.root, className)}
      data-size={size}
    >
      {keys === undefined ? (
        <kbd className={key}>{children}</kbd>
      ) : (
        keysShown(keys, apple).map(({ text, name }, index) => (
          <kbd key={index} className={key}>
            {name === undefined ? (
              text
            ) : (
              <>
                <span aria-hidden="true">{text}</span>
                <span className="uir-visually-hidden">{t(name)}</span>
              </>
            )}
          </kbd>
        ))
      )}
    </kbd>
  );
});
