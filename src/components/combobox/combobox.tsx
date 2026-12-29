/**
 * Combobox: a text input that filters a list of options.
 *
 * The WAI-ARIA APG "editable combobox with list autocomplete" pattern. Focus stays in the
 * input the whole time; the highlighted option is announced through
 * `aria-activedescendant`, so typing never stops while the user browses.
 *
 * The popup is composed from `Popover` (non-modal, no autofocus), as `Select` does, so the
 * positioning, portal and outside-press handling are shared.
 */

import {
  forwardRef,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ForwardedRef,
  type KeyboardEvent,
  type ReactElement,
} from "react";
import {
  composeHandlers,
  composeRefs,
  cx,
  FloatingNotch,
  partProps,
  useControllableState,
  useDefaultProps,
  useFieldContext,
  useSafeId,
  useFormReset,
  useTranslator,
  withStatus,
} from "../../internal";
import { markText } from "../../internal/pick-field";
import { Popover } from "../popover";
import type { ComboboxInputReason, ComboboxOption, ComboboxProps } from "./combobox.types";

function isRenderable(node: unknown): boolean {
  return node !== undefined && node !== null && node !== false;
}

/** Lower-cased and stripped of accents, so "creme" finds "Crème". */
function fold(text: string): string {
  return text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
}

function defaultLabel(option: unknown): string {
  if (typeof option === "object" && option !== null && "label" in option) {
    return String(option.label);
  }
  return String(option);
}

function defaultKey(option: unknown, label: string): string {
  if (typeof option === "object" && option !== null && "value" in option) {
    return String(option.value);
  }
  return label;
}

function defaultDisabled(option: unknown): boolean {
  return (
    typeof option === "object" &&
    option !== null &&
    "disabled" in option &&
    option.disabled === true
  );
}

function defaultGroup(option: unknown): string | undefined {
  if (typeof option === "object" && option !== null && "group" in option) {
    return typeof option.group === "string" ? option.group : undefined;
  }
  return undefined;
}

function defaultDescription(option: unknown): string | undefined {
  if (typeof option === "object" && option !== null && "description" in option) {
    const value = option.description;
    return typeof value === "string" ? value : undefined;
  }
  return undefined;
}

