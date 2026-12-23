/** SearchField: a text field for searching. Built on `Textbox` and `Spinner`. */

import { forwardRef, useCallback, useEffect, useRef, useState, type KeyboardEvent } from "react";
import {
  composeHandlers,
  composeRefs,
  cx,
  glyph,
  isRenderable,
  useTranslator,
  useControllableState,
  useDefaultProps,
  useFieldContext,
  useFormReset,
} from "../../internal";
import { Spinner } from "../spinner";
import { Textbox, type TextboxElement } from "../textbox";
import type { SearchFieldProps } from "./search-field.types";

interface Shortcut {
  key: string;
  mod: boolean;
  alt: boolean;
  shift: boolean;
}

function parseShortcut(text: string): Shortcut {
  const parts = text.toLowerCase().split("+");
  /* "+" itself splits into two empty strings. */
  const key = parts.at(-1) || "+";
  return {
    key,
    mod: parts.includes("mod"),
    alt: parts.includes("alt"),
    shift: parts.includes("shift"),
  };
}

function isApple(): boolean {
  return /mac|iphone|ipad/i.test(navigator.platform);
}

function isTyping(target: EventTarget | null): boolean {
  return (
    target instanceof HTMLElement &&
    (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName))
  );
}

/**
 * A text field for searching, with a search icon, a clear button and a loading state.
 *
 * **Use when** people look something up by typing: a site search, a table's filter.
 *
 * **Use instead:** `Combobox` to pick one of a known set, `FilterBar` for search with categories.
 *
 * **Note:** `onValueChange` runs on every keystroke and `onSearch` when results are wanted. Set
 * `searchDelay` to search while typing without a request for each letter.
 *
 * @example
 * ```tsx
 * import { SearchField } from "uireload/components/search-field";
 *
 * <SearchField
 *   label="Search orders"
 *   placeholder="Order number or customer"
 *   searchDelay={300}
 *   shortcut="/"
 *   onSearch={(text) => console.log(text)}
 * />;
 * ```
 */
