/**
 * Radio group.
 *
 * "Choose exactly one" from a small set. A `<fieldset>` of real `<input type="radio">`, with the
 * APG radio-group keyboard contract on top: one tab stop, and arrow keys that move focus *and*
 * selection.
 *
 * A real input per option rather than one input and a proxy, so `name`/`value` grouping, form
 * submission and `:checked` are the platform's — and so a form with no JavaScript still submits
 * the right value.
 */

import { forwardRef, useCallback, useEffect, useMemo, useRef } from "react";
import { isInput } from "../../internal/dom";
import {
  composeHandlers,
  cx,
  hasModifier,
  idPart,
  useControllableState,
  useDefaultProps,
  useFieldContext,
  useSafeId,
  useFormReset,
  useTranslator,
  isRenderable,
  withStatus,
} from "../../internal";
import type { PartClassNames } from "../../types";
import type { RadioGroupPart, RadioGroupProps, RadioOption } from "./radio-group.types";

/** The values of every option that can be reached. */
function selectable(options: readonly RadioOption[]): string[] {
  return options.filter((option) => option.disabled !== true).map((option) => option.value);
}

/*
 * A single-choice group.
 *
 * ```html
 * <fieldset class="uir-radio-group" role="radiogroup" data-orientation data-size data-tone>
 *   <legend class="uir-radio-group__label" id>…</legend>
 *   <div class="uir-radio-group__options">
 *     <span class="uir-radio-group__option" data-checked data-disabled>
 *       <input class="uir-radio-group__input" type="radio" role="radio" />
 *       <span class="uir-radio-group__dot" aria-hidden="true"></span>
 *       <label class="uir-radio-group__option-label" for>…</label>
 *     </span>
 *   </div>
 *   <div class="uir-radio-group__helper" id>…</div>
 * </fieldset>
 * ```
 */

/**
 * Choose exactly one from a small set, with every option visible.
 *
 * **Use when** two to about six options that are worth comparing side by side.
 *
 * **Use instead:** `Select` for longer lists, `Checkbox` when several may be chosen,
 * `ToggleButtonGroup` to switch a view.
 *
 * **Note:** Options are data in `options`, not children.
 *
 * @example
 * ```tsx
 * import { RadioGroup } from "uireload/components/radio-group";
 *
 * <RadioGroup
 *   label="Delivery"
 *   defaultValue="standard"
 *   options={[
 *     { value: "standard", label: "Standard, 3 to 5 days" },
 *     { value: "express", label: "Express, next day" },
 *   ]}
 *   onValueChange={(value) => console.log(value)}
 * />;
 * ```
 */