function ComboboxInner<T>(inProps: ComboboxProps<T>, ref: ForwardedRef<HTMLInputElement>) {
  const field = useFieldContext();
  const props = useDefaultProps("Combobox", inProps);
  const {
    options,
    value: valueProp,
    defaultValue,
    onChange,
    onValueChange,
    inputValue: inputValueProp,
    onInputChange,
    getOptionLabel = defaultLabel,
    getOptionKey,
    getOptionDisabled = defaultDisabled,
    getOptionGroup = defaultGroup,
    isOptionEqualToValue,
    filterOptions,
    renderOption,
    highlightMatches = false,
    allowCustomValue = false,
    loading = false,
    noOptionsText,
    loadingText,
    clearable = true,
    openOnFocus = false,
    autoHighlight = true,
    label,
    helperText,
    reserveHelperSpace = false,
    status: statusProp,
    invalid = field?.invalid ?? false,
    required = field?.required ?? false,
    disabled = field?.disabled ?? false,
    readOnly = false,
    size = "md",
    fullWidth = false,
    floatingLabel = false,
    startAdornment,
    menuMaxHeight,
    popupClassName,
    classNames,
    slotProps,
    messages,
    className,
    style,
    id: idProp,
    placeholder,
    name,
    form,
    onKeyDown,
    onClick,
    onFocus,
    onBlur,
    ...rest
  } = props;
  const t = useTranslator(messages);
  const ownStatus = invalid ? undefined : statusProp;
  const status = invalid ? undefined : (statusProp ?? field?.status);
  const helper = withStatus(ownStatus, helperText, t);

  const generated = useSafeId("uir-combobox");
  const id = idProp ?? field?.id ?? generated;
  const listboxId = `${id}-listbox`;
  const helperId = isRenderable(helper) ? `${id}-helper` : field?.helperId;

  const labelOf = getOptionLabel;
  const keyOf = useCallback(
    (option: T): string => (getOptionKey ?? ((o: T) => defaultKey(o, labelOf(o))))(option),
    [getOptionKey, labelOf]
  );
  const equal = useCallback(
    (a: T, b: T): boolean =>
      isOptionEqualToValue ? isOptionEqualToValue(a, b) : keyOf(a) === keyOf(b),
    [isOptionEqualToValue, keyOf]
  );

  const [value, setValue, resetValue] = useControllableState<T | null>({
    value: valueProp,
    defaultValue: defaultValue ?? null,
    onChange: (next) => {
      onValueChange?.(next);
      onChange?.(next);
    },
  });

  const [inputValue, setInputValueState] = useControllableState<string>({
    value: inputValueProp,
    defaultValue: value === null ? "" : labelOf(value),
  });

  const setInputValue = useCallback(
    (text: string, reason: ComboboxInputReason) => {
      setInputValueState(text);
      onInputChange?.(text, reason);
    },
    [onInputChange, setInputValueState]
  );

  /* Follow a controlled `value` that changes from outside. */
  const lastValueKey = useRef(value === null ? null : keyOf(value));
  useEffect(() => {
    const key = value === null ? null : keyOf(value);
    if (key === lastValueKey.current) return;
    lastValueKey.current = key;
    if (inputValueProp === undefined) setInputValueState(value === null ? "" : labelOf(value));
  }, [inputValueProp, keyOf, labelOf, setInputValueState, value]);

  const [open, setOpen] = useState(false);
  /* Whether the user has typed since opening: a fresh open shows every option. */
  const [filtering, setFiltering] = useState(false);
  const [active, setActive] = useState(-1);

  const matches = useMemo<readonly T[]>(() => {
    const text = filtering ? inputValue : "";
    if (filterOptions === false) return options;
    if (filterOptions) return filterOptions(options, text);
    if (text.trim() === "") return options;
    const needle = fold(text.trim());
    return options.filter((option) => {
      const haystack = fold(`${labelOf(option)} ${defaultDescription(option) ?? ""}`);
      return haystack.includes(needle);
    });
  }, [filterOptions, filtering, inputValue, labelOf, options]);

  /* Groups keep the order in which they first appear, and so do the options in them. */
  const groups = useMemo(() => {
    const byName = new Map<string | undefined, T[]>();
    for (const option of matches) {
      const group = getOptionGroup(option);
      const members = byName.get(group);
      if (members === undefined) byName.set(group, [option]);
      else members.push(option);
    }
    return [...byName];
  }, [getOptionGroup, matches]);
  /* The options in the order they are drawn, which is the order the arrow keys go. */
  const filtered = useMemo<readonly T[]>(() => groups.flatMap(([, members]) => members), [groups]);

  const inputRef = useRef<HTMLInputElement | null>(null);
  const controlRef = useRef<HTMLDivElement | null>(null);
  const listRef = useRef<HTMLUListElement | null>(null);

  /* The text is put back too: it can be half a word, with the value never having changed. */
  useFormReset(inputRef, () => {
    const back = valueProp === undefined ? (defaultValue ?? null) : value;
    resetValue();
    setInputValue(back === null ? "" : labelOf(back), "reset");
    closeList();
  });

  const firstEnabled = useCallback(
    (from: number, step: 1 | -1): number => {
      for (let index = from; index >= 0 && index < filtered.length; index += step) {
        if (!getOptionDisabled(filtered[index] as T)) return index;
      }
      return -1;
    },
    [filtered, getOptionDisabled]
  );

  /* Keep the highlight valid as the list changes. */
  useEffect(() => {
    if (!open) return;
    setActive((current) => {
      if (current >= 0 && current < filtered.length) return current;
      if (filtering && autoHighlight) return firstEnabled(0, 1);
      return -1;
    });
  }, [autoHighlight, filtered, filtering, firstEnabled, open]);

  /* Scroll the highlighted option into view. */
  useEffect(() => {
    if (!open || active < 0) return;
    const node = listRef.current?.querySelector<HTMLElement>(`[data-index="${active}"]`);
    node?.scrollIntoView?.({ block: "nearest" });
  }, [active, open]);

  const openList = useCallback(() => {
    if (disabled || readOnly) return;
    setOpen(true);
    setFiltering(false);
    const selectedIndex = value === null ? -1 : filtered.findIndex((o) => equal(o, value));
    setActive(selectedIndex);
  }, [disabled, equal, filtered, readOnly, value]);

  const closeList = useCallback(() => {
    setOpen(false);
    setFiltering(false);
    setActive(-1);
  }, []);

  const commit = useCallback(
    (option: T | null) => {
      setValue(option);
      setInputValue(option === null ? "" : labelOf(option), option === null ? "clear" : "select");
      closeList();
    },
    [closeList, labelOf, setInputValue, setValue]
  );

  /* On leaving, put the selected label back unless custom text is allowed. */
  const settle = useCallback(() => {
    closeList();
    if (allowCustomValue) return;
    const expected = value === null ? "" : labelOf(value);
    if (inputValue !== expected) {
      if (inputValue.trim() === "" && value !== null && clearable) {
        commit(null);
      } else {
        setInputValue(expected, "reset");
      }
    }
  }, [allowCustomValue, clearable, closeList, commit, inputValue, labelOf, setInputValue, value]);

  const move = (step: 1 | -1) => {
    if (filtered.length === 0) return;
    let next = active;
    for (let i = 0; i < filtered.length; i += 1) {
      next = next + step;
      if (next >= filtered.length) next = 0;
      if (next < 0) next = filtered.length - 1;
      if (!getOptionDisabled(filtered[next] as T)) break;
    }
    setActive(next);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    onKeyDown?.(event);
    // Enter while composing accepts the composed text, not the highlighted option.
    if (event.defaultPrevented || event.nativeEvent.isComposing) return;

    switch (event.key) {
      case "ArrowDown": {
        event.preventDefault();
        if (!open) {
          openList();
          if (event.altKey) return;
          setActive((current) => (current < 0 ? firstEnabled(0, 1) : current));
          return;
        }
        move(1);
        return;
      }
      case "ArrowUp": {
        event.preventDefault();
        if (!open) {
          openList();
          setActive((current) => (current < 0 ? firstEnabled(filtered.length - 1, -1) : current));
          return;
        }
        if (event.altKey) {
          closeList();
          return;
        }
        move(-1);
        return;
      }
      case "Enter": {
        if (!open) return;
        const option = active >= 0 ? filtered[active] : undefined;
        if (option !== undefined && !getOptionDisabled(option)) {
          event.preventDefault();
          commit(option);
        } else if (allowCustomValue) {
          closeList();
        }
        return;
      }
      case "Escape": {
        if (open) {
          event.preventDefault();
          closeList();
          if (!allowCustomValue) setInputValue(value === null ? "" : labelOf(value), "reset");
          return;
        }
        if (clearable && inputValue !== "") {
          event.preventDefault();
          commit(null);
        }
        return;
      }
      case "Tab": {
        if (open) settle();
        return;
      }
      default:
        return;
    }
  };

  const selectedKey = value === null ? null : keyOf(value);
  const activeId = open && active >= 0 ? `${id}-option-${active}` : undefined;
  const showClear = clearable && !disabled && !readOnly && inputValue !== "";

  /* The list has the field's name, wherever that comes from. */
  const listLabel = typeof label === "string" ? label : rest["aria-label"];
  const listLabelledBy =
    listLabel !== undefined
      ? undefined
      : isRenderable(label)
        ? `${id}-label`
        : (rest["aria-labelledby"] ?? field?.labelId);

  const emptyText = loading
    ? (loadingText ?? t("common.loading"))
    : noOptionsText === undefined
      ? t("combobox.noOptions")
      : noOptionsText;
  /** Open is what the user asked for. An empty list with nothing to say stays out of sight meanwhile. */
  const shown = open && (filtered.length > 0 || isRenderable(emptyText));

  /*
   * The outline of a floating label is drawn by `FloatingNotch`, so the gap shows on any page; see
   * floating-notch.tsx. The control's own border is then transparent (combobox.css).
   */
  const floatingNotch = floatingLabel && isRenderable(label);

  const labelElement = isRenderable(label) ? (
    <label
      {...partProps("label", "uir-combobox__label", classNames, slotProps)}
      id={`${id}-label`}
      htmlFor={id}
    >
      {label}
      {required ? (
        <>
          <span aria-hidden="true" className="uir-combobox__required">
            {" *"}
          </span>
          <span className="uir-visually-hidden">{` ${t("common.required")}`}</span>
        </>
      ) : null}
    </label>
  ) : null;

  let place = -1;
  const drawOption = (option: T) => {
    place += 1;
    const index = place;
    const optionDisabled = getOptionDisabled(option);
    const selected = selectedKey !== null && keyOf(option) === selectedKey;
    const isActive = index === active;
    const description = defaultDescription(option);
    return (
      <li
        {...partProps("option", "uir-combobox__option", classNames, slotProps)}
        key={keyOf(option)}
        id={`${id}-option-${index}`}
        role="option"
        aria-selected={selected}
        aria-disabled={optionDisabled || undefined}
        data-index={index}
        data-active={isActive ? "" : undefined}
        data-selected={selected ? "" : undefined}
        data-disabled={optionDisabled ? "" : undefined}
        onMouseDown={(event) => event.preventDefault()}
        onPointerMove={() => {
          if (!optionDisabled && active !== index) setActive(index);
        }}
        onClick={() => {
          if (!optionDisabled) commit(option);
        }}
      >
        {renderOption ? (
          renderOption(option, {
            selected,
            active: isActive,
            disabled: optionDisabled,
            inputValue,
          })
        ) : (
          <>
            <span className="uir-combobox__option-label">
              {highlightMatches
                ? markText(labelOf(option), filtering ? inputValue : "")
                : labelOf(option)}
            </span>
            {description === undefined ? null : (
              <span className="uir-combobox__option-description">{description}</span>
            )}
          </>
        )}
      </li>
    );
  };

  return (
    <div
      {...partProps("root", "uir-combobox", classNames, slotProps, className)}
      style={{ ...slotProps?.root?.style, ...style }}
      data-size={size}
      data-open={shown ? "" : undefined}
      data-invalid={invalid ? "" : undefined}
      data-status={status}
      data-disabled={disabled ? "" : undefined}
      data-full-width={fullWidth ? "" : undefined}
      data-floating-label={floatingLabel && isRenderable(label) ? "" : undefined}
      data-raised={floatingLabel && (open || inputValue !== "") ? "" : undefined}
      data-has-start-adornment={isRenderable(startAdornment) ? "" : undefined}
      data-loading={loading ? "" : undefined}
    >
      {floatingLabel ? null : labelElement}

      <div
        {...partProps("control", "uir-combobox__control", classNames, slotProps)}
        data-floating-notch={floatingNotch ? "" : undefined}
        data-notch-raised={floatingNotch && (open || inputValue !== "") ? "" : undefined}
        data-notch-inert={floatingNotch && (disabled || readOnly) ? "" : undefined}
        ref={controlRef}
        onPointerDown={(event) => {
          // A press on the box's padding focuses the input rather than nothing.
          if (event.target === event.currentTarget) {
            event.preventDefault();
            inputRef.current?.focus();
          }
        }}
      >
        {floatingLabel ? labelElement : null}
        {floatingNotch ? <FloatingNotch label={label} required={required} /> : null}
        {isRenderable(startAdornment) ? (
          <span className="uir-combobox__adornment" aria-hidden="true">
            {startAdornment}
          </span>
        ) : null}
        <input
          {...slotProps?.input}
          {...rest}
          ref={composeRefs(ref, inputRef)}
          id={id}
          form={form}
          className={cx("uir-combobox__input", classNames?.input, slotProps?.input?.className)}
          type="text"
          role="combobox"
          autoComplete="off"
          aria-autocomplete="list"
          aria-expanded={shown}
          aria-controls={shown ? listboxId : undefined}
          aria-activedescendant={activeId}
          aria-describedby={rest["aria-describedby"] ?? helperId}
          aria-invalid={invalid ? true : rest["aria-invalid"]}
          required={required}
          disabled={disabled}
          readOnly={readOnly}
          placeholder={placeholder}
          value={inputValue}
          onChange={(event) => {
            setInputValue(event.target.value, "input");
            setFiltering(true);
            if (!open && !disabled && !readOnly) setOpen(true);
            // Reset; the list effect re-highlights the first match when `autoHighlight`.
            setActive(-1);
          }}
          onFocus={(event) => {
            onFocus?.(event);
            if (openOnFocus && !open) openList();
          }}
          onBlur={(event) => {
            onBlur?.(event);
            const next = event.relatedTarget as Node | null;
            if (next !== null && listRef.current?.contains(next)) return;
            settle();
          }}
          onClick={composeHandlers(() => {
            if (!open) openList();
          }, onClick)}
          onKeyDown={handleKeyDown}
        />
        {showClear ? (
          <button
            type="button"
            className="uir-combobox__clear"
            aria-label={t("combobox.clear")}
            tabIndex={-1}
            onMouseDown={(event) => event.preventDefault()}
            onClick={() => {
              commit(null);
              inputRef.current?.focus();
            }}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
              <path d="M7 7l10 10M17 7 7 17" />
            </svg>
          </button>
        ) : null}
        <button
          type="button"
          className="uir-combobox__toggle"
          aria-label={t("combobox.toggle")}
          aria-expanded={open}
          aria-controls={open ? listboxId : undefined}
          tabIndex={-1}
          disabled={disabled || readOnly}
          onMouseDown={(event) => event.preventDefault()}
          onClick={() => {
            if (open) closeList();
            else openList();
            inputRef.current?.focus();
          }}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
            <path d="M7 10l5 5 5-5" />
          </svg>
        </button>
      </div>

      {/*
        The input holds the option's label, which is for reading. The form gets the option's key, as from
        `Select`. Free text has no key, so it is sent as it was typed.
      */}
      {name === undefined ? null : (
        <input
          type="hidden"
          name={name}
          form={form}
          value={
            value !== null && (!allowCustomValue || inputValue === labelOf(value))
              ? keyOf(value)
              : allowCustomValue
                ? inputValue
                : ""
          }
          disabled={disabled}
        />
      )}

      {isRenderable(helper) ? (
        <div {...partProps("helper", "uir-combobox__helper", classNames, slotProps)} id={helperId}>
          {helper}
        </div>
      ) : reserveHelperSpace ? (
        <div
          {...partProps("helper", "uir-combobox__helper", classNames, slotProps)}
          data-reserved=""
          aria-hidden="true"
        />
      ) : null}

      <Popover
        open={shown}
        onOpenChange={(next) => {
          if (!next) settle();
        }}
        anchor={controlRef}
        placement="bottom"
        align="stretch"
        offset={4}
        autoFocus={false}
        restoreFocus={false}
        closeOnEscape={false}
        className={cx("uir-combobox__popover", popupClassName, classNames?.popup)}
        label={listLabel ?? (listLabelledBy === undefined ? t("combobox.toggle") : undefined)}
        aria-labelledby={listLabelledBy}
      >
        <ul
          {...partProps("listbox", "uir-combobox__listbox", classNames, slotProps)}
          ref={listRef}
          id={listboxId}
          role="listbox"
          aria-label={listLabel}
          aria-labelledby={listLabelledBy}
          style={
            menuMaxHeight === undefined
              ? slotProps?.listbox?.style
              : {
                  ...slotProps?.listbox?.style,
                  maxBlockSize:
                    typeof menuMaxHeight === "number" ? `${menuMaxHeight}px` : menuMaxHeight,
                }
          }
        >
          {/* Not while closed: a form draws again on every key, and a list can be long. */}
          {(shown ? groups : []).map(([group, members]) =>
            group === undefined ? (
              members.map(drawOption)
            ) : (
              <li
                {...partProps("group", "uir-combobox__group", classNames, slotProps)}
                key={`group-${group}`}
                role="group"
                aria-label={group}
              >
                <span className="uir-combobox__group-label" aria-hidden="true">
                  {group}
                </span>
                <ul role="presentation" className="uir-combobox__group-list">
                  {members.map(drawOption)}
                </ul>
              </li>
            )
          )}
        </ul>
        {/* Beside the list, not in it: a listbox holds options, and a status is announced. */}
        {loading || filtered.length === 0 ? (
          <div
            className="uir-combobox__empty"
            role="status"
            data-loading={loading ? "" : undefined}
          >
            {emptyText}
          </div>
        ) : null}
      </Popover>
    </div>
  );
}

/**
 * A text field that filters a list of options as the user types. Works with your own option
 * objects.
 *
 * **Use when** the list is long, or the options come from a server.
 *
 * **Use instead:** `MultiCombobox` to pick several, `Select` for a short fixed list, `Textbox` for
 * free text with no suggestions.
 *
 * **Note:** `value` and `onChange` carry the whole option object, or `null`. For options without
 * `label` and `value`, pass `getOptionLabel` and `getOptionKey`. For server search, pass
 * `filterOptions={(options) => options}` and fetch in `onInputChange`.
 *
 * @example
 * ```tsx
 * import { Combobox } from "uireload/components/combobox";
 *
 * const cities = [
 *   { value: "pnq", label: "Pune" },
 *   { value: "blr", label: "Bengaluru" },
 * ];
 *
 * <Combobox label="City" options={cities} onValueChange={(city) => console.log(city?.value)} />;
 * ```
 */
export const Combobox = forwardRef(ComboboxInner) as unknown as (<T = ComboboxOption>(
  props: ComboboxProps<T>
) => ReactElement | null) & { displayName?: string };

Combobox.displayName = "Combobox";
