/** MultiCombobox: type to search a list, choose several, and see them as chips in the field. */

import {
  forwardRef,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ClipboardEvent,
  type ForwardedRef,
  type KeyboardEvent,
  type ReactElement,
  type ReactNode,
} from "react";
import { isElement } from "../../internal/dom";
import {
  composeHandlers,
  composeRefs,
  cssLength,
  cx,
  glyph,
  isRenderable,
  partProps,
  readDirection,
  useTranslator,
  useControllableState,
  useDefaultProps,
  useFieldContext,
  useSafeId,
  useFormReset,
  withStatus,
  foldText,
} from "../../internal";
import { fieldLabel } from "../../internal/field-label";
import { markText } from "../../internal/pick-field";
import { Popover } from "../popover";
import type { ComboboxInputReason } from "../combobox";
import type { MultiComboboxOption, MultiComboboxProps } from "./multi-combobox.types";

function read(option: unknown, key: string): unknown {
  return typeof option === "object" && option !== null
    ? (option as Record<string, unknown>)[key]
    : undefined;
}

function defaultLabel(option: unknown): string {
  return String(read(option, "label") ?? option);
}

function defaultDisabled(option: unknown): boolean {
  return read(option, "disabled") === true;
}

function defaultGroup(option: unknown): string | undefined {
  const group = read(option, "group");
  return typeof group === "string" ? group : undefined;
}

function descriptionOf(option: unknown): string | undefined {
  const description = read(option, "description");
  return typeof description === "string" ? description : undefined;
}

/* Stands for "the first match, whatever that turns out to be", while typing changes the list. */
const FIRST_MATCH = -2;

/** A line in the list that the keyboard can land on. */
type Row<T> = { kind: "all" } | { kind: "option"; option: T } | { kind: "create"; text: string };

