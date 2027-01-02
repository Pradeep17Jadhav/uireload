/** MentionField: a text of several lines in which a sign, such as @, opens a list to pick from. */

import {
  forwardRef,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import { useAnnounce } from "../../internal/use-announce";
import {
  composeHandlers,
  composeRefs,
  cx,
  foldText,
  isRenderable,
  isThenable,
  partProps,
  useControllableState,
  useDefaultProps,
  useFieldContext,
  useFormReset,
  useIsomorphicLayoutEffect,
  useSafeId,
  useTranslator,
  withStatus,
} from "../../internal";
import { documentOf } from "../../internal/dom";
import { fieldLabel } from "../../internal/field-label";
import { Popover } from "../popover";
import { findMentions, findQuery, type KnownMentions } from "./find-mentions";
import type { MentionFieldProps, MentionOption, MentionTrigger } from "./mention-field.types";

const NONE: readonly MentionOption[] = [];

/** Those that fit, with the ones that start with it first. */
function search(options: readonly MentionOption[], query: string): readonly MentionOption[] {
  const needle = foldText(query.trim());
  if (needle === "") return options;
  const first: MentionOption[] = [];
  const others: MentionOption[] = [];
  for (const option of options) {
    const label = foldText(option.label);
    if (!`${label} ${foldText(option.description ?? "")}`.includes(needle)) continue;
    const starts =
      label.startsWith(needle) || label.split(/\s+/).some((word) => word.startsWith(needle));
    (starts ? first : others).push(option);
  }
  return [...first, ...others];
}

/**
 * A text field where typing `@` opens a list of people to mention.
 *
 * **Use when** people write comments or messages and call others into them, or tag topics with `#`.
 *
 * **Use instead:** `MultiCombobox` to pick people with no text around them, `Textbox` with `multiline` for
 * text alone.
 *
 * **Note:** the value is plain text. `onValueChange` also gets the mentions that are in it, with the
 * `value` of each, so store those to know who was meant.
 *
 * @example
 * ```tsx
 * import { MentionField } from "uireload/components/mention-field";
 *
 * <MentionField
 *   label="Comment"
 *   placeholder="Write a comment, and type @ to mention someone"
 *   options={[
 *     { value: "asha", label: "Asha Rao", description: "Design" },
 *     { value: "vikram", label: "Vikram Shah", description: "Engineering" },
 *   ]}
 *   onValueChange={(text, mentions) => console.log(text, mentions.length)}
 * />;
 * ```
 */
export const MentionField = forwardRef<HTMLTextAreaElement, MentionFieldProps>(
  function MentionField(inProps, ref) {
    const field = useFieldContext();
    const {
      options = NONE,
      triggers: triggersProp,
      known: knownProp = NONE,
      value: valueProp,
      defaultValue = "",
      onValueChange,
      onMention,
      onSubmit,
      searchDelay = 200,
      highlight = true,
      deleteWhole = true,
      minRows = 3,
      maxRows = 10,
      renderOption,
      noOptionsText,
      footer,
      label,
      floatingLabel = false,
      helperText,
      invalid = field?.invalid ?? false,
      status: statusProp,
      variant = "outline",
      tone = "primary",
      size = "md",
      fullWidth = false,
      required = field?.required ?? false,
      disabled = field?.disabled ?? false,
      readOnly = false,
      messages,
      classNames,
      slotProps,
      className,
      style,
      id: idProp,
      onKeyDown,
      onSelect,
      onBlur,
      onScroll,
      ...rest
    } = useDefaultProps("MentionField", inProps);
    const t = useTranslator(messages);
    const announce = useAnnounce();
    const generated = useSafeId("uir-mention");
    const id = idProp ?? field?.id ?? generated;
    const listboxId = `${id}-listbox`;

    const triggers = useMemo<readonly MentionTrigger[]>(
      () => triggersProp ?? [{ sign: "@", options }],
      [options, triggersProp]
    );
    /** What was picked here, for options that come from a function and are not on any list. */
    const [picked, setPicked] = useState<ReadonlyMap<string, MentionOption>>(new Map());
    const known = useMemo<KnownMentions>(() => {
      const all = new Map<string, { sign: string; option: MentionOption }>();
      for (const { sign, options: list } of triggers) {
        for (const option of typeof list === "function" ? knownProp : list) {
          all.set(`${sign}${option.label}`, { sign, option });
        }
        for (const [written, option] of picked) {
          if (written.startsWith(sign)) all.set(written, { sign, option });
        }
      }
      return all;
    }, [knownProp, picked, triggers]);

    const pickedNow = useRef(known);
    pickedNow.current = known;
    const [value, setValue, resetValue] = useControllableState<string>({
      value: valueProp,
      defaultValue,
      onChange: (next) => onValueChange?.(next, findMentions(next, pickedNow.current)),
    });
    const mentions = useMemo(() => findMentions(value, known), [known, value]);

    const input = useRef<HTMLTextAreaElement | null>(null);
    const backdrop = useRef<HTMLDivElement | null>(null);
    const anchor = useRef<HTMLSpanElement | null>(null);
    const list = useRef<HTMLDivElement | null>(null);
    useFormReset(input, resetValue);

    /* ---- What is being typed --------------------------------------------- */

    /** Where the caret is, or `null` while it is not a caret or not here. */
    const [caret, setCaret] = useState<number | null>(null);
    /** The sign whose list was closed with Escape. It stays closed until another one is typed. */
    const [closed, setClosed] = useState<number | null>(null);
    const query =
      caret === null || disabled || readOnly ? null : findQuery(value, caret, triggers, mentions);
    const asked = query !== null && query.start !== closed ? query : null;

    const [found, setFound] = useState<{ key: string; options: readonly MentionOption[] } | null>(
      null
    );
    const finder = typeof asked?.trigger.options === "function" ? asked.trigger.options : null;
    const text = asked?.text ?? "";
    const key = asked === null ? "" : `${asked.trigger.sign}${text}`;
    const find = useRef(finder);
    find.current = finder;
    const asks = finder !== null;
    useEffect(() => {
      if (!asks || key === "") return;
      let stale = false;
      const timer = setTimeout(() => {
        const answer = find.current?.(text) ?? NONE;
        const take = (next: readonly MentionOption[]): void => {
          if (!stale) setFound({ key, options: next });
        };
        if (isThenable(answer)) {
          answer.then(take, () => take(NONE));
        } else {
          take(answer);
        }
      }, searchDelay);
      return () => {
        stale = true;
        clearTimeout(timer);
      };
    }, [asks, key, searchDelay, text]);

    const listed =
      asked === null
        ? NONE
        : typeof asked.trigger.options === "function"
          ? /* The last answer stays until the next one is there, but not under another sign. */
            found?.key.startsWith(asked.trigger.sign) === true
            ? found.options
            : NONE
          : search(asked.trigger.options, text);
    const loading = asks && found?.key !== key;
    /* After a space it is only a name while a name still fits. Otherwise it is the next word. */
    const open = asked !== null && (listed.length > 0 || !/\s/.test(text));

    const [active, setActive] = useState(0);
    const [activeKey, setActiveKey] = useState(key);
    if (activeKey !== key) {
      setActiveKey(key);
      setActive(0);
    }
    const free = listed.findIndex((option) => option.disabled !== true);
    const index = listed[active] !== undefined && listed[active].disabled !== true ? active : free;

    const count = listed.length;
    useEffect(() => {
      if (open && !loading) announce(t("mentionField.count", { count }));
      // Not on `t`: the words did not change, only the function that makes them.
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [count, loading, open]);
    useEffect(() => {
      if (!open || index < 0) return;
      list.current
        ?.querySelector<HTMLElement>(`[data-index="${index}"]`)
        ?.scrollIntoView?.({ block: "nearest" });
    }, [index, open]);

    /* ---- Changing the text ----------------------------------------------- */

    const caretAfter = useRef<number | null>(null);
    useIsomorphicLayoutEffect(() => {
      if (caretAfter.current === null) return;
      input.current?.setSelectionRange(caretAfter.current, caretAfter.current);
      caretAfter.current = null;
    });

    /** Puts a text in place of another, in a way that Undo knows about where the browser can. */
    const replace = (from: number, to: number, next: string): void => {
      const node = input.current;
      if (node === null) return;
      node.focus({ preventScroll: true });
      node.setSelectionRange(from, to);
      const doc = documentOf(node);
      const typed =
        typeof doc.execCommand === "function" &&
        doc.execCommand(next === "" ? "delete" : "insertText", false, next);
      if (!typed) {
        caretAfter.current = from + next.length;
        setValue(value.slice(0, from) + next + value.slice(to));
      }
      setCaret(from + next.length);
    };

    const pick = (option: MentionOption | undefined): void => {
      if (option === undefined || option.disabled === true || asked === null || caret === null) {
        return;
      }
      const { sign } = asked.trigger;
      const written = `${sign}${option.label}`;
      if (!known.has(written)) {
        /* Known at once, so that the change this makes already reports it. */
        pickedNow.current = new Map(known).set(written, { sign, option });
        setPicked((now) => new Map(now).set(written, option));
      }
      const spaced = /^\s/.test(value.slice(caret));
      replace(asked.start, caret, spaced ? written : `${written} `);
      onMention?.(option, sign);
    };

    const move = (step: 1 | -1): void => {
      let next = index;
      for (let tries = 0; tries < count; tries += 1) {
        next = (next + step + count) % count;
        if (listed[next]?.disabled !== true) {
          setActive(next);
          return;
        }
      }
    };

    const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>): void => {
      if (event.nativeEvent.isComposing) return;
      if (open) {
        if (event.key === "Escape") {
          event.preventDefault();
          event.stopPropagation();
          setClosed(asked.start);
          return;
        }
        if (index >= 0) {
          if (event.key === "ArrowDown" || event.key === "ArrowUp") {
            event.preventDefault();
            move(event.key === "ArrowDown" ? 1 : -1);
            return;
          }
          if ((event.key === "Enter" || event.key === "Tab") && !event.shiftKey) {
            event.preventDefault();
            pick(listed[index]);
            return;
          }
        }
      }
      const { selectionStart: from, selectionEnd: to } = event.currentTarget;
      if (event.key === "Backspace" && deleteWhole && from === to && !readOnly) {
        const mention = mentions.find((one) => one.end === from);
        if (mention === undefined || event.ctrlKey || event.metaKey || event.altKey) return;
        event.preventDefault();
        replace(mention.start, mention.end, "");
        return;
      }
      if (event.key === "Enter" && onSubmit !== undefined && !event.shiftKey) {
        event.preventDefault();
        if (value.trim() !== "") onSubmit(value, mentions);
      }
    };

    /* ---- Drawing ---------------------------------------------------------- */

    /** The text again, under the field, with the mentions marked and the sign the list belongs to. */
    const copy: ReactNode[] = [];
    let at = 0;
    const cuts = [
      ...mentions.map((mention) => ({ start: mention.start, end: mention.end, mention: true })),
      ...(asked === null
        ? []
        : [
            {
              start: asked.start,
              end: asked.start + asked.trigger.sign.length,
              mention: false,
            },
          ]),
    ].sort((a, b) => a.start - b.start);
    for (const cut of cuts) {
      copy.push(value.slice(at, cut.start));
      copy.push(
        cut.mention ? (
          <span
            {...partProps("mention", "uir-mention-field__mention", classNames, slotProps)}
            key={cut.start}
          >
            {value.slice(cut.start, cut.end)}
          </span>
        ) : (
          <span ref={anchor} key={cut.start}>
            {value.slice(cut.start, cut.end)}
          </span>
        )
      );
      at = cut.end;
    }
    copy.push(value.slice(at));

    const status = invalid ? undefined : (statusProp ?? field?.status);
    const helper = withStatus(invalid ? undefined : statusProp, helperText, t);
    const hasHelper = isRenderable(helper);
    const helperId = hasHelper ? `${id}-helper` : field?.helperId;
    const popupName = t("mentionField.list");

    const labelled = fieldLabel({
      base: "uir-mention-field",
      label,
      floating: floatingLabel,
      raised: value !== "",
      inert: disabled || readOnly,
      plain: variant !== "outline",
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
        data-variant={variant === "soft" ? "filled" : variant}
        data-invalid={invalid ? "" : undefined}
        data-status={status}
        data-disabled={disabled ? "" : undefined}
        data-full-width={fullWidth ? "" : undefined}
        {...labelled.root}
        data-highlight={highlight ? "" : undefined}
      >
        {labelled.above}
        <div
          {...partProps("control", "uir-mention-field__control", classNames, slotProps)}
          {...labelled.control}
        >
          {labelled.inside}
          {labelled.outline}

          <div
            className="uir-mention-field__area"
            style={
              {
                "--uir-mention-field-min-rows": minRows,
                "--uir-mention-field-max-rows": Math.max(minRows, maxRows),
              } as CSSProperties
            }
          >
            <div className="uir-mention-field__copy" ref={backdrop} aria-hidden="true">
              {copy}
              {/* An empty last line has no height of its own. */}
              {"\n"}
            </div>
            <textarea
              {...slotProps?.input}
              {...rest}
              ref={composeRefs(input, ref)}
              id={id}
              className={cx(
                "uir-mention-field__input",
                classNames?.input,
                slotProps?.input?.className
              )}
              rows={1}
              value={value}
              required={required}
              disabled={disabled}
              readOnly={readOnly}
              aria-invalid={invalid ? true : rest["aria-invalid"]}
              aria-describedby={rest["aria-describedby"] ?? helperId}
              aria-autocomplete="list"
              aria-haspopup="listbox"
              aria-controls={open ? listboxId : undefined}
              aria-activedescendant={open && index >= 0 ? `${id}-option-${index}` : undefined}
              onChange={(event) => {
                setValue(event.target.value);
                setCaret(event.target.selectionStart);
              }}
              onSelect={composeHandlers((event) => {
                const { selectionStart: from, selectionEnd: to } = event.currentTarget;
                setCaret(from === to ? from : null);
              }, onSelect)}
              onBlur={composeHandlers(() => {
                setCaret(null);
                setClosed(null);
              }, onBlur)}
              onScroll={composeHandlers((event) => {
                if (backdrop.current !== null) {
                  backdrop.current.scrollTop = event.currentTarget.scrollTop;
                }
              }, onScroll)}
              onKeyDown={composeHandlers(handleKeyDown, onKeyDown)}
            />
          </div>
          {isRenderable(footer) ? <div className="uir-mention-field__footer">{footer}</div> : null}
        </div>
        {hasHelper ? (
          <div
            {...partProps("helper", "uir-mention-field__helper", classNames, slotProps)}
            id={helperId}
          >
            {helper}
          </div>
        ) : null}
        <Popover
          {...partProps("popup", "uir-mention-field__popup", classNames, slotProps)}
          open={open}
          onOpenChange={(next) => {
            if (!next && asked !== null) setClosed(asked.start);
          }}
          anchor={anchor}
          placement="bottom"
          align="start"
          offset={6}
          autoFocus={false}
          restoreFocus={false}
          closeOnEscape={false}
          /* Leaving the field closes it. A press in the text beside it does not. */
          closeOnOutsidePress={false}
          closeOnAnchorOutOfView={false}
          label={popupName}
        >
          <div
            {...partProps("listbox", "uir-mention-field__listbox", classNames, slotProps)}
            ref={list}
            id={listboxId}
            role="listbox"
            aria-label={popupName}
            aria-busy={loading || undefined}
          >
            {listed.map((option, position) => {
              const isActive = position === index;
              return (
                <div
                  {...partProps("option", "uir-mention-field__option", classNames, slotProps)}
                  key={option.value}
                  id={`${id}-option-${position}`}
                  role="option"
                  aria-selected={isActive}
                  aria-disabled={option.disabled || undefined}
                  data-index={position}
                  data-active={isActive ? "" : undefined}
                  data-disabled={option.disabled ? "" : undefined}
                  onMouseDown={(event) => event.preventDefault()}
                  onPointerMove={() => {
                    if (option.disabled !== true && active !== position) setActive(position);
                  }}
                  onClick={() => pick(option)}
                >
                  {renderOption?.(option, { active: isActive }) ?? (
                    <>
                      {isRenderable(option.icon) ? (
                        <span className="uir-mention-field__option-icon" aria-hidden="true">
                          {option.icon}
                        </span>
                      ) : null}
                      <span className="uir-mention-field__option-copy">
                        <span className="uir-mention-field__option-label">{option.label}</span>
                        {option.description === undefined ? null : (
                          <span className="uir-mention-field__option-description">
                            {option.description}
                          </span>
                        )}
                      </span>
                    </>
                  )}
                </div>
              );
            })}
          </div>
          {listed.length > 0 ? null : (
            <div className="uir-mention-field__empty">
              {loading ? t("common.loading") : (noOptionsText ?? t("combobox.noOptions"))}
            </div>
          )}
        </Popover>
      </div>
    );
  }
);
