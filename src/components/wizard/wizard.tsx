/**
 * Wizard: a long form in steps, one at a time. Built on `Stepper`, `Alert`, `Button` and `Text`.
 *
 * It is a form, so Enter in a field goes on. The steps that were seen stay in the page, hidden, so nothing
 * that was typed is lost on the way back.
 */

import { forwardRef, useEffect, useRef, useState, type ReactNode } from "react";
import {
  cx,
  isRenderable,
  isThenable,
  useTranslator,
  useControllableState,
  useDefaultProps,
  useSafeId,
} from "../../internal";
import { Alert } from "../alert";
import { Button } from "../button";
import { Stepper } from "../stepper";
import { Text } from "../text";
import type { WizardCheck, WizardProps } from "./wizard.types";

/**
 * A task in steps, with the content of one step, a check before the next, and the buttons to move.
 *
 * **Use when** a form is too long for one screen and its parts have an order.
 *
 * **Use instead:** `Stepper` to only show where people are, `TabBar` for parts in any order, `Dialog` for
 * one question.
 *
 * **Note:** it is a `form`, so do not put it in another one. Return `false` or a message from `validate` to
 * keep people on a step.
 *
 * @example
 * ```tsx
 * import { FormField } from "uireload/components/form-field";
 * import { Textbox } from "uireload/components/textbox";
 * import { Wizard } from "uireload/components/wizard";
 *
 * <Wizard
 *   label="Create a workspace"
 *   steps={[
 *     {
 *       id: "name",
 *       label: "Name",
 *       content: (
 *         <FormField label="Workspace name">
 *           <Textbox name="workspace" />
 *         </FormField>
 *       ),
 *     },
 *     { id: "review", label: "Review", content: "Everything is ready." },
 *   ]}
 *   onComplete={() => fetch("/workspaces", { method: "POST" })}
 * />;
 * ```
 */
