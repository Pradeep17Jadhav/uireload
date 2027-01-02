/** EditableText: text that turns into a field where it stands. */

import {
  forwardRef,
  useEffect,
  useRef,
  useState,
  type FocusEvent,
  type KeyboardEvent,
  type ReactNode,
  type RefObject,
} from "react";
import { activeElementOf, isFocusLost, selectionOf } from "../../internal/dom";
import {
  composeRefs,
  cx,
  glyph,
  isRenderable,
  isThenable,
  partProps,
  useControllableState,
  useDefaultProps,
  useFieldContext,
  useFormReset,
  useSafeId,
  useTranslator,
} from "../../internal";
import { IconButton } from "../icon-button";
import type { EditableTextProps } from "./editable-text.types";

/**
 * Text that people can change where it stands, without a form.
 *
 * **Use when** one text on a page is changed now and then: a title, a name, a note.
 *
 * **Use instead:** `Textbox` in a form, or where the text is changed most times it is seen.
 *
 * **Note:** `onValueChange` is called when the text is saved. Return a promise from it, and the field waits
 * and says when it went wrong. The text keeps the font of what is around it, so set `as="h1"` for a title.
 *
 * @example
 * ```tsx
 * import { EditableText } from "uireload/components/editable-text";
 *
 * <EditableText
 *   label="Report name"
 *   defaultValue="Sales in March"
 *   required
 *   maxLength={60}
 *   onValueChange={(name) => console.log(name)}
 * />;
 * ```
 */
