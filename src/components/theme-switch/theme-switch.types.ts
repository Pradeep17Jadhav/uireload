import type { CSSProperties, HTMLAttributes, Ref } from "react";
import type { ColorSchemePreference } from "../../color-scheme";
import type { Size, Variant } from "../../foundations";
import type { Messages } from "../../i18n";
import type { PartClassNames } from "../../types";

/** Inner parts of a theme switch, for `classNames`. */
export type ThemeSwitchPart = "root" | "option" | "button" | "menu";

export interface ThemeSwitchOwnProps {
  /**
   * `segmented` shows every choice, `menu` puts them behind one button, and `toggle` is a button that only
   * goes between light and dark.
   *
   * @default "segmented"
   */
  appearance?: "segmented" | "menu" | "toggle" | undefined;
  /** The choices, in order. `toggle` ignores them. @default ["light", "dark", "system"] */
  options?: readonly ColorSchemePreference[] | undefined;
  /** Writes the name of each choice beside its icon. @default false */
  showLabels?: boolean | undefined;
  /** What the control is. Its accessible name. @default "Theme" */
  label?: string | undefined;
  /** Size of the control. @default "md" */
  size?: Size | undefined;
  /** Look of the button, for `menu` and `toggle`. @default "ghost" */
  variant?: Variant | undefined;
  /** Where the choice is saved. Use the same key as `colorSchemeScript`. */
  storageKey?: string | undefined;
  /** Called after the scheme has changed, with the new choice. */
  onValueChange?: ((preference: ColorSchemePreference) => void) | undefined;
  /** Replaces the built-in strings, for translation. */
  messages?: Messages | undefined;
  /** Extra class names per inner part. */
  classNames?: PartClassNames<ThemeSwitchPart> | undefined;
  /** Merged onto the root. */
  className?: string | undefined;
  /** Inline styles for the root. */
  style?: CSSProperties | undefined;
  /** Forwarded to the root element: the group, or the button. */
  ref?: Ref<HTMLElement> | undefined;
}

export type ThemeSwitchProps = ThemeSwitchOwnProps &
  Omit<
    HTMLAttributes<HTMLElement>,
    keyof ThemeSwitchOwnProps | "children" | "defaultValue" | "onChange"
  >;
