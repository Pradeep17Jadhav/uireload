/**
 * OneTimeCodeField: a box for each letter of a code.
 *
 * There is one real input, stretched over the boxes. A phone can then fill in the code from a message, a
 * password manager and a paste put in the whole of it, and a screen reader hears one field and not six.
 */

import {
  forwardRef,
  useRef,
  useState,
  type ClipboardEvent,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
} from "react";
import { activeElementOf } from "../../internal/dom";
import {
  composeHandlers,
  composeRefs,
  cx,
  isRenderable,
  partProps,
  useControllableState,
  useDefaultProps,
  useFieldContext,
  useFormReset,
  useSafeId,
  useTranslator,
  withStatus,
} from "../../internal";
import type { OneTimeCodeFieldProps } from "./one-time-code-field.types";

/** The digits of any script as 0 to 9, because a phone in Arabic or Hindi may type its own. */
function plainDigit(letter: string): string {
  if (!/^\p{Nd}$/u.test(letter)) return letter;
  const code = letter.codePointAt(0) ?? 0;
  let zero = code;
  while (/^\p{Nd}$/u.test(String.fromCodePoint(zero - 1)) && code - zero < 9) zero -= 1;
  return String(code - zero);
}

/**
 * A field for a short code, with a box for each letter.
 *
 * **Use when** people type a code that was sent to them, or a short PIN.
 *
 * **Use instead:** `PasswordField` for a password, `Textbox` for a code whose length differs.
 *
 * **Note:** a code can be pasted with its spaces and dashes. Phones offer the code from a message by
 * themselves.
 *
 * @example
 * ```tsx
 * import { OneTimeCodeField } from "uireload/components/one-time-code-field";
 *
 * <OneTimeCodeField
 *   label="Code"
 *   helperText="We sent it to the phone ending in 42."
 *   groups={[3, 3]}
 *   onComplete={(code) => console.log(code)}
 * />;
 * ```
 */
