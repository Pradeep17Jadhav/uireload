import type { ElementType, HTMLAttributes, MouseEventHandler, ReactNode, Ref } from "react";
import type { Size, Tone } from "../../foundations";
import type { Messages } from "../../i18n";
import type { PartClassNames } from "../../types";

/** One fact of a record. */
export interface RecordCardItem {
  /** Only needed to keep its identity in a list that changes. */
  id?: string | undefined;
  /** What it is: "Balance". */
  label: ReactNode;
  /** Its value. */
  value: ReactNode;
}

/** Inner parts of a record card, for `classNames`. */
export type RecordCardPart =
  | "root"
  | "body"
  | "header"
  | "leading"
  | "heading"
  | "title"
  | "subtitle"
  | "status"
  | "value"
  | "items"
  | "item"
  | "content"
  | "actions"
  | "footer";

export interface RecordCardOwnProps {
  /** Its name. */
  title: ReactNode;
  /** The name as text, for the checkbox, when `title` is not text. */
  textValue?: string | undefined;
  /** A quiet line under the title. */
  subtitle?: ReactNode | undefined;
  /** Before the title, such as an `Avatar`. */
  leading?: ReactNode | undefined;
  /** At the end of the header, such as a `Chip`. */
  status?: ReactNode | undefined;
  /** Controls at the end of the header, such as an `IconButton` that opens a `Menu`. */
  actions?: ReactNode | undefined;
  /** The figure that matters most, in large type. */
  value?: ReactNode | undefined;
  /** What the figure is. */
  valueLabel?: ReactNode | undefined;
  /** Facts with their names, in a grid. */
  items?: readonly RecordCardItem[] | undefined;
  /** Columns of the facts, when there is room. @default 2 */
  columns?: 1 | 2 | 3 | 4 | undefined;
  /** Anything else, under the facts. */
  children?: ReactNode | undefined;
  /** Under a line at the end, such as buttons. */
  footer?: ReactNode | undefined;
  /** Makes the card a link to this address. The controls in it keep working. */
  href?: string | undefined;
  /** Where the link opens. Only with `href`. */
  target?: string | undefined;
  /** The link's `rel`, such as `"nofollow"`. Only with `href`; never defaulted. */
  rel?: string | undefined;
  /** Makes the card a button. */
  onClick?: MouseEventHandler<HTMLElement> | undefined;
  /** What renders the link: the link component of a router. @default "a" */
  linkComponent?: ElementType | undefined;
  /** Adds a checkbox, and says whether it is ticked. */
  selected?: boolean | undefined;
  /** Called when the checkbox is pressed. */
  onSelectedChange?: ((selected: boolean) => void) | undefined;
  /** Shows placeholders in place of the content. @default false */
  loading?: boolean | undefined;
  /** Colour of the bar at its edge. None by default. */
  tone?: Tone | undefined;
  /** Space inside it. @default "md" */
  size?: Size | undefined;
  /** The title's element. Pick the rank that fits the page. @default "h3" */
  titleAs?: ElementType | undefined;
  /** Replaces the built-in strings, for translation. */
  messages?: Messages | undefined;
  /** Extra class names per inner part. */
  classNames?: PartClassNames<RecordCardPart> | undefined;
  /** Forwarded to the root element. */
  ref?: Ref<HTMLElement> | undefined;
}

export type RecordCardProps = RecordCardOwnProps &
  Omit<HTMLAttributes<HTMLElement>, keyof RecordCardOwnProps>;