export const RadioGroup = forwardRef<HTMLFieldSetElement, RadioGroupProps>(
  function RadioGroup(inProps, ref) {
    const props = useDefaultProps("RadioGroup", inProps);
    const field = useFieldContext();
    const {
      id: idProp,
      label,
      options,
      value: valueProp,
      defaultValue,
      onValueChange,
      labelId,
      disabled = field?.disabled ?? false,
      required = field?.required ?? false,
      orientation = "vertical",
      size = "md",
      tone = "primary",
      name,
      helperText,
      invalid = field?.invalid ?? false,
      status: statusProp,
      variant = "plain",
      columns,
      clearable = false,
      classNames,
      messages,
      className,
      style,
      onClick,
      onChange,
      ...rest
    } = props;
    const t = useTranslator(messages);

    // Always one: an option's label, the legend and the native grouping all hang on it.
    const generatedId = useSafeId("uir-radio-group");
    const id = idProp ?? generatedId;

    /*
     * `onClick` and `onChange` are handled on the fieldset, not on each input, and the input they
     * came from is read off `event.target`.
     *
     * Two reasons, and the second is the important one:
     *
     * 1. A consumer writes one handler for the group, not one per option, so declaring them per
     *    option would give the option's handler types a parameter type a consumer has no reason to
     *    know about.
     * 2. Events bubble, so a handler on the fieldset sees every option's events anyway — but
     *    bubbling delivers them **after** the input's own handlers. The library-wide rule is
     *    consumer-first with `preventDefault()` as the opt-out, and that rule cannot be honoured by a
     *    handler that runs second. Handling it here is what makes `preventDefault()` actually veto
     *    the selection.
     */

    const [selected, setSelected, resetSelected] = useControllableState<string | null>({
      value: valueProp,
      defaultValue: defaultValue ?? null,
      onChange: onValueChange,
    });

    const containerRef = useRef<HTMLDivElement>(null);
    /*
     * The browser puts each radio back to how it was first rendered, which a controlled group may have left
     * long ago. Once it is done, a controlled group shows its value again.
     */
    useFormReset(containerRef, () => {
      resetSelected();
      queueMicrotask(() => {
        if (valueProp === undefined) return;
        containerRef.current
          ?.querySelectorAll<HTMLInputElement>("input[data-uir-value]")
          .forEach((input) => {
            input.checked = input.dataset["uirValue"] === valueProp;
          });
      });
    });
    const reachable = useMemo(() => selectable(options), [options]);

    /*
     * Where the group's single tab stop sits.
     *
     * Derived, not stored: the selected option, or the first selectable one when nothing is
     * selected. Deriving is what makes "Tab enters the group once, at the current answer" true by
     * construction rather than by a synchronisation effect that can drift. A selected option that is
     * disabled cannot take focus, so it does not hold the tab stop: Tab would pass the group by.
     */
    const selectedIndex = options.findIndex(
      (option) => option.value === selected && option.disabled !== true
    );
    const tabStop =
      selectedIndex !== -1 ? selectedIndex : options.findIndex((o) => o.disabled !== true);

    const select = useCallback(
      (value: string | null) => {
        /*
         * A radio cannot be unchecked by pressing it. That is APG radio-group behaviour and the
         * reason single selection uses radios rather than pressed buttons — so `clearable` is opt-in
         * rather than the default, because making it the default would let a keyboard user empty a
         * required field by pressing the answer they already chose.
         */
        if (value === selected && !clearable) return;
        setSelected(value);
      },
      [clearable, selected, setSelected]
    );

    const focusOption = useCallback((value: string): void => {
      const node = containerRef.current?.querySelector<HTMLInputElement>(
        `input[data-uir-value="${CSS.escape(value)}"]`
      );
      node?.focus({ preventScroll: true });
    }, []);

    /**
     * Move the selection one step, wrapping.
     *
     * Wrapping is correct here and only here: a radio group is a closed cycle, so stepping past the
     * last option has to arrive somewhere. `Home` and `End` are the non-wrapping escape hatch, and
     * both are implemented below.
     */
    const step = useCallback(
      (delta: number): void => {
        if (reachable.length === 0) return;

        /*
         * Arrows move *from where focus already is*, not from the selection.
         *
         * Those are the same thing once something is selected — and they are not the same thing
         * before it: with nothing selected, focus sits on the tab stop (the first selectable option)
         * while the selection is nowhere. Stepping from the selection would then compute
         * `(-1 + 1) % 3 === 0` and re-select the option the user is already standing on, so the
         * first ArrowDown would appear to do nothing. Anchoring to the tab stop makes the first
         * press move exactly one option, which is what the key was pressed for.
         */
        const anchor = selectedIndex !== -1 ? selected : options[tabStop]?.value;
        const at = reachable.indexOf(anchor as string);
        const next = reachable[(Math.max(at, 0) + delta + reachable.length) % reachable.length];
        if (next === undefined) return;

        setSelected(next);
        focusOption(next);
      },
      [focusOption, options, reachable, selected, selectedIndex, setSelected, tabStop]
    );

    const goTo = useCallback(
      (value: string | undefined) => {
        if (value === undefined) return;
        setSelected(value);
        focusOption(value);
      },
      [focusOption, setSelected]
    );

    const onKeyDown = (event: React.KeyboardEvent<HTMLDivElement>): void => {
      if (disabled || reachable.length === 0 || hasModifier(event)) return;
      // A field inside an option has uses of its own for these keys.
      if (!isOwn(event.target)) return;

      /*
       * Both arrow axes are accepted regardless of `orientation`.
       *
       * A vertical group that ignored Left/Right would be right on a desktop and wrong for anyone
       * arrowing through a list; the cost of accepting both is that a horizontal group also answers
       * Up/Down, which moves between rows in a settings list and is what they meant anyway. So
       * `orientation` chooses the axis the API *advertises* and the layout, not a set of keys the
       * component refuses.
       */
      switch (event.key) {
        case "ArrowDown":
        case "ArrowRight":
          event.preventDefault();
          step(1);
          return;
        case "ArrowUp":
        case "ArrowLeft":
          event.preventDefault();
          step(-1);
          return;
        case "Home":
          event.preventDefault();
          goTo(reachable[0]);
          return;
        case "End":
          event.preventDefault();
          goTo(reachable[reachable.length - 1]);
          return;
        default:
      }
    };

    const hasLabel = isRenderable(label);
    const helper = withStatus(invalid ? undefined : statusProp, helperText, t);
    const hasHelper = isRenderable(helper);
    const legendId = hasLabel ? `${id}-label` : undefined;
    const helperId = hasHelper ? `${id}-helper` : field?.helperId;

    const labelledBy =
      legendId ??
      labelId ??
      rest["aria-labelledby"] ??
      (rest["aria-label"] === undefined ? field?.labelId : undefined);
    const named = labelledBy !== undefined || rest["aria-label"] !== undefined;

    useEffect(() => {
      if (process.env.NODE_ENV === "production" || named) return;

      console.warn(
        "RadioGroup: no accessible name. Pass `label` (rendered as a visible legend), `labelId`, " +
          '`aria-label` or `aria-labelledby`. A `role="radiogroup"` with no name is announced as ' +
          '"radio group" with no indication of what the choices are for.'
      );
    }, [named]);

    /*
     * `name` defaults from `id` so that two groups on one page are two groups, with no call site
     * having to remember a unique `name`. The platform needs a shared `name` for its own radio
     * grouping; ours is built on it rather than re-implemented.
     */
    const groupName = name ?? `uir-radio-${id}`;

    /** Whether an event came from one of the radios, and not from a field that an option holds. */
    const isOwn = (target: EventTarget): target is HTMLInputElement =>
      isInput(target) && target.dataset["uirValue"] !== undefined && target.name === groupName;

    /** The option an event came from, if it came from one at all. */
    const optionFrom = (event: React.SyntheticEvent<HTMLFieldSetElement>): string | null =>
      isOwn(event.target) ? event.target.value : null;

    const handleClick = composeHandlers<React.MouseEvent<HTMLFieldSetElement>>((event) => {
      /*
       * `click`, not `change`, carries the clear.
       *
       * A radio that is already checked fires **no** `change` event when clicked — the platform
       * treats "activate the thing that is on" as a no-op — so `onChange` alone could never empty a
       * group and `clearable` would be a prop that silently does nothing. `click` is the only event
       * that fires in both directions.
       *
       * Guarded on the selection, because an unselected option's click reaches here too and reporting
       * `null` for it would be wrong. Not on `checked`: the platform has already checked it by now.
       */
      const value = optionFrom(event);
      if (value === null) return;

      if (clearable && value === selected) select(null);
    }, onClick);

    const handleChange = composeHandlers<React.ChangeEvent<HTMLFieldSetElement>>((event) => {
      const value = optionFrom(event);
      if (value === null) return;
      select(value);
    }, onChange);

    return (
      <fieldset
        {...rest}
        ref={ref}
        id={id}
        onClick={handleClick}
        onChange={handleChange}
        className={cx("uir-radio-group", classNames?.root, className)}
        style={style}
        /*
         * A fieldset, not a div with `role="radiogroup"`.
         *
         * The fieldset supplies the form semantics and the legend a div cannot, and it already has
         * the implicit `group` role — so `role="radiogroup"` is stated explicitly for the
         * announcement and for the arrow-key expectation the role implies.
         */
        role="radiogroup"
        aria-labelledby={labelledBy}
        aria-describedby={rest["aria-describedby"] ?? helperId}
        aria-orientation={orientation}
        aria-required={required || undefined}
        aria-invalid={invalid || undefined}
        data-variant={variant === "plain" ? undefined : variant}
        data-invalid={invalid ? "" : undefined}
        /* Not from the `FormField` around it, which shows its own. */
        data-status={invalid ? undefined : statusProp}
        data-orientation={orientation}
        data-size={size}
        data-tone={tone}
        data-disabled={disabled ? "" : undefined}
        data-required={required ? "" : undefined}
      >
        {hasLabel ? (
          <legend className={cx("uir-radio-group__label", classNames?.["label"])} id={legendId}>
            {label}
            {required ? (
              <>
                {/* The symbol is decorative and the word is the signal, as on `Textbox`. */}
                <span aria-hidden="true"> *</span>
                <span className="uir-visually-hidden">{` ${t("common.required")}`}</span>
              </>
            ) : null}
          </legend>
        ) : null}

        <div
          className={cx("uir-radio-group__options", classNames?.["options"])}
          ref={containerRef}
          data-columns={columns === undefined ? undefined : ""}
          style={
            columns === undefined
              ? undefined
              : ({ "--uir-radio-columns": columns } as React.CSSProperties)
          }
          onKeyDown={onKeyDown}
        >
          {options.map((option, index) => (
            <Option
              classNames={classNames}
              key={option.value}
              option={option}
              id={`${id}-${idPart(option.value)}`}
              groupName={groupName}
              checked={option.value === selected}
              disabled={disabled || option.disabled === true}
              required={required}
              isTabStop={index === tabStop}
            />
          ))}
        </div>

        {hasHelper ? (
          <div className={cx("uir-radio-group__helper", classNames?.["helper"])} id={helperId}>
            {helper}
          </div>
        ) : null}
      </fieldset>
    );
  }
);

