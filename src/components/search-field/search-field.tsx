/** SearchField: a text field for searching. Built on `Textbox` and `Spinner`. */

import { forwardRef, useCallback, useEffect, useRef, useState, type KeyboardEvent } from "react";
import { documentOf, targetOf } from "../../internal/dom";
import { keysShown } from "../../internal/key-names";
import {
  composeHandlers,
  composeRefs,
  cx,
  glyph,
  isApple,
  isInField,
  isRenderable,
  matchesHotkey,
  parseHotkey,
  useTranslator,
  useControllableState,
  useDefaultProps,
  useFieldContext,
  useFormReset,
} from "../../internal";
import { Spinner } from "../spinner";
import { Textbox, type TextboxElement } from "../textbox";
import type { SearchFieldProps } from "./search-field.types";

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
      floatingLabel = false,
      helperText,
      invalid,
      status,
      shape = "rounded",
      variant = "outline",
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
      const wanted = parseHotkey(shortcut);
      const apple = isApple();
      const keyName = wanted.key.charAt(0).toUpperCase() + wanted.key.slice(1);
      setAriaKeys(
        [
          wanted.mod ? (apple ? "Meta" : "Control") : "",
          wanted.ctrl ? "Control" : "",
          wanted.meta ? "Meta" : "",
          wanted.alt ? "Alt" : "",
          wanted.shift ? "Shift" : "",
          keyName === "+" ? "Plus" : keyName,
        ]
          .filter((part) => part !== "")
          .join("+")
      );
      setHint(
        keysShown(shortcut, apple)
          .map(({ text }) => text)
          .join(apple ? "" : " ")
      );
      const onKey = (event: globalThis.KeyboardEvent): void => {
        if (event.defaultPrevented || !matchesHotkey(event, wanted)) return;
        const isChord = wanted.mod || wanted.ctrl || wanted.meta || wanted.alt;
        if (!isChord && isInField(targetOf(event))) return;
        event.preventDefault();
        inputRef.current?.focus();
        inputRef.current?.select();
      };
      const doc = documentOf(inputRef.current);
      doc.addEventListener("keydown", onKey);
      return () => doc.removeEventListener("keydown", onKey);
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
        /* Only when asked for. Otherwise the app's own default for `Textbox` decides, as it always did. */
        {...(floatingLabel && isRenderable(label) ? { variant: "outline" as const } : undefined)}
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
          "start-adornment": cx("uir-search-field__icon", classNames?.icon),
        }}
        slotProps={{
          root: {
            "data-shape": shape,
            "data-fill": variant === "outline" ? undefined : "",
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
