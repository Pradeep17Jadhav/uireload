/**
 * A field that opens a panel to choose from: the frame of `TreeSelect` and `CascadeSelect`.
 *
 * It draws the label, the box with what is chosen, the search and the text below, sends the value with a
 * form, and moves the focus into the panel and back. What is in the panel belongs to the component.
 */

import {
  Fragment,
  useEffect,
  useRef,
  useState,
  type ButtonHTMLAttributes,
  type KeyboardEvent,
  type ReactElement,
  type ReactNode,
  type Ref,
  type RefObject,
} from "react";
import { activeElementOf, isFocusLost } from "./dom";
import type { FieldStatus, Size, Tone } from "../foundations";
import type { PartClassNames, PartSlotProps } from "../types";
import { cx } from "./classnames";
import { composeHandlers } from "./compose-handlers";
import { composeRefs } from "./compose-refs";
import { withStatus } from "./field-status";
import { useFieldContext, useSafeId } from "./field";
import { fieldLabel } from "./field-label";
import { getTabbableElements } from "./focus";
import { glyph } from "./glyphs";
import { isRenderable } from "./renderable";
import { partProps } from "./slots";
import type { Translate } from "./translate";
import { foldText } from "./fold-text";
import { useFormReset } from "./use-form-reset";
import { useNodeRef } from "./use-node-ref";

export type PickFieldPart =
  | "root"
  | "label"
  | "control"
  | "trigger"
  | "value"
  | "chip"
  | "more"
  | "helper"
  | "popup"
  | "search"
  | "panel"
  | "footer";

/** What a component hands to its `Popover`. */
export interface PickSurfaceProps {
  ref: Ref<HTMLDivElement>;
  open: boolean;
  /** Called with the new state when it opens or closes. */
  onOpenChange: (open: boolean) => void;
  anchor: RefObject<HTMLDivElement | null>;
  className: string;
  label: string;
  onKeyDown: (event: KeyboardEvent<HTMLDivElement>) => void;
  children: ReactNode;
}

export interface PickChip {
  key: string;
  label: ReactNode;
  /** `undefined` for one that cannot be taken off. */
  onRemove: (() => void) | undefined;
}

/** What both components take, with the same meaning. */
export interface PickFieldOwnProps<Part extends string> {
  /** Shown above the field, and names it. */
  label?: ReactNode | undefined;
  /**
   * Puts the label inside the box, where a placeholder would be, and moves it up onto the edge once there
   * is a value or the field is in use. As `Textbox` does with `variant="outline"`.
   *
   * @default false
   */
  floatingLabel?: boolean | undefined;
  /** Shown below the field. */
  helperText?: ReactNode | undefined;
  /** Shown while nothing is chosen. */
  placeholder?: string | undefined;
  /** Marks the value as wrong. Say why in the helper text. */
  invalid?: boolean | undefined;
  /** Colours the field, and says so in front of the helper text. */
  status?: FieldStatus | undefined;
  /** The form is not sent without a value. */
  required?: boolean | undefined;
  /** Cannot be used, and is not sent with a form. */
  disabled?: boolean | undefined;
  /** Shows the value, and does not let it be changed. @default false */
  readOnly?: boolean | undefined;
  /** Shows a button that takes the choice away. @default true */
  clearable?: boolean | undefined;
  /** Shows that the options are on their way. @default false */
  loading?: boolean | undefined;
  /** An icon in front of the value. */
  startAdornment?: ReactNode | undefined;
  /** Shown under the options, such as a button that adds one. */
  footer?: ReactNode | undefined;
  /** Text when a search finds nothing, or there are no options. */
  noOptionsText?: ReactNode | undefined;
  /** Text in the empty search field. */
  searchPlaceholder?: string | undefined;
  /** Whether the options are shown, controlled. */
  open?: boolean | undefined;
  /** Whether it is open at first, when it is not controlled. @default false */
  defaultOpen?: boolean | undefined;
  /** Called with the new state when it opens or closes. */
  onOpenChange?: ((open: boolean) => void) | undefined;
  /** `soft` has a ground in place of a border. `filled` is its older name. @default "outline" */
  variant?: "outline" | "soft" | "filled" | undefined;
  /** Colour, by meaning. @default "primary" */
  tone?: Tone | undefined;
  /** Size of the component. @default "md" */
  size?: Size | undefined;
  /** Takes the width of what it is in. @default false */
  fullWidth?: boolean | undefined;
  /** Name of the field in a form. */
  name?: string | undefined;
  /** Extra class names per inner part. */
  classNames?: PartClassNames<Part> | undefined;
  /** Native attributes per inner part. */
  slotProps?: PartSlotProps<Part> | undefined;
  /** Forwarded to the button that opens the options. */
  ref?: Ref<HTMLButtonElement> | undefined;
}