export const SearchField = forwardRef<HTMLInputElement, SearchFieldProps>(
  function SearchField(inProps, ref) {
    const {
      value: valueProp,
      defaultValue,
      onValueChange,
      onSearch,
      searchDelay,
      onClear,
      clearable = true,
      loading = false,
      icon,
      submitButton = false,
      shortcut,
      endAction,
      label,
      helperText,
      invalid,
      status,
      shape = "rounded",
      variant = "outlined",
      tone = "primary",
      size = "md",
      fullWidth = false,
      disabled,
      readOnly = false,
      messages,
      classNames,
      className,
      style,
      onKeyDown,
      ...rest
    } = useDefaultProps("SearchField", inProps);
    const t = useTranslator(messages);
    const field = useFieldContext();

    const [value, setValue, resetValue] = useControllableState<string>({
      value: valueProp,
      defaultValue: defaultValue ?? "",
      onChange: onValueChange,
    });
    const inputRef = useRef<HTMLInputElement | null>(null);
    useFormReset(inputRef, () => {
      clearTimeout(timer.current);
      resetValue();
    });

    const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
    const searchRef = useRef(onSearch);
    searchRef.current = onSearch;
    useEffect(() => () => clearTimeout(timer.current), []);

    const search = useCallback((text: string, delay = 0) => {
      clearTimeout(timer.current);
      if (delay > 0) timer.current = setTimeout(() => searchRef.current?.(text), delay);
      else searchRef.current?.(text);
    }, []);

    const change = (text: string): void => {
      setValue(text);
      if (searchDelay !== undefined) search(text, searchDelay);
    };

    const canClear = clearable && value !== "" && disabled !== true && !readOnly;
    const clear = (): void => {
      setValue("");
      onClear?.();
      search("");
      inputRef.current?.focus();
    };

    const handleKeyDown = composeHandlers<KeyboardEvent<TextboxElement>>(
      (event) => {
        if (event.key === "Enter" && !event.nativeEvent.isComposing) search(value);
        else if (event.key === "Escape" && canClear) {
          /* Handled here, so that a dialog around the field stays open. */
          event.preventDefault();
          event.stopPropagation();
          clear();
        }
      },
      onKeyDown as ((event: KeyboardEvent<TextboxElement>) => void) | undefined
    );

    /* The key's name depends on the platform, which a server cannot know, so it appears on mount. */
    const [hint, setHint] = useState<string>();
    const [ariaKeys, setAriaKeys] = useState<string>();
    useEffect(() => {
      if (shortcut === undefined) return;
      const wanted = parseShortcut(shortcut);
      const apple = isApple();
      const keyName = wanted.key.charAt(0).toUpperCase() + wanted.key.slice(1);
      setAriaKeys(
        [
          wanted.mod ? (apple ? "Meta" : "Control") : "",
          wanted.alt ? "Alt" : "",
          wanted.shift ? "Shift" : "",
          keyName === "+" ? "Plus" : keyName,
        ]
          .filter((part) => part !== "")
          .join("+")
      );
      setHint(
        [
          wanted.mod ? (apple ? "⌘" : "Ctrl") : "",
          wanted.alt ? (apple ? "⌥" : "Alt") : "",
          wanted.shift ? (apple ? "⇧" : "Shift") : "",
          wanted.key.length === 1 ? wanted.key.toUpperCase() : wanted.key,
        ]
          .filter((part) => part !== "")
          .join(apple ? "" : " ")
      );
      const onKey = (event: globalThis.KeyboardEvent): void => {
        const mod = apple ? event.metaKey : event.ctrlKey;
        if (
          event.defaultPrevented ||
          event.key.toLowerCase() !== wanted.key ||
          mod !== wanted.mod ||
          event.altKey !== wanted.alt ||
          (wanted.shift && !event.shiftKey) ||
          (!wanted.mod && !wanted.alt && isTyping(event.target))
        ) {
          return;
        }
        event.preventDefault();
        inputRef.current?.focus();
        inputRef.current?.select();
      };
      document.addEventListener("keydown", onKey);
      return () => document.removeEventListener("keydown", onKey);
    }, [shortcut]);

    const showHint = shortcut !== undefined && hint !== undefined && value === "";
    const hasSubmit = isRenderable(submitButton);
    const hasEnd = canClear || showHint || hasSubmit || isRenderable(endAction);

    return (
      <Textbox
        messages={messages}
        /* In a `FormField` the field's label is the name, and an `aria-label` would replace it. */
        aria-label={isRenderable(label) || field !== null ? undefined : t("searchField.label")}
        aria-keyshortcuts={shortcut === undefined ? undefined : ariaKeys}
        enterKeyHint="search"
        autoComplete="off"
        {...rest}
        ref={composeRefs(inputRef, ref)}
        type="search"
        value={value}
        onValueChange={change}
        onKeyDown={handleKeyDown}
        label={label}
        helperText={helperText}
        invalid={invalid}
        status={status}
        size={size}
        tone={tone}
        fullWidth={fullWidth}
        disabled={disabled}
        readOnly={readOnly}
        className={cx("uir-search-field", classNames?.root, className)}
        style={style}
        classNames={{
          label: classNames?.label ?? "",
          control: cx("uir-search-field__control", classNames?.control),
          input: cx("uir-search-field__input", classNames?.input),
          helper: classNames?.helper ?? "",
          startAdornment: cx("uir-search-field__icon", classNames?.icon),
        }}
        slotProps={{
          root: {
            "data-shape": shape,
            "data-fill": variant === "filled" ? "" : undefined,
            "data-loading": loading ? "" : undefined,
            "data-submit": hasSubmit ? "" : undefined,
          },
          control: { "aria-busy": loading || undefined },
        }}
        startAdornment={
          loading ? (
            <Spinner size="100%" tone="inherit" />
          ) : icon === false ? undefined : (
            (icon ?? glyph("search"))
          )
        }
        endAction={
          hasEnd ? (
            <span className={cx("uir-search-field__actions", classNames?.actions)}>
              {loading ? (
                <span className="uir-visually-hidden" role="status">
                  {t("common.loading")}
                </span>
              ) : null}
              {canClear ? (
                <button
                  type="button"
                  className={cx("uir-search-field__clear", classNames?.clear)}
                  aria-label={t("searchField.clear")}
                  onClick={clear}
                >
                  {glyph("close")}
                </button>
              ) : null}
              {showHint ? (
                <kbd
                  className={cx("uir-search-field__shortcut", classNames?.shortcut)}
                  aria-hidden="true"
                >
                  {hint}
                </kbd>
              ) : null}
              {endAction}
              {hasSubmit ? (
                <button
                  type="button"
                  className={cx("uir-search-field__submit", classNames?.submit)}
                  aria-label={submitButton === true ? t("searchField.submit") : undefined}
                  disabled={disabled}
                  onClick={() => search(value)}
                >
                  {submitButton === true ? glyph("search") : submitButton}
                </button>
              ) : null}
            </span>
          ) : loading ? (
            <span className="uir-visually-hidden" role="status">
              {t("common.loading")}
            </span>
          ) : undefined
        }
      />
    );
  }
);