export const OneTimeCodeField = forwardRef<HTMLInputElement, OneTimeCodeFieldProps>(
  function OneTimeCodeField(inProps, ref) {
    const field = useFieldContext();
    const {
      length = 6,
      value: valueProp,
      defaultValue = "",
      onValueChange,
      onComplete,
      submitOnComplete = false,
      allowed = "digits",
      uppercase = false,
      mask = false,
      groups,
      separator,
      placeholder,
      label,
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
      onPointerDown,
      onSelect,
      onFocus,
      onBlur,
      onPaste,
      ...rest
    } = useDefaultProps("OneTimeCodeField", inProps);
    const t = useTranslator(messages);
    const generated = useSafeId("uir-code");
    const id = idProp ?? field?.id ?? generated;

    const accepts = (letter: string): boolean =>
      typeof allowed === "function"
        ? allowed(letter)
        : allowed === "digits"
          ? /^[0-9]$/.test(letter)
          : /^[\p{L}0-9]$/u.test(letter);
    const clean = (text: string): string => {
      const letters = [...text].map(plainDigit).map((one) => (uppercase ? one.toUpperCase() : one));
      return letters.filter(accepts).slice(0, length).join("");
    };

    const [stored, setStored, resetStored] = useControllableState<string>({
      value: valueProp,
      defaultValue,
      onChange: onValueChange,
    });
    const value = stored.slice(0, length);
    const inputRef = useRef<HTMLInputElement | null>(null);
    useFormReset(inputRef, resetStored);
    const [focused, setFocused] = useState(false);
    const [selection, setSelection] = useState<[from: number, to: number]>([0, 0]);

    const change = (next: string): void => {
      if (next === value) return;
      setStored(next);
      if (next.length !== length) return;
      onComplete?.(next);
      if (submitOnComplete) {
        const form = inputRef.current?.form;
        /* After React has put the last letter in the input, or the form would send the code without it. */
        setTimeout(() => form?.requestSubmit(), 0);
      }
    };

    /** On a filled box the letter in it is selected, so typing replaces it. */
    const goTo = (at: number): void => {
      const node = inputRef.current;
      if (node === null) return;
      /* The length in the input, which is ahead of `value` in a callback from before the last change. */
      const start = Math.max(0, Math.min(at, node.value.length));
      const end = Math.min(start + 1, node.value.length);
      node.setSelectionRange(start, end);
      /* Said here too: browsers send no event when a shorter text moved the caret by itself. */
      setSelection([start, end]);
    };
    const readSelection = (): void => {
      const node = inputRef.current;
      if (node === null) return;
      const from = node.selectionStart ?? value.length;
      const to = node.selectionEnd ?? from;
      /* A caret in front of a letter becomes that letter. */
      if (from === to && from < node.value.length && !readOnly) {
        node.setSelectionRange(from, from + 1);
        setSelection([from, from + 1]);
        return;
      }
      setSelection([from, to]);
    };

    const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>): void => {
      if (event.nativeEvent.isComposing || event.metaKey || event.ctrlKey || event.altKey) return;
      if (event.shiftKey) return;
      const at = event.currentTarget.selectionStart ?? 0;
      /* A code is read from left to right in every language, so the arrows do not turn around. */
      if (event.key === "ArrowLeft") goTo(at - 1);
      else if (event.key === "ArrowRight") goTo(at + 1);
      else if (event.key === "Home") goTo(0);
      else if (event.key === "End") goTo(value.length);
      else if (event.key === "Backspace" && !readOnly) {
        const to = event.currentTarget.selectionEnd ?? at;
        const from = to - at > 0 ? at : at - 1;
        if (from < 0) return;
        const next = value.slice(0, from) + value.slice(Math.max(to, from + 1));
        event.preventDefault();
        change(next);
        /* The box that was emptied stays the active one. When letters after it closed up, it is the one before. */
        requestAnimationFrame(() => goTo(to > at && from < next.length ? from - 1 : from));
        return;
      } else return;
      event.preventDefault();
    };

    const handlePaste = (event: ClipboardEvent<HTMLInputElement>): void => {
      if (readOnly || disabled) return;
      const text = clean(event.clipboardData.getData("text"));
      event.preventDefault();
      if (text === "") return;
      const from = text.length === length ? 0 : (event.currentTarget.selectionStart ?? 0);
      const to = event.currentTarget.selectionEnd ?? from;
      const next = clean(
        value.slice(0, from) + text + value.slice(Math.max(to, from + text.length))
      );
      change(next);
      requestAnimationFrame(() => goTo(from + text.length));
    };

    const handlePointerDown = (event: PointerEvent<HTMLInputElement>): void => {
      if (disabled || event.button !== 0) return;
      const boxes = event.currentTarget.parentElement?.querySelectorAll<HTMLElement>("[data-box]");
      let nearest = 0;
      let least = Number.POSITIVE_INFINITY;
      boxes?.forEach((box, index) => {
        const { left, width } = box.getBoundingClientRect();
        const away = Math.abs(event.clientX - (left + width / 2));
        if (away < least) {
          least = away;
          nearest = index;
        }
      });
      event.preventDefault();
      event.currentTarget.focus({ preventScroll: true });
      goTo(nearest);
    };

    const status = invalid ? undefined : (statusProp ?? field?.status);
    const helper = withStatus(invalid ? undefined : statusProp, helperText, t);
    const hasHelper = isRenderable(helper);
    const helperId = hasHelper ? `${id}-helper` : field?.helperId;

    const ends = new Set<number>();
    let sum = 0;
    for (const count of groups ?? []) {
      sum += count;
      if (sum < length) ends.add(sum);
    }
    const letters = [...value];
    const active = Math.min(selection[0], length - 1);
    const boxes: ReactNode[] = [];
    for (let index = 0; index < length; index += 1) {
      const letter = letters[index];
      const isActive =
        focused &&
        !disabled &&
        (selection[1] - selection[0] > 1
          ? index >= selection[0] && index < selection[1]
          : index === active);
      boxes.push(
        <span
          {...partProps("box", "uir-one-time-code-field__box", classNames, slotProps)}
          key={index}
          data-box=""
          data-filled={letter === undefined ? undefined : ""}
          data-active={isActive ? "" : undefined}
        >
          {letter === undefined ? (
            isActive && !readOnly ? (
              <span className="uir-one-time-code-field__caret" />
            ) : (
              <span className="uir-one-time-code-field__placeholder">{placeholder}</span>
            )
          ) : (
            /* A new letter is a new element, so that it plays its way in. */
            <span className="uir-one-time-code-field__letter" key={letter}>
              {mask === false ? letter : mask === true ? "•" : mask}
            </span>
          )}
        </span>
      );
      if (ends.has(index + 1)) {
        boxes.push(
          <span
            {...partProps("separator", "uir-one-time-code-field__separator", classNames, slotProps)}
            key={`separator-${index}`}
          >
            {separator ?? <span className="uir-one-time-code-field__dash" />}
          </span>
        );
      }
    }

    return (
      <div
        {...partProps("root", "uir-one-time-code-field", classNames, slotProps, className)}
        style={{ ...slotProps?.root?.style, ...style }}
        data-size={size}
        data-tone={tone}
        data-variant={variant === "soft" ? "filled" : variant}
        data-invalid={invalid ? "" : undefined}
        data-status={status}
        data-disabled={disabled ? "" : undefined}
        data-full-width={fullWidth ? "" : undefined}
        data-complete={value.length === length ? "" : undefined}
      >
        {isRenderable(label) ? (
          <label
            {...partProps("label", "uir-one-time-code-field__label", classNames, slotProps)}
            htmlFor={id}
          >
            {label}
            {required ? (
              <>
                <span aria-hidden="true" className="uir-one-time-code-field__required">
                  {" *"}
                </span>
                <span className="uir-visually-hidden">{` ${t("common.required")}`}</span>
              </>
            ) : null}
          </label>
        ) : null}
        <div {...partProps("control", "uir-one-time-code-field__control", classNames, slotProps)}>
          <span className="uir-one-time-code-field__boxes" aria-hidden="true">
            {boxes}
          </span>
          <input
            autoComplete="one-time-code"
            autoCapitalize={uppercase ? "characters" : "none"}
            autoCorrect="off"
            spellCheck={false}
            inputMode={allowed === "digits" ? "numeric" : "text"}
            minLength={length}
            pattern={`.{${length}}`}
            {...slotProps?.input}
            {...rest}
            ref={composeRefs(inputRef, ref)}
            id={id}
            className={cx(
              "uir-one-time-code-field__input",
              classNames?.input,
              slotProps?.input?.className
            )}
            type={mask === false ? "text" : "password"}
            value={value}
            required={required}
            disabled={disabled}
            readOnly={readOnly}
            aria-invalid={invalid ? true : rest["aria-invalid"]}
            aria-describedby={rest["aria-describedby"] ?? helperId}
            onChange={(event) => {
              const next = clean(event.target.value);
              const at = Math.min(event.target.selectionStart ?? next.length, next.length);
              change(next);
              requestAnimationFrame(() => {
                const input = inputRef.current;
                if (input !== null && activeElementOf(input) === input) goTo(at);
              });
            }}
            onKeyDown={composeHandlers(handleKeyDown, onKeyDown)}
            onPaste={composeHandlers(handlePaste, onPaste)}
            onPointerDown={composeHandlers(handlePointerDown, onPointerDown)}
            onSelect={composeHandlers(readSelection, onSelect)}
            onFocus={composeHandlers(() => {
              setFocused(true);
              goTo(value.length);
              setSelection([value.length, value.length]);
            }, onFocus)}
            onBlur={composeHandlers(() => setFocused(false), onBlur)}
          />
        </div>
        {hasHelper ? (
          <div
            {...partProps("helper", "uir-one-time-code-field__helper", classNames, slotProps)}
            id={helperId}
          >
            {helper}
          </div>
        ) : null}
      </div>
    );
  }
);