interface OptionProps {
  option: RadioOption;
  id: string;
  groupName: string;
  checked: boolean;
  disabled: boolean;
  required: boolean;
  isTabStop: boolean;
  classNames: PartClassNames<RadioGroupPart> | undefined;
}

const ignoreChange = (): void => undefined;

/**
 * One option.
 *
 * A real `<input type="radio">`. The native element already has the `radio` role, so stating it is
 * redundant for correctness — but the roving tabindex below has to put `tabIndex="0"` on one
 * *specific* input, and an explicit role makes that the contract rather than an implication.
 */
function Option({
  option,
  id,
  groupName,
  checked,
  disabled,
  required,
  isTabStop,
  classNames,
}: OptionProps) {
  // `aria-label` leaves the detail out of the name, so it is pointed at as the description.
  const detail = option.description ?? option.children;
  const hasDetail = isRenderable(detail);
  const detailId = `${id}-detail`;
  const name = option.textValue ?? (typeof option.label === "string" ? option.label : undefined);

  return (
    <span
      className={cx("uir-radio-group__option", classNames?.["option"])}
      data-checked={checked ? "" : undefined}
      data-disabled={disabled ? "" : undefined}
    >
      <input
        /*
         * `data-uir-value` rather than a generated per-option id: the group's arrow-key handler
         * has to find an input by value, and a value can contain characters that are awkward in an
         * id and in an attribute selector. This is the `data-uir-*` namespace doing its job.
         */
        data-uir-value={option.value}
        id={id}
        type="radio"
        role="radio"
        className={cx("uir-radio-group__input", classNames?.["input"])}
        name={groupName}
        value={option.value}
        checked={checked}
        // The group listens for `change` once, above. React warns about a `checked` input with no handler.
        onChange={ignoreChange}
        disabled={disabled}
        required={required}
        aria-checked={checked}
        aria-label={name}
        aria-describedby={hasDetail && name !== undefined ? detailId : undefined}
        /*
         * The roving tabindex: exactly one option is tabbable, so Tab enters the group once and
         * leaves on the next. Tab is not trapped — the arrows move within the group, which is what
         * the APG radio-group pattern specifies.
         */
        tabIndex={isTabStop && !disabled ? 0 : -1}
      />

      <span className={cx("uir-radio-group__dot", classNames?.["dot"])} aria-hidden="true" />

      {isRenderable(option.icon) ? (
        <span className={cx("uir-radio-group__icon", classNames?.["icon"])} aria-hidden="true">
          {option.icon}
        </span>
      ) : null}
      <label
        className={cx("uir-radio-group__option-label", classNames?.["option-label"])}
        htmlFor={id}
      >
        {option.label}
        {hasDetail ? (
          <span
            className={cx("uir-radio-group__option-detail", classNames?.["option-detail"])}
            id={detailId}
          >
            {detail}
          </span>
        ) : null}
      </label>
    </span>
  );
}
