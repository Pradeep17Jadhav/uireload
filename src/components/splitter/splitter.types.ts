import type { HTMLAttributes, ReactNode, Ref } from "react";
import type { Messages } from "../../i18n";
import type { PartClassNames } from "../../types";

/** One panel of a splitter. Sizes are in percent of the splitter. */
export interface SplitterPanel {
  /** Identifies the panel. */
  id: string;
  /** What is in it: "Files". Names the handle after it. */
  label: string;
  /** What it shows. */
  content: ReactNode;
  /** The size it starts with, and goes back to on a double press. The rest is shared when left out. */
  defaultSize?: number | undefined;
  /** The smallest size. @default 10 */
  minSize?: number | undefined;
  /** The largest size. @default 100 */
  maxSize?: number | undefined;
  /** Lets it close when it is dragged past half of its smallest size, or with Enter on its handle. */
  collapsible?: boolean | undefined;
}

/** Inner parts of a splitter, for `classNames`. */
export type SplitterPart = "root" | "panel" | "handle" | "grip";

export interface SplitterOwnProps {
  /** Two or more panels, in order. */
  panels: readonly SplitterPanel[];
  /** The sizes in percent, one for each panel, when you control them. */
  sizes?: readonly number[] | undefined;
  /** Called with the new sizes while a handle moves. */
  onSizesChange?: ((sizes: number[]) => void) | undefined;
  /** Called once with the sizes when a handle is let go. The place to save them. */
  onSizesCommit?: ((sizes: number[]) => void) | undefined;
  /** `horizontal` puts the panels side by side, `vertical` on top of each other. @default "horizontal" */
  orientation?: "horizontal" | "vertical" | undefined;
  /** How far an arrow key moves a handle, in percent. @default 5 */
  step?: number | undefined;
  /** Stops all handles. @default false */
  disabled?: boolean | undefined;
  /** Draws a grip in the middle of the handles. @default true */
  grip?: boolean | undefined;
  /** Replaces the built-in strings, for translation. */
  messages?: Messages | undefined;
  /** Extra class names per inner part. */
  classNames?: PartClassNames<SplitterPart> | undefined;
  /** Forwarded to the root element. */
  ref?: Ref<HTMLDivElement> | undefined;
}

export type SplitterProps = SplitterOwnProps &
  Omit<HTMLAttributes<HTMLDivElement>, keyof SplitterOwnProps | "children">;
