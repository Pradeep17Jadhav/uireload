import type { ReactNode, Ref } from "react";
import type { PartClassNames } from "../../types";
import type { TextboxElement, TextboxProps } from "../textbox";

/** How hard a password is to guess: 0 is nothing yet, 1 weak, 2 fair, 3 good and 4 strong. */
export type PasswordStrength = 0 | 1 | 2 | 3 | 4;

/** Something the password has to have, ticked off while it is typed. */
export interface PasswordRule {
  /** What it needs: "A number". */
  label: string;
  /** Whether this password has it. */
  test: (password: string) => boolean;
}

/** Inner parts of a password field, for `classNames`. */
export type PasswordFieldPart =
  | "root"
  | "field"
  | "toggle"
  | "caps-lock"
  | "strength"
  | "strength-bar"
  | "strength-label"
  | "rules";

export interface PasswordFieldOwnProps {
  /** Whether the password can be read, when controlled. */
  visible?: boolean | undefined;
  /** Whether it starts readable, when uncontrolled. @default false */
  defaultVisible?: boolean | undefined;
  /** Called with the new state when the button is pressed. */
  onVisibleChange?: ((visible: boolean) => void) | undefined;
  /** The button that shows the password: an eye, a word, or none. @default "icon" */
  toggle?: "icon" | "text" | "none" | undefined;
  /** Hides the password again after this many milliseconds. */
  hideAfter?: number | undefined;
  /** Shows how strong the password is under the field. For choosing one, not for signing in. @default false */
  showStrength?: boolean | undefined;
  /** Works out the strength your way, for example with the rules of your server. */
  getStrength?: ((password: string) => PasswordStrength) | undefined;
  /** What the password has to have, as a list that is ticked off while it is typed. */
  rules?: readonly PasswordRule[] | undefined;
  /** Says so when Caps Lock is on. @default true */
  capsLockWarning?: boolean | undefined;
  /** Something before the button, such as a link for a forgotten password. */
  endAction?: ReactNode | undefined;
  /** Extra class names per inner part. */
  classNames?: PartClassNames<PasswordFieldPart> | undefined;
  /** Forwarded to the `<input>`. */
  ref?: Ref<TextboxElement> | undefined;
}

export type PasswordFieldProps = PasswordFieldOwnProps &
  Omit<
    TextboxProps,
    | keyof PasswordFieldOwnProps
    | "type"
    | "multiline"
    | "rows"
    | "minRows"
    | "maxRows"
    | "slotProps"
    | "children"
  >;