export type PickFieldBase = Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  "value" | "defaultValue" | "onChange" | "children" | "type" | "name" | "disabled"
>;

export interface PickFieldProps
  extends Omit<PickFieldOwnProps<PickFieldPart>, "defaultOpen" | "ref">, PickFieldBase {
  /** The block class of the component: `uir-tree-select`. */
  base: string;
  t: Translate;
  open: boolean;
  /** Called with the new state when it opens or closes. */
  onOpenChange: (open: boolean) => void;
  /** What is chosen, in words. Empty when nothing is. */
  text: string;
  /** What is chosen, as it is drawn. `text` by default. */
  shown?: ReactNode | undefined;
  /** What is chosen, as chips. */
  chips?: readonly PickChip[] | undefined;
  /** Shows this many chips, and how many more there are. */
  maxVisibleChips?: number | undefined;
  onClear: () => void;
  /** Takes the last chip off, for the backspace key. */
  onRemoveLast?: (() => void) | undefined;
  onReset: () => void;
  /** What a form sends. */
  values: readonly string[];
  search?: { text: string; onChange: (text: string) => void } | undefined;
  /** What the focus goes to in the options. */
  findOption: (panel: HTMLElement) => HTMLElement | null;
  /** Enter in the search field. */
  onSearchEnter?: (() => void) | undefined;
  /** The options. `null` when there are none. */
  panel: ReactNode;
  surface: (props: PickSurfaceProps) => ReactElement;
  triggerRef: Ref<HTMLButtonElement>;
}

