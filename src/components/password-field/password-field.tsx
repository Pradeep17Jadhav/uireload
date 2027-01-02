/**
 * PasswordField: a password that can be shown, with its strength and rules. Built on `Textbox`,
 * `Button`, `IconButton`, `CheckList` and `Text`.
 */

import {
  forwardRef,
  useEffect,
  useRef,
  useState,
  type FocusEvent,
  type KeyboardEvent,
  type MouseEvent,
} from "react";
import {
  composeHandlers,
  cx,
  glyph,
  isRenderable,
  useControllableState,
  useDefaultProps,
  useFieldContext,
  useFormReset,
  useSafeId,
  useTranslator,
} from "../../internal";
import { useAnnounce } from "../../internal/use-announce";
import { Button } from "../button";
import { CheckList } from "../check-list";
import { IconButton } from "../icon-button";
import { Text } from "../text";
import { Textbox, type TextboxElement } from "../textbox";
import type { PasswordFieldProps, PasswordStrength } from "./password-field.types";
import { passwordStrength } from "./strength";

const LEVELS = ["weak", "weak", "fair", "good", "strong"] as const;
const TONES = ["neutral", "danger", "warning", "info", "success"] as const;

/**
 * A field for a password, with a button to read what was typed.
 *
 * **Use when** people sign in or choose a password.
 *
 * **Use instead:** `OneTimeCodeField` for a code that was sent to them.
 *
 * **Note:** set `autoComplete` to `"current-password"` for signing in, which is the default, or to
 * `"new-password"` for choosing one, so that password managers do the right thing.
 *
 * @example
 * ```tsx
 * import { PasswordField } from "uireload/components/password-field";
 *
 * <PasswordField
 *   label="New password"
 *   autoComplete="new-password"
 *   showStrength
 *   rules={[
 *     { label: "At least 12 characters", test: (password) => password.length >= 12 },
 *     { label: "A number", test: (password) => /\d/.test(password) },
 *   ]}
 * />;
 * ```
 */
