import type { CSSProperties, HTMLAttributes, ReactNode, Ref } from "react";
import type { Size, Tone, Variant } from "../../foundations";
import type { Messages } from "../../i18n";
import type { PartClassNames } from "../../types";
import type { MenuEntry } from "../menu";

/** One action of a toolbar. */
export interface ToolbarAction {
  /** Identifies the action in `onAction`. */
  id: string;
  /** What it does, in a word or two. Shown, or used as the name of an icon on its own. */
  label: string;
  /** An icon. */
  icon?: ReactNode | undefined;
  /** Shows the text beside the icon. An action without an icon always shows it. @default false */
  showLabel?: boolean | undefined;
  /** Makes it a switch that is on or off, such as "Bold". You keep the state. */
  pressed?: boolean | undefined;
  /** Opens a menu instead of running an action. */
  items?: readonly MenuEntry[] | undefined;
  /** Not available right now. It keeps its place, and can still be reached with the arrow keys. */
  disabled?: boolean | undefined;
  /** Colour, for an action that stands out. */
  tone?: Tone | undefined;
  /** Look, for an action that stands out. */
  variant?: Variant | undefined;
  /** `never` keeps it in view, and `always` puts it in the menu at the end. @default "auto" */
  overflow?: "auto" | "never" | "always" | undefined;
  /** Called when it is used, before `onAction`. */
  onSelect?: (() => void) | undefined;
}

/** A thin line between two groups of actions. */
export interface ToolbarSeparator {
  /** Marks a separator. */
  type: "separator";
  /** Only needed to tell separators apart in a list that changes. */
  id?: string | undefined;
}

/** Empty space that pushes what follows to the far end. */
export interface ToolbarSpacer {
  /** Marks a spacer. */
  type: "spacer";
  /** Only needed to tell spacers apart in a list that changes. */
  id?: string | undefined;
}

/** A control of your own, such as a `Select`. It never moves into the menu. */
export interface ToolbarCustom {
  /** Marks a control of your own. */
  type: "custom";
  /** Identifies it in the list. */
  id: string;
  /** What to draw. Its controls keep their own place in the tab order. */
  content: ReactNode;
}

/** Anything that can be in a toolbar's `items`. */
export type ToolbarEntry = ToolbarAction | ToolbarSeparator | ToolbarSpacer | ToolbarCustom;

/** Inner parts of a toolbar, for `classNames`. */
export type ToolbarPart = "root" | "item" | "separator" | "spacer" | "custom" | "more" | "menu";

export interface ToolbarOwnProps {
  /** The actions, separators, spacers and controls, in order. */
  items: readonly ToolbarEntry[];
  /** What the toolbar is for: "Text formatting". Its accessible name. */
  label?: string | undefined;
  /** Called with the `id` of the action that was used. */
  onAction?: ((id: string) => void) | undefined;
  /** Moves actions that do not fit into a menu at the end. Turned off, they wrap. @default true */
  collapse?: boolean | undefined;
  /** Look of the actions that do not set their own. @default "ghost" */
  variant?: Variant | undefined;
  /** Colour of the actions that do not set their own. @default "neutral" */
  tone?: Tone | undefined;
  /** Size of every action. @default "md" */
  size?: Size | undefined;
  /** `plain` has no frame, `outline` has a border and `soft` a fill. @default "plain" */
  frame?: "plain" | "outline" | "soft" | undefined;
  /** Disables every action. @default false */
  disabled?: boolean | undefined;
  /** Accessible name of the menu at the end. @default "More actions" */
  moreLabel?: string | undefined;
  /** Replaces the built-in strings, for translation. */
  messages?: Messages | undefined;
  /** Extra class names per inner part. */
  classNames?: PartClassNames<ToolbarPart> | undefined;
  /** Merged onto the root. */
  className?: string | undefined;
  /** Inline styles for the root. */
  style?: CSSProperties | undefined;
  /** Forwarded to the root element. */
  ref?: Ref<HTMLDivElement> | undefined;
}

export type ToolbarProps = ToolbarOwnProps &
  Omit<HTMLAttributes<HTMLDivElement>, keyof ToolbarOwnProps | "children">;