export const Wizard = forwardRef<HTMLFormElement, WizardProps>(function Wizard(inProps, ref) {
  const {
    steps,
    label,
    active: activeProp,
    defaultActive = 0,
    onStepChange,
    onComplete,
    onCancel,
    completeLabel,
    navigation = "linear",
    orientation = "horizontal",
    tone = "primary",
    hideHeading = false,
    loading = false,
    error,
    errorText,
    footerStart,
    titleAs = "h2",
    messages,
    className,
    classNames,
    onSubmit,
    ...rest
  } = useDefaultProps("Wizard", inProps);
  const t = useTranslator(messages);
  const baseId = useSafeId("uir-wizard");

  const [requested, setActive] = useControllableState<number>({
    value: activeProp,
    defaultValue: defaultActive,
    onChange: onStepChange,
  });
  const active = Math.min(Math.max(0, requested), Math.max(0, steps.length - 1));
  const step = steps[active];

  const [working, setWorking] = useState(false);
  const [failure, setFailure] = useState<ReactNode>(null);
  /* Starts with the first step: React 18 gives other ids on the server when a first render sets state. */
  const [seen, setSeen] = useState<ReadonlySet<string>>(
    () => new Set(step === undefined ? [] : [step.id])
  );
  if (step !== undefined && !seen.has(step.id)) setSeen(new Set(seen).add(step.id));

  /* An answer that arrives after the step has changed, or the wizard is gone, no longer counts. */
  const attempt = useRef(0);
  const headingRef = useRef<HTMLDivElement>(null);
  const shown = useRef(step?.id);
  useEffect(() => {
    if (shown.current === step?.id) return;
    shown.current = step?.id;
    attempt.current += 1;
    setWorking(false);
    setFailure(null);
    headingRef.current?.focus();
  }, [step?.id]);
  useEffect(
    () => () => {
      attempt.current += 1;
    },
    []
  );

  const busy = loading || working;
  const find = (from: number, by: 1 | -1): number => {
    let index = from + by;
    while (steps[index]?.disabled === true) index += by;
    return steps[index] === undefined ? -1 : index;
  };
  const previous = find(active, -1);
  const next = find(active, 1);

  const messageOf = (reason: unknown): ReactNode => {
    const own = typeof errorText === "function" ? errorText(reason) : errorText;
    return isRenderable(own) ? own : t("wizard.failed");
  };

  /** Runs `task`, now or when its promise settles, and shows why it failed. */
  const run = (task: () => unknown, then: (answer: unknown) => void): void => {
    const mine = (attempt.current += 1);
    setFailure(null);
    let result: unknown;
    try {
      result = task();
    } catch (reason) {
      setFailure(messageOf(reason));
      return;
    }
    if (!isThenable(result)) {
      then(result);
      return;
    }
    setWorking(true);
    result.then(
      (answer) => {
        if (attempt.current !== mine) return;
        setWorking(false);
        then(answer);
      },
      (reason: unknown) => {
        if (attempt.current !== mine) return;
        setWorking(false);
        setFailure(messageOf(reason));
      }
    );
  };

  const leave = (target: number, check: boolean): void => {
    if (busy) return;
    const go = (): void => {
      if (target >= 0) setActive(target);
      else if (onComplete !== undefined) run(onComplete, () => undefined);
    };
    if (!check || step?.validate === undefined) {
      go();
      return;
    }
    run(step.validate, (answer) => {
      const verdict = answer as WizardCheck;
      if (typeof verdict === "string") setFailure(verdict);
      else if (verdict !== false) go();
    });
  };

  const problem = failure ?? error;

  return (
    <form
      aria-label={label}
      noValidate
      {...rest}
      ref={ref}
      className={cx("uir-wizard", classNames?.root, className)}
      data-orientation={orientation}
      onSubmit={(event) => {
        /* A form in a dialog opened from here is in the same React tree, but it is not this form. */
        if (event.target !== event.currentTarget) return;
        onSubmit?.(event);
        if (event.defaultPrevented) return;
        event.preventDefault();
        leave(next, true);
      }}
    >
      <div className="uir-wizard__layout">
        <Stepper
          messages={messages}
          label={label}
          steps={steps.map((item) => ({
            id: item.id,
            label: item.label,
            optional: item.optional,
            disabled: item.disabled,
          }))}
          active={active}
          navigation={navigation === "free" ? "non-linear" : "linear"}
          orientation={orientation}
          disabled={busy}
          onStepChange={(index) => leave(index, index > active)}
          className={cx("uir-wizard__steps", classNames?.steps)}
        />
        <div className="uir-wizard__body">
          {steps.map((item, index) => {
            const current = index === active;
            if (!current && !seen.has(item.id)) return null;
            return (
              <div
                key={item.id}
                role="group"
                aria-labelledby={`${baseId}-${index}`}
                hidden={!current}
                className={cx("uir-wizard__panel", classNames?.panel)}
              >
                {/* Hidden by what is around it: a hidden element shows itself while it has the focus. */}
                <div className={hideHeading ? "uir-visually-hidden" : undefined}>
                  {" "}
                  <div
                    ref={current ? headingRef : undefined}
                    tabIndex={-1}
                    className={cx("uir-wizard__heading", classNames?.heading)}
                  >
                    <Text
                      as={titleAs}
                      variant="h3"
                      id={`${baseId}-${index}`}
                      className={cx("uir-wizard__title", classNames?.title)}
                    >
                      {item.label}
                    </Text>
                    {isRenderable(item.description) ? (
                      <Text
                        as="div"
                        tone="muted"
                        className={cx("uir-wizard__description", classNames?.description)}
                      >
                        {item.description}
                      </Text>
                    ) : null}
                  </div>
                </div>{" "}
                <div className={cx("uir-wizard__content", classNames?.content)}>{item.content}</div>
              </div>
            );
          })}
          {isRenderable(problem) ? (
            <Alert tone="danger" className={cx("uir-wizard__error", classNames?.error)}>
              {problem}
            </Alert>
          ) : null}
          <div className={cx("uir-wizard__footer", classNames?.footer)}>
            {onCancel === undefined ? null : (
              <Button variant="ghost" onClick={onCancel}>
                {t("wizard.cancel")}
              </Button>
            )}
            {footerStart}
            <div className={cx("uir-wizard__actions", classNames?.actions)}>
              {previous >= 0 ? (
                <Button variant="outline" disabled={busy} onClick={() => leave(previous, false)}>
                  {t("wizard.back")}
                </Button>
              ) : null}
              {step?.optional === true ? (
                <Button variant="outline" disabled={busy} onClick={() => leave(next, false)}>
                  {t("wizard.skip")}
                </Button>
              ) : null}
              <Button type="submit" variant="solid" tone={tone} loading={busy}>
                {step?.nextLabel ??
                  (next >= 0 ? t("wizard.next") : (completeLabel ?? t("wizard.finish")))}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </form>
  );
});