export const PasswordField = forwardRef<TextboxElement, PasswordFieldProps>(
  function PasswordField(inProps, ref) {
    const field = useFieldContext();
    const {
      visible: visibleProp,
      defaultVisible = false,
      onVisibleChange,
      toggle = "icon",
      hideAfter,
      showStrength = false,
      getStrength = passwordStrength,
      rules = [],
      capsLockWarning = true,
      endAction,
      value: valueProp,
      defaultValue = "",
      onValueChange,
      size = "md",
      fullWidth = false,
      disabled = field?.disabled ?? false,
      autoComplete = "current-password",
      messages,
      className,
      classNames,
      style,
      id: idProp,
      onKeyDown,
      onKeyUp,
      onBlur,
      "aria-describedby": describedBy,
      ...rest
    } = useDefaultProps("PasswordField", inProps);
    const t = useTranslator(messages);
    const announce = useAnnounce();
    const id = useSafeId("uir-password");

    const [value, setValue, resetValue] = useControllableState<string>({
      value: valueProp,
      defaultValue,
      onChange: onValueChange,
    });
    const root = useRef<HTMLDivElement | null>(null);
    useFormReset(root, resetValue);
    const [visible, setVisible] = useControllableState<boolean>({
      value: visibleProp,
      defaultValue: defaultVisible,
      onChange: onVisibleChange,
    });
    const [capsLock, setCapsLock] = useState(false);

    useEffect(() => {
      if (!visible || hideAfter === undefined) return;
      const timer = setTimeout(() => setVisible(false), hideAfter);
      return () => clearTimeout(timer);
    }, [hideAfter, setVisible, visible]);

    const inputId = idProp ?? field?.id ?? `${id}-input`;
    const readKey = (event: KeyboardEvent<TextboxElement>): void => {
      if (!capsLockWarning || typeof event.getModifierState !== "function") return;
      const on = event.getModifierState("CapsLock");
      if (on && !capsLock) announce(t("passwordField.capsLock"));
      if (on !== capsLock) setCapsLock(on);
    };

    const strength: PasswordStrength = showStrength ? getStrength(value) : 0;
    const level = LEVELS[strength];
    const press = (event: MouseEvent<HTMLButtonElement>): void => {
      event.preventDefault();
      setVisible(!visible);
    };
    /* The name stays the same and `aria-pressed` says the state, or it would be said twice. */
    const shared = {
      className: cx("uir-password-field__toggle", classNames?.toggle),
      "aria-pressed": visible,
      disabled,
      onClick: press,
    };
    const hasHelper = isRenderable(rest.helperText) || rest.status !== undefined;
    const descriptions = [
      describedBy,
      hasHelper ? `${inputId}-helper` : field?.helperId,
      capsLock ? `${id}-caps` : null,
      showStrength ? `${id}-strength` : null,
      rules.length > 0 ? `${id}-rules` : null,
    ].filter((one) => one !== null && one !== undefined);

    return (
      <div
        ref={root}
        className={cx("uir-password-field", classNames?.root, className)}
        style={style}
        data-size={size}
        data-visible={visible ? "" : undefined}
        data-full-width={fullWidth ? "" : undefined}
      >
        <Textbox
          autoCapitalize="none"
          spellCheck={false}
          {...rest}
          id={inputId}
          aria-describedby={descriptions.length === 0 ? undefined : descriptions.join(" ")}
          ref={ref}
          messages={messages}
          type={visible ? "text" : "password"}
          autoComplete={autoComplete}
          className={cx("uir-password-field__field", classNames?.field)}
          size={size}
          fullWidth
          disabled={disabled}
          value={value}
          onValueChange={setValue}
          onKeyDown={composeHandlers(readKey, onKeyDown)}
          onKeyUp={composeHandlers(readKey, onKeyUp)}
          onBlur={composeHandlers<FocusEvent<TextboxElement>>(() => setCapsLock(false), onBlur)}
          endAction={
            <>
              {endAction}
              {toggle === "icon" ? (
                <IconButton
                  {...shared}
                  variant="ghost"
                  tone="neutral"
                  size="sm"
                  aria-label={t("passwordField.show")}
                >
                  {glyph(visible ? "eye-off" : "eye")}
                </IconButton>
              ) : toggle === "text" ? (
                <Button
                  {...shared}
                  aria-pressed={undefined}
                  variant="ghost"
                  size="sm"
                  aria-label={t(visible ? "passwordField.hide" : "passwordField.show")}
                >
                  {t(visible ? "passwordField.hideShort" : "passwordField.showShort")}
                </Button>
              ) : null}
            </>
          }
        />
        {capsLock ? (
          <Text
            as="div"
            id={`${id}-caps`}
            className={cx("uir-password-field__caps-lock", classNames?.["caps-lock"])}
          >
            {t("passwordField.capsLock")}
          </Text>
        ) : null}
        {showStrength ? (
          <div
            className={cx("uir-password-field__strength", classNames?.strength)}
            data-level={strength}
            data-tone={TONES[strength]}
          >
            <span
              className={cx("uir-password-field__strength-bar", classNames?.["strength-bar"])}
              aria-hidden="true"
            >
              {[1, 2, 3, 4].map((step) => (
                <span
                  key={step}
                  className="uir-password-field__strength-step"
                  data-on={step <= strength ? "" : undefined}
                />
              ))}
            </span>
            <Text
              as="span"
              id={`${id}-strength`}
              aria-live="polite"
              className={cx("uir-password-field__strength-label", classNames?.["strength-label"])}
            >
              {strength === 0 ? null : (
                <>
                  <span className="uir-visually-hidden">{`${t("passwordField.strength")}: `}</span>
                  {t(`passwordField.${level}`)}
                </>
              )}
            </Text>
          </div>
        ) : null}
        {rules.length === 0 ? null : (
          <CheckList
            id={`${id}-rules`}
            size="sm"
            className={cx("uir-password-field__rules", classNames?.rules)}
            items={rules.map((rule) => {
              const met = rule.test(value);
              return {
                id: rule.label,
                content: (
                  <span data-met={met ? "" : undefined}>
                    {rule.label}
                    <span className="uir-visually-hidden">
                      {`, ${t(met ? "passwordField.met" : "passwordField.notMet")}`}
                    </span>
                  </span>
                ),
                icon: glyph(met ? "check" : "minus"),
              };
            })}
          />
        )}
      </div>
    );
  }
);