export function PickField({
  base,
  t,
  label,
  floatingLabel = false,
  helperText,
  placeholder,
  invalid: invalidProp,
  status: statusProp,
  required: requiredProp,
  disabled: disabledProp,
  readOnly = false,
  clearable = true,
  loading = false,
  startAdornment,
  footer,
  noOptionsText,
  searchPlaceholder,
  open: openProp,
  onOpenChange,
  variant = "outline",
  tone = "primary",
  size = "md",
  fullWidth = false,
  name,
  classNames,
  slotProps,
  className,
  style,
  id: idProp,
  text,
  shown,
  chips,
  maxVisibleChips = Number.POSITIVE_INFINITY,
  onClear,
  onRemoveLast,
  onReset,
  values,
  search,
  findOption,
  onSearchEnter,
  panel,
  surface,
  triggerRef,
  onClick,
  onKeyDown,
  ...rest
}: PickFieldProps): ReactElement {
  const field = useFieldContext();
  const generated = useSafeId(base);
  const id = idProp ?? field?.id ?? generated;
  const invalid = invalidProp ?? field?.invalid ?? false;
  const required = requiredProp ?? field?.required ?? false;
  const disabled = disabledProp ?? field?.disabled ?? false;
  const locked = disabled || readOnly;
  const open = openProp && !locked;
  const status = invalid ? undefined : (statusProp ?? field?.status);
  const helper = withStatus(invalid ? undefined : statusProp, helperText, t);

  const hasLabel = isRenderable(label);
  const labelId = hasLabel ? `${id}-label` : field?.labelId;
  const valueId = `${id}-value`;
  const helperId = isRenderable(helper) ? `${id}-helper` : field?.helperId;
  /* A button has no `aria-required`. The label says it, and without one the description does. */
  const requiredId = required && !hasLabel && field === null ? `${id}-required` : undefined;
  const describedBy =
    cx(
      rest["aria-label"] !== undefined && valueId,
      requiredId,
      rest["aria-describedby"] ?? helperId
    ) || undefined;

  const control = useRef<HTMLDivElement | null>(null);
  const trigger = useRef<HTMLButtonElement | null>(null);
  const searchField = useRef<HTMLInputElement | null>(null);
  const list = useRef<HTMLDivElement | null>(null);
  const [popup, attachPopup] = useNodeRef<HTMLDivElement>();
  const [stopped, setStopped] = useState(false);
  useFormReset(trigger, onReset);

  const toOption = (): void => {
    if (list.current !== null) findOption(list.current)?.focus();
  };
  const enter = useRef(() => undefined as void);
  enter.current = () => {
    if (searchField.current !== null) searchField.current.focus({ preventScroll: true });
    else toOption();
  };
  useEffect(() => {
    if (open && popup.current !== null) enter.current();
  }, [open, popup]);

  /* Focus that is in what closes goes back to the field. Anywhere else it was put there. */
  const wasOpen = useRef(open);
  useEffect(() => {
    if (wasOpen.current && !open && isFocusLost(trigger.current)) {
      trigger.current?.focus({ preventScroll: true });
    }
    wasOpen.current = open;
  }, [open]);

  const isEmpty = text === "";
  const plainName = typeof label === "string" ? label : (rest["aria-label"] ?? placeholder);
  const visible = chips?.slice(0, Math.max(0, maxVisibleChips)) ?? [];
  const more = (chips?.length ?? 0) - visible.length;

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>): void => {
    onKeyDown?.(event);
    if (event.defaultPrevented || locked) return;
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      onOpenChange(true);
    } else if ((event.key === "Backspace" || event.key === "Delete") && !isEmpty) {
      event.preventDefault();
      if (onRemoveLast !== undefined) onRemoveLast();
      else if (clearable) onClear();
    } else if (
      search !== undefined &&
      event.key.length === 1 &&
      event.key !== " " &&
      !event.ctrlKey &&
      !event.metaKey &&
      !event.altKey
    ) {
      event.preventDefault();
      search.onChange(event.key);
      onOpenChange(true);
    }
  };

  /* The panel is at the end of the page, but `Tab` goes on from the field, as if it was beside it. */
  const handleTab = (event: KeyboardEvent<HTMLDivElement>): void => {
    if (event.key !== "Tab" || event.defaultPrevented) return;
    const stops = getTabbableElements(event.currentTarget);
    const at = stops.indexOf(activeElementOf(event.currentTarget) as HTMLElement);
    if (event.shiftKey ? at > 0 : at !== -1 && at < stops.length - 1) return;
    if (event.shiftKey) event.preventDefault();
    trigger.current?.focus({ preventScroll: true });
    onOpenChange(false);
  };

  const labelled = fieldLabel({
    base,
    label,
    floating: floatingLabel,
    raised: open || !isEmpty || isRenderable(startAdornment),
    inert: disabled || readOnly,
    plain: variant !== "outline",
    required,
    id: labelId,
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
      data-open={open ? "" : undefined}
      data-invalid={invalid ? "" : undefined}
      data-status={status}
      data-disabled={disabled ? "" : undefined}
      data-full-width={fullWidth ? "" : undefined}
      {...labelled.root}
      data-multiple={chips === undefined ? undefined : ""}
    >
      {labelled.above}
      <div
        {...partProps("control", `${base}__control`, classNames, slotProps)}
        ref={control}
        {...labelled.control}
      >
        {labelled.inside}
        {labelled.outline}
        {/* A button cannot be `required`. This one can: the browser stops the form and shows its message here. */}
        {required && !disabled && isEmpty ? (
          <input
            className={`${base}__validity`}
            form={rest.form}
            type="text"
            required
            value=""
            tabIndex={-1}
            aria-hidden={stopped ? undefined : true}
            aria-label={plainName}
            onChange={() => undefined}
            onInvalid={() => setStopped(true)}
            onBlur={() => setStopped(false)}
            onKeyDown={(event) => {
              if (["Tab", "Shift", "Control", "Alt", "Meta"].includes(event.key)) return;
              event.preventDefault();
              trigger.current?.focus();
            }}
          />
        ) : null}
        {/* It lies under all of the box, so a press anywhere opens it. */}
        <button
          {...rest}
          {...partProps("trigger", `${base}__trigger`, classNames, slotProps)}
          ref={composeRefs(trigger, triggerRef)}
          id={id}
          type="button"
          disabled={disabled}
          aria-haspopup="dialog"
          aria-expanded={open}
          aria-labelledby={
            rest["aria-labelledby"] ??
            (rest["aria-label"] === undefined ? cx(labelId, valueId) : undefined)
          }
          aria-describedby={describedBy}
          aria-invalid={invalid || undefined}
          aria-disabled={readOnly || undefined}
          onClick={(event) => {
            onClick?.(event);
            if (!event.defaultPrevented && !locked) onOpenChange(!open);
          }}
          onKeyDown={handleKeyDown}
        >
          <span id={valueId} className="uir-visually-hidden">
            {isEmpty ? placeholder : text}
          </span>
        </button>
        {requiredId === undefined ? null : (
          <span id={requiredId} hidden>
            {t("common.required")}
          </span>
        )}
        {isRenderable(startAdornment) ? (
          <span className={`${base}__adornment`} aria-hidden="true">
            {startAdornment}
          </span>
        ) : null}
        {/* Drawn only. In words it is the name of the button, and the keyboard takes chips off with Backspace. */}
        <span
          {...partProps("value", `${base}__value`, classNames, slotProps)}
          aria-hidden="true"
          data-empty={isEmpty ? "" : undefined}
        >
          {isEmpty
            ? placeholder
            : chips === undefined
              ? (shown ?? text)
              : visible.map((chip) => (
                  <span
                    {...partProps("chip", `${base}__chip`, classNames, slotProps)}
                    key={chip.key}
                  >
                    <span className={`${base}__chip-label`}>{chip.label}</span>
                    {locked || chip.onRemove === undefined ? null : (
                      <button
                        type="button"
                        className={`${base}__chip-remove`}
                        tabIndex={-1}
                        onClick={() => {
                          chip.onRemove?.();
                          trigger.current?.focus({ preventScroll: true });
                        }}
                      >
                        {glyph("close")}
                      </button>
                    )}
                  </span>
                ))}
          {more > 0 ? (
            <span {...partProps("more", `${base}__more`, classNames, slotProps)}>
              {t("multiCombobox.more", { count: more })}
            </span>
          ) : null}
        </span>
        {clearable && !isEmpty && !locked ? (
          <button
            type="button"
            className={`${base}__clear`}
            aria-label={t("combobox.clear")}
            onClick={() => {
              onClear();
              trigger.current?.focus({ preventScroll: true });
            }}
          >
            {glyph("close")}
          </button>
        ) : null}
        <span className={`${base}__chevron`} aria-hidden="true">
          {glyph("chevron-down")}
        </span>
      </div>
      {isRenderable(helper) ? (
        <div {...partProps("helper", `${base}__helper`, classNames, slotProps)} id={helperId}>
          {helper}
        </div>
      ) : null}
      {name === undefined || disabled
        ? null
        : values.map((value, at) => (
            <input
              key={`${at}-${value}`}
              type="hidden"
              name={name}
              form={rest.form}
              value={value}
            />
          ))}
      {surface({
        ...partProps("popup", `${base}__popup`, classNames, slotProps),
        ref: attachPopup,
        open,
        onOpenChange: (next) => {
          if (!next) onOpenChange(false);
        },
        anchor: control,
        label: plainName ?? t("select.placeholder"),
        onKeyDown: composeHandlers(handleTab, slotProps?.popup?.onKeyDown),
        children: (
          <Fragment>
            {search === undefined ? null : (
              <div className={`${base}__search-row`}>
                {glyph("search")}
                <input
                  {...partProps("search", `${base}__search`, classNames, slotProps)}
                  ref={searchField}
                  type="text"
                  autoComplete="off"
                  aria-label={searchPlaceholder ?? t("filterBar.search")}
                  placeholder={searchPlaceholder ?? t("filterBar.search")}
                  value={search.text}
                  onChange={(event) => search.onChange(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.nativeEvent.isComposing) return;
                    if (event.key === "ArrowDown") {
                      event.preventDefault();
                      toOption();
                    } else if (event.key === "Enter") {
                      event.preventDefault();
                      onSearchEnter?.();
                    } else if (event.key === "Escape" && search.text !== "") {
                      /* First the text goes, then the options. */
                      event.preventDefault();
                      search.onChange("");
                    }
                  }}
                />
              </div>
            )}
            <div
              {...partProps("panel", `${base}__panel`, classNames, slotProps)}
              ref={list}
              aria-busy={loading || undefined}
            >
              {loading || panel === null ? (
                <div className={`${base}__note`} role="status">
                  {loading ? t("common.loading") : (noOptionsText ?? t("combobox.noOptions"))}
                </div>
              ) : (
                panel
              )}
            </div>
            {isRenderable(footer) ? (
              <div {...partProps("footer", `${base}__footer`, classNames, slotProps)}>{footer}</div>
            ) : null}
          </Fragment>
        ),
      })}
    </div>
  );
}

/** A text with what was searched for marked in it. */
export function markText(text: string, query: string): ReactNode {
  const needle = foldText(query.trim());
  /* Folding can change how long a text is, and then the places do not match. */
  const at =
    needle === "" || foldText(text).length !== text.length ? -1 : foldText(text).indexOf(needle);
  if (at === -1) return text;
  return (
    <>
      {text.slice(0, at)}
      <mark className="uir-mark">{text.slice(at, at + needle.length)}</mark>
      {text.slice(at + needle.length)}
    </>
  );
}
