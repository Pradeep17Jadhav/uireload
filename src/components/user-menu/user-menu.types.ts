import type { ElementType, HTMLAttributes, ReactNode, Ref } from "react";
import type { Size, Tone } from "../../foundations";
import type { Messages } from "../../i18n";
import type { PartClassNames } from "../../types";

/** The person who is signed in. */
export interface UserMenuUser {
  /** Their name. Its initials stand in for a missing picture. */
  name: string;
  /** A second line, such as their email address. */
  detail?: ReactNode | undefined;
  /** Address of their picture. */
  src?: string | undefined;
  /** Letters shown without a picture. Taken from the name when left out. */
  initials?: string | undefined;
}

/** One row of a user menu. */
export interface UserMenuItem {
  /** Reported by `onAction`. */
  id: string;
  /** The row's text. */
  label: ReactNode;
  /** A smaller line under it. */
  description?: ReactNode | undefined;
  /** An icon before it. */
  icon?: ReactNode | undefined;
  /** At the end of the row, such as a `Badge`. */
  badge?: ReactNode | undefined;
  /** Makes the row a link. */
  href?: string | undefined;
  /** Where the link opens. Only with `href`. */
  target?: string | undefined;
  /** The link's `rel`, such as `"nofollow"`. Only with `href`; never defaulted. */
  rel?: string | undefined;
  /** Colour of the row. Use `danger` for something that cannot be undone. */
  tone?: Tone | undefined;
  /** Greys out the row. */
  disabled?: boolean | undefined;
  /** Draws a line above the row. */
  startsGroup?: boolean | undefined;
  /** Called when the row is chosen. */
  onSelect?: (() => void) | undefined;
}

/** Inner parts of a user menu, for `classNames`. */
export type UserMenuPart =
  | "root"
  | "avatar"
  | "name"
  | "panel"
  | "header"
  | "header-name"
  | "detail"
  | "list"
  | "item"
  | "content"
  | "footer";

export interface UserMenuOwnProps {
  /** Who is signed in. */
  user: UserMenuUser;
  /** The rows: profile, settings, billing. */
  items?: readonly UserMenuItem[] | undefined;
  /** Between the rows and the way out, such as a `ThemeSwitch`. */
  children?: ReactNode | undefined;
  /** Called by the "Sign out" row, which is only shown when this is set. */
  onSignOut?: (() => void) | undefined;
  /** Text of the last row. @default "Sign out" */
  signOutLabel?: ReactNode | undefined;
  /** At the very bottom, in small type: a version, links to the terms. */
  footer?: ReactNode | undefined;
  /** Shows the name beside the picture. @default false */
  showName?: boolean | undefined;
  /** Size of the button. @default "md" */
  size?: Size | undefined;
  /** Where the panel lines up with the button. @default "end" */
  align?: "start" | "end" | undefined;
  /** Whether the panel is open, when you control it. */
  open?: boolean | undefined;
  /** Whether it starts open. @default false */
  defaultOpen?: boolean | undefined;
  /** Called when it opens or closes. */
  onOpenChange?: ((open: boolean) => void) | undefined;
  /** Called with the `id` of the row that was chosen. */
  onAction?: ((id: string) => void) | undefined;
  /** Component for the links, such as your router's. @default "a" */
  linkComponent?: ElementType | undefined;
  /** Replaces the built-in strings, for translation. */
  messages?: Messages | undefined;
  /** Extra class names per inner part. */
  classNames?: PartClassNames<UserMenuPart> | undefined;
  /** Forwarded to the button. */
  ref?: Ref<HTMLButtonElement> | undefined;
}

export type UserMenuProps = UserMenuOwnProps &
  Omit<HTMLAttributes<HTMLButtonElement>, keyof UserMenuOwnProps>;