export const EditableText = forwardRef<HTMLElement, EditableTextProps>(
  function EditableText(inProps, ref) {
    const field = useFieldContext();
    const {
      value: valueProp,
      defaultValue = "",
      onValueChange,
      editing: editingProp,
      defaultEditing = false,
      onEditingChange,
      onCancel,
      label,
      placeholder,
      trigger = "press",
      icon = "hover",
      multiline = false,
      showActions = multiline,
      onLeave = "save",
      selectOnEdit = true,
      required = field?.required ?? false,
      maxLength,
      showCount = false,
      validate,
      errorText,
      renderText,
      as: Element = "div",
      tone = "primary",
      size = "md",
      fullWidth = false,
      disabled = field?.disabled ?? false,
      name,
      form,
      messages,
      classNames,
      slotProps,
      className,
      style,
      ...rest
    } = useDefaultProps("EditableText", inProps);
    const t = useTranslator(messages);
    const id = useSafeId("uir-editable");

    /* Kept here and not by `useControllableState`, because the change may be refused later. */
    const [own, setOwn] = useState(defaultValue);
    const value = valueProp ?? own;
    const [editingState, setEditing] = useControllableState<boolean>({
      value: editingProp,
      defaultValue: defaultEditing,
      onChange: onEditingChange,
    });
    const editing = editingState && !disabled;
    const [draft, setDraft] = useState(value);
    const [problem, setProblem] = useState<ReactNode>(null);
    const [busy, setBusy] = useState(false);

    const root = useRef<HTMLElement | null>(null);
    const input = useRef<HTMLInputElement | HTMLTextAreaElement | null>(null);
    const opener = useRef<HTMLButtonElement | null>(null);
    useFormReset(root, () => {
      if (valueProp === undefined) setOwn(defaultValue);
      setEditing(false);
    });

    /** Which time it is being edited. An answer to an earlier one no longer counts. */
    const round = useRef(0);
    const [wasEditing, setWasEditing] = useState(false);
    if (editing !== wasEditing) {
      /* Every editing starts from the text as it is now. */
      setWasEditing(editing);
      setDraft(value);
      setProblem(null);
      setBusy(false);
    }
    useEffect(() => {
      round.current += 1;
      const node = input.current;
      if (!editing || node === null) return;
      node.focus({ preventScroll: true });
      if (selectOnEdit) node.select();
      else node.setSelectionRange(node.value.length, node.value.length);
    }, [editing, selectOnEdit]);
    useEffect(
      () => () => {
        round.current += 1;
      },
      []
    );

    /** Focus goes back to the text only when the keyboard or a button ended the editing. */
    const goesBack = useRef(false);
    useEffect(() => {
      if (editing || !goesBack.current) return;
      goesBack.current = false;
      opener.current?.focus({ preventScroll: true });
    }, [editing]);
    const finish = (refocus: boolean): void => {
      goesBack.current = refocus;
      setEditing(false);
    };
    const cancel = (refocus: boolean): void => {
      finish(refocus);
      onCancel?.();
    };
    /** False once people went on to something else while it was saving. */
    const isHere = (): boolean => {
      const node = root.current;
      return isFocusLost(node) || node?.contains(activeElementOf(node)) === true;
    };
    const save = (refocus: boolean): void => {
      if (busy) return;
      const next = multiline ? draft : draft.trim();
      if (next === value) {
        finish(refocus);
        return;
      }
      if (required && next.trim() === "") {
        cancel(refocus);
        return;
      }
      const wrong = validate?.(next);
      if (wrong !== undefined) {
        setProblem(wrong);
        return;
      }
      setProblem(null);
      const result = onValueChange?.(next);
      if (!isThenable(result)) {
        setOwn(next);
        finish(refocus);
        return;
      }
      setBusy(true);
      const mine = round.current;
      result.then(
        () => {
          if (round.current !== mine) return;
          setBusy(false);
          setOwn(next);
          finish(refocus && isHere());
        },
        (error: unknown) => {
          if (round.current !== mine) return;
          setBusy(false);
          setProblem(
            (typeof errorText === "function" ? errorText(error) : errorText) ?? t("common.error")
          );
          if (isHere()) input.current?.focus({ preventScroll: true });
        }
      );
    };

    const handleKeyDown = (event: KeyboardEvent<HTMLElement>): void => {
      if (event.nativeEvent.isComposing) return;
      if (event.key === "Escape") {
        /* Only the field: the dialog it may stand in stays open. */
        event.preventDefault();
        event.stopPropagation();
        if (!busy) cancel(true);
      } else if (event.key === "Enter" && (!multiline || event.ctrlKey || event.metaKey)) {
        event.preventDefault();
        save(true);
      }
    };
    const handleBlur = (event: FocusEvent<HTMLElement>): void => {
      if (busy || onLeave === "keep") return;
      if (event.currentTarget.contains(event.relatedTarget)) return;
      /* The window lost the focus, and not the field. */
      if (event.target === activeElementOf(event.target)) return;
      if (onLeave === "save") save(false);
      else cancel(false);
    };

    const start = (): void => {
      if (!disabled) setEditing(true);
    };
    const empty = value === "";
    const hint = placeholder ?? t("editableText.empty");
    const shown = empty ? hint : (renderText?.(value) ?? value);
    const errorId = `${id}-error`;
    const shared = {
      ...slotProps?.input,
      className: cx("uir-editable-text__input", classNames?.input, slotProps?.input?.className),
      value: draft,
      maxLength,
      "aria-label": label,
      "aria-invalid": isRenderable(problem) ? true : undefined,
      "aria-describedby": isRenderable(problem) ? errorId : field?.helperId,
      "aria-required": required || undefined,
      readOnly: busy,
      onKeyDown: handleKeyDown,
    };

    return (
      <Element
        {...rest}
        {...partProps("root", "uir-editable-text", classNames, slotProps, className)}
        ref={composeRefs(root, ref)}
        style={{ ...slotProps?.root?.style, ...style }}
        data-size={size}
        data-tone={tone}
        data-editing={editing ? "" : undefined}
        data-disabled={disabled ? "" : undefined}
        data-empty={empty ? "" : undefined}
        data-full-width={fullWidth ? "" : undefined}
        data-multiline={multiline ? "" : undefined}
        data-invalid={isRenderable(problem) ? "" : undefined}
        data-busy={busy ? "" : undefined}
        data-trigger={trigger}
        data-icon={trigger === "icon" ? "always" : icon}
      >
        {editing ? (
          <span
            {...partProps("editor", "uir-editable-text__editor", classNames, slotProps)}
            onBlur={handleBlur}
          >
            <span className="uir-editable-text__frame">
              {/* The same text, unseen, gives the field its width and height as it is typed. */}
              <span className="uir-editable-text__room" aria-hidden="true">
                {`${draft === "" ? hint : draft}${multiline ? "\n" : ""}`}
              </span>
              {multiline ? (
                <textarea
                  {...shared}
                  ref={input as RefObject<HTMLTextAreaElement | null>}
                  rows={1}
                  placeholder={hint}
                  onChange={(event) => setDraft(event.target.value)}
                />
              ) : (
                <input
                  {...shared}
                  ref={input as RefObject<HTMLInputElement | null>}
                  type="text"
                  autoComplete="off"
                  placeholder={hint}
                  onChange={(event) => setDraft(event.target.value)}
                />
              )}
            </span>
            {showActions || busy ? (
              <span {...partProps("actions", "uir-editable-text__actions", classNames, slotProps)}>
                <IconButton
                  size={size === "lg" ? "md" : "sm"}
                  tone={tone}
                  variant="solid"
                  aria-label={t("editableText.save")}
                  loading={busy}
                  onClick={() => save(true)}
                >
                  {glyph("check")}
                </IconButton>
                <IconButton
                  size={size === "lg" ? "md" : "sm"}
                  tone="neutral"
                  variant="soft"
                  aria-label={t("confirmDialog.cancel")}
                  disabled={busy}
                  onClick={() => cancel(true)}
                >
                  {glyph("close")}
                </IconButton>
              </span>
            ) : null}
            {showCount ? (
              <span {...partProps("count", "uir-editable-text__count", classNames, slotProps)}>
                {maxLength === undefined ? draft.length : `${draft.length} / ${maxLength}`}
              </span>
            ) : null}
            {isRenderable(problem) ? (
              <span
                {...partProps("error", "uir-editable-text__error", classNames, slotProps)}
                id={errorId}
                role="alert"
              >
                {problem}
              </span>
            ) : null}
          </span>
        ) : (
          <span
            {...partProps("display", "uir-editable-text__display", classNames, slotProps)}
            onClick={(event) => {
              /* Someone selecting a part of the text to copy it is not asking to edit it. */
              if (trigger !== "press" || selectionOf(event.currentTarget)?.isCollapsed === false)
                return;
              if ((event.target as Element).closest("a, button") === null) start();
            }}
            onDoubleClick={trigger === "double-press" ? start : undefined}
          >
            <span {...partProps("text", "uir-editable-text__text", classNames, slotProps)}>
              {shown}
            </span>
            {/* There at all times for the keyboard, whether or not the pencil shows. */}
            {disabled ? null : (
              <button
                {...partProps("edit", "uir-editable-text__edit", classNames, slotProps)}
                ref={opener}
                type="button"
                aria-label={`${t("editableText.edit")}: ${label}`}
                onClick={start}
              >
                {glyph("pencil")}
              </button>
            )}
          </span>
        )}
        {name === undefined ? null : (
          <input type="hidden" name={name} form={form} value={value} disabled={disabled} />
        )}
      </Element>
    );
  }
);
