/**
 * ThemeSwitch: light, dark and system in one control. `useColorScheme` does the work, and
 * `ToggleButtonGroup`, `IconButton` and `Menu` draw it.
 */

import { forwardRef, useRef, useState, type Ref } from "react";
import { useColorScheme, type ColorSchemePreference } from "../../color-scheme";
import {
  composeRefs,
  cx,
  glyph,
  useTranslator,
  useDefaultProps,
  type GlyphName,
} from "../../internal";
import type { MessageKey } from "../../i18n";
import { IconButton } from "../icon-button";
import { Menu } from "../menu";
import { ToggleButton } from "../toggle-button";
import { ToggleButtonGroup } from "../toggle-button-group";
import type { ThemeSwitchProps } from "./theme-switch.types";

const CHOICES: Record<ColorSchemePreference, { icon: GlyphName; name: MessageKey }> = {
  light: { icon: "sun", name: "themeSwitch.light" },
  dark: { icon: "moon", name: "themeSwitch.dark" },
  "high-contrast": { icon: "contrast", name: "themeSwitch.highContrast" },
  system: { icon: "computer", name: "themeSwitch.system" },
};

const DEFAULT_OPTIONS: readonly ColorSchemePreference[] = ["light", "dark", "system"];

/**
 * Lets people choose between light, dark and their system's setting.
 *
 * **Use when** an app has more than one color scheme: in a header, a menu or a settings page.
 *
 * **Use instead:** `useColorScheme` to build a control of your own.
 *
 * **Note:** it changes the whole page and saves the choice. Put `colorSchemeScript()` in the document's
 * head, so that the page does not flash on load.
 *
 * @example
 * ```tsx
 * import { ThemeSwitch } from "uireload/components/theme-switch";
 *
 * <ThemeSwitch />;
 * ```
 */
export const ThemeSwitch = forwardRef<HTMLElement, ThemeSwitchProps>(
  function ThemeSwitch(inProps, ref) {
    const {
      appearance = "segmented",
      options = DEFAULT_OPTIONS,
      showLabels = false,
      label,
      size = "md",
      variant = "ghost",
      storageKey,
      onValueChange,
      messages,
      classNames,
      className,
      onClick,
      ...rest
    } = useDefaultProps("ThemeSwitch", inProps);
    const t = useTranslator(messages);
    const { preference, scheme, setPreference } = useColorScheme({ storageKey });
    const [open, setOpen] = useState(false);
    const buttonRef = useRef<HTMLElement>(null);
    const name = label ?? t("themeSwitch.label");

    const choose = (next: ColorSchemePreference): void => {
      if (next === preference) return;
      setPreference(next);
      onValueChange?.(next);
    };

    if (appearance === "segmented") {
      return (
        <ToggleButtonGroup
          {...rest}
          onClick={onClick}
          ref={ref as Ref<HTMLDivElement>}
          label={name}
          selectionMode="single"
          size={size}
          value={preference}
          onValueChange={(next) => {
            if (next !== null) choose(next as ColorSchemePreference);
          }}
          className={cx("uir-theme-switch", classNames?.root, className)}
          data-appearance={appearance}
        >
          {options.map((option) => (
            <ToggleButton
              key={option}
              value={option}
              startIcon={glyph(CHOICES[option].icon)}
              aria-label={showLabels ? undefined : t(CHOICES[option].name)}
              title={showLabels ? undefined : t(CHOICES[option].name)}
              className={cx("uir-theme-switch__option", classNames?.option)}
            >
              {showLabels ? t(CHOICES[option].name) : null}
            </ToggleButton>
          ))}
        </ToggleButtonGroup>
      );
    }

    const dark = scheme === "dark";
    const toggle = appearance === "toggle";
    return (
      <>
        <IconButton
          {...rest}
          ref={composeRefs(buttonRef, ref)}
          variant={variant}
          size={size}
          aria-label={
            rest["aria-label"] ??
            (toggle
              ? (label ?? t(dark ? "themeSwitch.toLight" : "themeSwitch.toDark"))
              : `${name}: ${t(CHOICES[preference].name)}`)
          }
          aria-haspopup={toggle ? undefined : "menu"}
          aria-expanded={toggle ? undefined : open}
          className={cx(
            "uir-theme-switch",
            "uir-theme-switch__button",
            classNames?.root,
            classNames?.button,
            className
          )}
          data-appearance={appearance}
          onClick={(event) => {
            onClick?.(event);
            if (event.defaultPrevented) return;
            if (toggle) choose(dark ? "light" : "dark");
            else setOpen(!open);
          }}
        >
          {glyph(CHOICES[scheme].icon)}
        </IconButton>
        {toggle ? null : (
          <Menu
            anchor={buttonRef}
            open={open}
            onOpenChange={setOpen}
            label={name}
            className={classNames?.menu}
            items={options.map((option) => ({
              id: option,
              label: t(CHOICES[option].name),
              icon: glyph(CHOICES[option].icon),
              role: "menuitemradio" as const,
              checked: option === preference,
              closeOnSelect: true,
            }))}
            onAction={(id) => choose(id as ColorSchemePreference)}
          />
        )}
      </>
    );
  }
);