function MultiComboboxInner<T>(
  inProps: MultiComboboxProps<T>,
  ref: ForwardedRef<HTMLInputElement>
) {
  const field = useFieldContext();
  const {
    options,
    value: valueProp,
    defaultValue = [],
    onValueChange,
    inputValue: inputValueProp,
    onInputChange,
    getOptionLabel = defaultLabel,
    getOptionKey,
    getOptionDisabled = defaultDisabled,
    getOptionGroup = defaultGroup,
    filterOptions,
    renderOption,
    highlightMatches = false,
    renderChip,
    onCreateOption,
    separators = [],
    maxSelected = Number.POSITIVE_INFINITY,
    maxVisibleChips,
    hideSelected = false,
    showSelectAll = false,
    closeOnSelect = false,
    keepInputOnSelect = false,
    clearable = true,
    openOnFocus = false,
    loading = false,
    noOptionsText,
    loadingText,
    label,
    floatingLabel = false,
    helperText,
    status: statusProp,
    invalid = field?.invalid ?? false,
    required = field?.required ?? false,
    disabled = field?.disabled ?? false,
    readOnly = false,
    startAdornment,
    tone = "primary",
    size = "md",
    fullWidth = false,
    menuMaxHeight,
    name,
    messages,
    classNames,
    slotProps,
    className,
    style,
    id: idProp,
    placeholder,
    onKeyDown,
    onClick,
    onPaste,
    onFocus,
    onBlur,
    ...rest
  } = useDefaultProps("MultiCombobox", inProps);
  const t = useTranslator(messages);
  const ownStatus = invalid ? undefined : statusProp;
  const status = invalid ? undefined : (statusProp ?? field?.status);
  const helper = withStatus(ownStatus, helperText, t);

  const generated = useSafeId("uir-multi");
  const id = idProp ?? field?.id ?? generated;
  const listboxId = `${id}-listbox`;
  const hasHelper = isRenderable(helper);
  const helperId = hasHelper ? `${id}-helper` : field?.helperId;
  const locked = disabled || readOnly;

  const labelOf = getOptionLabel;
  const keyOf = useCallback(
    (option: T): string => {
      if (getOptionKey !== undefined) return getOptionKey(option);
      const key = read(option, "value");
      return typeof key === "string" || typeof key === "number" ? String(key) : labelOf(option);
    },
    [getOptionKey, labelOf]
  );

  const [value, setValue, resetValue] = useControllableState<readonly T[]>({
    value: valueProp,
    defaultValue,
    onChange: (next) => onValueChange?.([...next]),
  });
  const [inputValue, setInputValue, resetInputValue] = useControllableState<string>({
    value: inputValueProp,
    defaultValue: "",
  });
  const changeInput = (text: string, reason: ComboboxInputReason): void => {
    if (text === inputValue) return;
    setInputValue(text);
    onInputChange?.(text, reason);
  };
  const chosen = useMemo(() => new Set(value.map(keyOf)), [keyOf, value]);

  const [open, setOpen] = useState(false);
  const [focused, setFocused] = useState(false);
  const [active, setActive] = useState(-1);
  const [announcement, setAnnouncement] = useState("");

  const inputRef = useRef<HTMLInputElement | null>(null);
  const controlRef = useRef<HTMLDivElement | null>(null);
  const chipsRef = useRef<HTMLSpanElement | null>(null);
  useFormReset(inputRef, () => {
    resetValue();
    resetInputValue();
    setAnnouncement("");
  });
  const listRef = useRef<HTMLDivElement | null>(null);

  /* ---- The list -------------------------------------------------------- */

  const matches = useMemo<readonly T[]>(() => {
    let found: readonly T[];
    if (filterOptions) found = filterOptions(options, inputValue);
    else {
      const needle = foldText(inputValue.trim());
      found =
        needle === ""
          ? options
          : options.filter((option) =>
              foldText(`${labelOf(option)} ${descriptionOf(option) ?? ""}`).includes(needle)
            );
    }
    return hideSelected ? found.filter((option) => !chosen.has(keyOf(option))) : found;
  }, [chosen, filterOptions, hideSelected, inputValue, keyOf, labelOf, options]);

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

  const typed = inputValue.trim();
  const canCreate = onCreateOption !== undefined;
  /** What there is already, by its label. Only read when something new can be made. */
  const taken = useMemo(
    () =>
      new Set(canCreate ? [...options, ...value].map((option) => foldText(labelOf(option))) : []),
    [canCreate, labelOf, options, value]
  );
  const creatable = canCreate && typed !== "" && !taken.has(foldText(typed));
  const rows: Row<T>[] = [
    ...(showSelectAll && matches.length > 0 ? [{ kind: "all" as const }] : []),
    ...groups.flatMap(([, members]) =>
      members.map((option) => ({ kind: "option" as const, option }))
    ),
    ...(creatable ? [{ kind: "create" as const, text: typed }] : []),
  ];

  const full = value.length >= maxSelected;
  const isOff = (option: T): boolean =>
    getOptionDisabled(option) || (full && !chosen.has(keyOf(option)));
  const selectable = matches.filter((option) => !getOptionDisabled(option));
  const chosenHere = selectable.filter((option) => chosen.has(keyOf(option))).length;
  const allChosen = selectable.length > 0 && chosenHere === selectable.length;
  const rowOff = (row: Row<T> | undefined): boolean => {
    if (row === undefined) return true;
    if (row.kind === "option") return isOff(row.option);
    return row.kind === "create" ? full : full && !allChosen;
  };

  const activeIndex =
    active === FIRST_MATCH
      ? rows.findIndex((entry) => entry.kind !== "all" && !rowOff(entry))
      : Math.min(active, rows.length - 1);
  useEffect(() => {
    if (!open || activeIndex < 0) return;
    listRef.current
      ?.querySelector<HTMLElement>(`[data-index="${activeIndex}"]`)
      ?.scrollIntoView?.({ block: "nearest" });
  }, [activeIndex, open]);

  const openList = (at = -1): void => {
    if (locked) return;
    setOpen(true);
    setActive(at);
  };
  const closeList = (): void => {
    setOpen(false);
    setActive(-1);
  };
  const move = (step: 1 | -1, from = activeIndex): void => {
    let next = from < 0 && step === -1 ? 0 : from;
    for (let tries = 0; tries < rows.length; tries += 1) {
      next = (next + step + rows.length) % rows.length;
      if (!rowOff(rows[next])) {
        setActive(next);
        return;
      }
    }
  };

  /* ---- Changing the selection ------------------------------------------ */

  const update = (next: readonly T[]): void => {
    setValue(next);
    setAnnouncement(t("multiCombobox.count", { count: next.length }));
  };
  const remove = (option: T): void => {
    if (locked) return;
    const key = keyOf(option);
    update(value.filter((other) => keyOf(other) !== key));
  };
  const add = (extra: readonly T[]): void => {
    const known = new Set(chosen);
    const next = [...value];
    for (const option of extra) {
      const key = keyOf(option);
      if (known.has(key) || next.length >= maxSelected) continue;
      known.add(key);
      next.push(option);
    }
    if (next.length > value.length) update(next);
  };

  const choose = (row: Row<T> | undefined): void => {
    if (row === undefined || rowOff(row)) return;
    if (row.kind === "all") {
      if (allChosen) {
        const here = new Set(selectable.map(keyOf));
        update(value.filter((option) => !here.has(keyOf(option))));
      } else {
        add(selectable);
      }
      return;
    }
    if (row.kind === "create") {
      const created = onCreateOption?.(row.text);
      if (created === undefined) return;
      add([created]);
      changeInput("", "select");
    } else {
      if (chosen.has(keyOf(row.option))) remove(row.option);
      else add([row.option]);
      if (!keepInputOnSelect) changeInput("", "select");
    }
    if (closeOnSelect) closeList();
  };

  /** Adds each piece of a separated list, and gives back what could not be matched. */
  const addPieces = (pieces: readonly string[]): string[] => {
    const found: T[] = [];
    const unknown: string[] = [];
    for (const piece of pieces) {
      const text = piece.trim();
      if (text === "") continue;
      const match =
        options.find((option) => foldText(labelOf(option)) === foldText(text)) ??
        onCreateOption?.(text);
      if (match === undefined) unknown.push(text);
      else if (!getOptionDisabled(match)) found.push(match);
    }
    if (found.length > 0) add(found);
    return unknown;
  };
  const split = (text: string): string[] => {
    let pieces = [text];
    for (const separator of separators) pieces = pieces.flatMap((piece) => piece.split(separator));
    return pieces;
  };

  const type = (text: string): void => {
    const pieces = split(text);
    if (pieces.length > 1) {
      const last = pieces.pop() ?? "";
      const unknown = addPieces(pieces);
      changeInput([...unknown, last].join(unknown.length > 0 ? " " : "").trimStart(), "input");
    } else {
      changeInput(text, "input");
    }
    openList(FIRST_MATCH);
  };
  const paste = (event: ClipboardEvent<HTMLInputElement>): void => {
    if (locked || separators.length === 0) return;
    /* A copied column of cells is a list too, whatever the separators are. */
    const pieces = event.clipboardData.getData("text").split(/\r?\n/).flatMap(split);
    if (pieces.length < 2) return;
    event.preventDefault();
    changeInput(addPieces(pieces).join(" "), "input");
  };

  /* ---- Keyboard -------------------------------------------------------- */

  const chipButtons = (): HTMLElement[] => [
    ...(chipsRef.current?.querySelectorAll<HTMLElement>("[data-chip-remove]") ?? []),
  ];

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>): void => {
    onKeyDown?.(event);
    if (event.defaultPrevented || event.nativeEvent.isComposing) return;
    const start =
      event.currentTarget.selectionStart === 0 && event.currentTarget.selectionEnd === 0;
    const back = readDirection(event.currentTarget) === "rtl" ? "ArrowRight" : "ArrowLeft";
    switch (event.key) {
      case "ArrowDown":
      case "ArrowUp": {
        event.preventDefault();
        const step = event.key === "ArrowDown" ? 1 : -1;
        if (open && event.altKey && step === -1) closeList();
        else if (open) move(step);
        else {
          openList();
          if (!event.altKey) move(step, step === 1 ? -1 : 0);
        }
        return;
      }
      case "Enter":
        if (!open || activeIndex < 0) return;
        event.preventDefault();
        choose(rows[activeIndex]);
        return;
      case "Escape":
        if (open) closeList();
        else if (inputValue !== "") changeInput("", "clear");
        else return;
        event.preventDefault();
        event.stopPropagation();
        return;
      case "Backspace": {
        const last = value.at(-1);
        if (inputValue === "" && last !== undefined) remove(last);
        return;
      }
      default:
        if (event.key === back && start) {
          const last = chipButtons().at(-1);
          if (last === undefined) return;
          event.preventDefault();
          last.focus();
        }
    }
  };

  /* The chips are one stop: left from the input goes in, and the arrows move between them. */
  const handleChipKey = (event: KeyboardEvent<HTMLButtonElement>, option: T): void => {
    const buttons = chipButtons();
    const index = buttons.indexOf(event.currentTarget);
    const rtl = readDirection(event.currentTarget) === "rtl";
    const focusAt = (at: number): void => {
      (at >= 0 && at < buttons.length ? buttons[at] : inputRef.current)?.focus();
    };
    if (event.key === (rtl ? "ArrowRight" : "ArrowLeft")) {
      if (index > 0) focusAt(index - 1);
    } else if (event.key === (rtl ? "ArrowLeft" : "ArrowRight")) focusAt(index + 1);
    else if (event.key === "Home") focusAt(0);
    else if (event.key === "End" || event.key === "Escape") inputRef.current?.focus();
    else if (event.key === "Backspace" || event.key === "Delete") {
      focusAt(buttons.length === 1 ? -1 : index === 0 ? 1 : index - 1);
      remove(option);
    } else return;
    event.preventDefault();
  };

  /* ---- Drawing ---------------------------------------------------------- */

  const inUse = focused || open;
  const visible =
    maxVisibleChips === undefined || inUse ? value : value.slice(0, Math.max(0, maxVisibleChips));
  const hiddenCount = value.length - visible.length;
  const plainLabel = typeof label === "string" ? label : undefined;
  const listStatus = loading
    ? (loadingText ?? t("common.loading"))
    : full
      ? t("multiCombobox.limit", { max: maxSelected })
      : rows.length === 0
        ? (noOptionsText ?? t("multiCombobox.noOptions"))
        : null;

  const check = (state: "on" | "off" | "some"): ReactNode => (
    <span className="uir-multi-combobox__check" data-state={state} aria-hidden="true">
      {state === "on" ? glyph("check") : state === "some" ? glyph("minus") : null}
    </span>
  );

  let position = -1;
  const row = (entry: Row<T>, key: string): ReactNode => {
    position += 1;
    const index = position;
    const off = rowOff(entry);
    const isActive = index === activeIndex;
    const selected =
      entry.kind === "all" ? allChosen : entry.kind === "option" && chosen.has(keyOf(entry.option));
    let content: ReactNode;
    if (entry.kind === "all") {
      content = (
        <>
          {check(allChosen ? "on" : chosenHere > 0 ? "some" : "off")}
          <span className="uir-multi-combobox__option-label">{t("multiCombobox.selectAll")}</span>
        </>
      );
    } else if (entry.kind === "create") {
      content = (
        <>
          <span className="uir-multi-combobox__plus" aria-hidden="true">
            {glyph("plus")}
          </span>
          <span className="uir-multi-combobox__option-label">
            {t("multiCombobox.create", { text: entry.text })}
          </span>
        </>
      );
    } else if (renderOption !== undefined) {
      content = renderOption(entry.option, {
        selected,
        active: isActive,
        disabled: off,
        inputValue,
      });
    } else {
      const description = descriptionOf(entry.option);
      content = (
        <>
          {hideSelected ? null : check(selected ? "on" : "off")}
          <span className="uir-multi-combobox__option-copy">
            <span className="uir-multi-combobox__option-label">
              {highlightMatches
                ? markText(labelOf(entry.option), inputValue)
                : labelOf(entry.option)}
            </span>
            {description === undefined ? null : (
              <span className="uir-multi-combobox__option-description">{description}</span>
            )}
          </span>
        </>
      );
    }
    return (
      <div
        {...partProps("option", "uir-multi-combobox__option", classNames, slotProps)}
        key={key}
        id={`${id}-option-${index}`}
        role="option"
        aria-selected={selected}
        aria-disabled={off || undefined}
        data-index={index}
        data-kind={entry.kind}
        data-active={isActive ? "" : undefined}
        data-selected={selected ? "" : undefined}
        data-disabled={off ? "" : undefined}
        onMouseDown={(event) => event.preventDefault()}
        onPointerMove={() => {
          if (!off && active !== index) setActive(index);
        }}
        onClick={() => choose(entry)}
      >
        {content}
      </div>
    );
  };

  const labelled = fieldLabel({
    base: "uir-multi-combobox",
    label,
    floating: floatingLabel,
    raised: open || value.length > 0 || inputValue !== "" || isRenderable(startAdornment),
    inert: disabled || readOnly,
    required,
    htmlFor: id,
    classNames,
    slotProps,
    t,
  });

  return (
    <div
      {...partProps("root", labelled.className, classNames, slotProps, className)}
      style={{ ...slotProps?.root?.style, ...style }}
      data-size={size}
      data-tone={tone}
      data-open={open ? "" : undefined}
      data-invalid={invalid ? "" : undefined}
      data-status={status}
      data-disabled={disabled ? "" : undefined}
      data-full-width={fullWidth ? "" : undefined}
      {...labelled.root}
      data-loading={loading ? "" : undefined}
    >
      {labelled.above}
      <div
        {...partProps("control", "uir-multi-combobox__control", classNames, slotProps)}
        {...labelled.control}
        ref={controlRef}
        data-filled={value.length > 0 ? "" : undefined}
        /* The chips count as the field too: folding them away while one has focus would lose it. */
        onFocus={() => setFocused(true)}
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false);
        }}
        onPointerDown={(event) => {
          /* The space around the chips belongs to the field, so it behaves like the input. */
          if (isElement(event.target) && event.target.closest("button, input") === null) {
            event.preventDefault();
            inputRef.current?.focus();
            openList();
          }
        }}
      >
        {labelled.inside}
        {labelled.outline}

        {isRenderable(startAdornment) ? (
          <span className="uir-multi-combobox__adornment" aria-hidden="true">
            {startAdornment}
          </span>
        ) : null}
        <span className="uir-multi-combobox__values">
          {visible.length > 0 ? (
            <span
              {...partProps("chips", "uir-multi-combobox__chips", classNames, slotProps)}
              ref={chipsRef}
              role="list"
              aria-label={t("multiCombobox.selected")}
            >
              {visible.map((option) => (
                <span
                  {...partProps("chip", "uir-multi-combobox__chip", classNames, slotProps)}
                  key={keyOf(option)}
                  role="listitem"
                >
                  {renderChip === undefined ? (
                    <>
                      <span className="uir-multi-combobox__chip-label">{labelOf(option)}</span>
                      {locked ? null : (
                        <button
                          {...partProps(
                            "chip-remove",
                            "uir-multi-combobox__chip-remove",
                            classNames,
                            slotProps
                          )}
                          type="button"
                          tabIndex={-1}
                          data-chip-remove=""
                          aria-label={t("multiCombobox.remove", { item: labelOf(option) })}
                          onKeyDown={(event) => handleChipKey(event, option)}
                          onClick={() => {
                            remove(option);
                            inputRef.current?.focus();
                          }}
                        >
                          {glyph("close")}
                        </button>
                      )}
                    </>
                  ) : (
                    renderChip(option, { remove: () => remove(option), disabled: locked })
                  )}
                </span>
              ))}
            </span>
          ) : null}
          {hiddenCount > 0 ? (
            <span {...partProps("more", "uir-multi-combobox__more", classNames, slotProps)}>
              {t("multiCombobox.more", { count: hiddenCount })}
            </span>
          ) : null}
          <input
            {...slotProps?.input}
            {...rest}
            ref={composeRefs(ref, inputRef)}
            id={id}
            className={cx(
              "uir-multi-combobox__input",
              classNames?.input,
              slotProps?.input?.className
            )}
            type="text"
            role="combobox"
            autoComplete="off"
            aria-autocomplete="list"
            aria-expanded={open}
            aria-controls={open ? listboxId : undefined}
            aria-activedescendant={
              open && activeIndex >= 0 ? `${id}-option-${activeIndex}` : undefined
            }
            aria-describedby={rest["aria-describedby"] ?? helperId}
            aria-invalid={invalid ? true : rest["aria-invalid"]}
            aria-required={required || undefined}
            /* The browser would ask for text, but it is the choices that are required. */
            required={required && value.length === 0}
            disabled={disabled}
            readOnly={readOnly}
            placeholder={value.length === 0 ? placeholder : undefined}
            value={inputValue}
            onChange={(event) => type(event.target.value)}
            onPaste={composeHandlers(paste, onPaste)}
            onFocus={(event) => {
              onFocus?.(event);
              if (openOnFocus) openList();
            }}
            onBlur={(event) => {
              onBlur?.(event);
              const to = event.relatedTarget as Node | null;
              if (to !== null && listRef.current?.contains(to)) return;
              closeList();
              changeInput("", "reset");
            }}
            onClick={composeHandlers(() => {
              if (!open) openList();
            }, onClick)}
            onKeyDown={handleKeyDown}
          />
        </span>
        <span className="uir-multi-combobox__actions">
          {clearable && !locked && value.length > 0 ? (
            <button
              {...partProps("clear", "uir-multi-combobox__button", classNames, slotProps)}
              type="button"
              aria-label={t("multiCombobox.clear")}
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => {
                update([]);
                changeInput("", "clear");
                inputRef.current?.focus();
              }}
            >
              {glyph("close")}
            </button>
          ) : null}
          <button
            {...partProps(
              "toggle",
              "uir-multi-combobox__button uir-multi-combobox__toggle",
              classNames,
              slotProps
            )}
            type="button"
            tabIndex={-1}
            aria-label={t("multiCombobox.toggle")}
            aria-expanded={open}
            aria-controls={open ? listboxId : undefined}
            disabled={locked}
            onMouseDown={(event) => event.preventDefault()}
            onClick={() => {
              inputRef.current?.focus();
              if (open) closeList();
              else openList();
            }}
          >
            {glyph("chevron-down")}
          </button>
        </span>
      </div>
      {hasHelper ? (
        <div
          {...partProps("helper", "uir-multi-combobox__helper", classNames, slotProps)}
          id={helperId}
        >
          {helper}
        </div>
      ) : null}
      <div className="uir-visually-hidden" aria-live="polite">
        {announcement}
      </div>
      {name === undefined
        ? null
        : value.map((option) => (
            <input
              key={keyOf(option)}
              type="hidden"
              name={name}
              form={rest.form}
              value={keyOf(option)}
              disabled={disabled}
            />
          ))}
      <Popover
        open={open}
        onOpenChange={(next) => {
          if (!next) closeList();
        }}
        anchor={controlRef}
        placement="bottom"
        align="stretch"
        offset={4}
        autoFocus={false}
        restoreFocus={false}
        closeOnEscape={false}
        className={cx(
          "uir-multi-combobox__popover",
          classNames?.popup,
          slotProps?.popup?.className
        )}
        label={plainLabel ?? t("multiCombobox.toggle")}
      >
        <div
          {...partProps("listbox", "uir-multi-combobox__listbox", classNames, slotProps)}
          ref={listRef}
          id={listboxId}
          role="listbox"
          aria-multiselectable="true"
          aria-label={plainLabel ?? t("multiCombobox.toggle")}
          style={{
            ...slotProps?.listbox?.style,
            ...(menuMaxHeight === undefined ? {} : { maxBlockSize: cssLength(menuMaxHeight) }),
          }}
        >
          {/* Not while closed: a form draws again on every key, and a list can be long. */}
          {open && rows[0]?.kind === "all" ? row(rows[0], "all") : null}
          {(open ? groups : []).map(([group, members]) => {
            const listed = members.map((option) =>
              row({ kind: "option", option }, `option-${keyOf(option)}`)
            );
            if (group === undefined) return listed;
            return (
              <div
                {...partProps("group", "uir-multi-combobox__group", classNames, slotProps)}
                key={`group-${group}`}
                role="group"
                aria-label={group}
              >
                <div className="uir-multi-combobox__group-label" aria-hidden="true">
                  {group}
                </div>
                {listed}
              </div>
            );
          })}
          {open && creatable ? row({ kind: "create", text: typed }, "create") : null}
        </div>
        {listStatus === null ? null : (
          <div className="uir-multi-combobox__status" role="status">
            {listStatus}
          </div>
        )}
      </Popover>
    </div>
  );
}

/**
 * A field that searches a list as you type and holds several choices as removable chips.
 *
 * **Use when** people choose more than one from a list too long to scan: tags, people, countries.
 *
 * **Use instead:** `Combobox` for one choice, `Checkbox` for up to about seven that can all be shown.
 *
 * **Note:** options are compared by `getOptionKey`, so chosen ones do not have to be the same objects.
 * Pass `onCreateOption` to accept text that is not in the list.
 *
 * @example
 * ```tsx
 * import { MultiCombobox } from "uireload/components/multi-combobox";
 *
 * <MultiCombobox
 *   label="Reviewers"
 *   placeholder="Search people"
 *   maxSelected={3}
 *   options={[
 *     { value: "asha", label: "Asha Rao", description: "Design" },
 *     { value: "vikram", label: "Vikram Shah", description: "Engineering" },
 *   ]}
 *   onValueChange={(people) => console.log(people.map((person) => person.value))}
 * />;
 * ```
 */
export const MultiCombobox = forwardRef(MultiComboboxInner) as unknown as (<
  T = MultiComboboxOption,
>(
  props: MultiComboboxProps<T>
) => ReactElement | null) & { displayName?: string };
MultiCombobox.displayName = "MultiCombobox";
