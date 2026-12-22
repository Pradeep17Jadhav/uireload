import type { ElementType, FormHTMLAttributes, ReactNode, Ref } from "react";
import type { Tone } from "../../foundations";
import type { Messages } from "../../i18n";
import type { PartClassNames } from "../../types";

/** What a check of a step can answer: `true` or nothing to go on, `false` to stay, a string to stay and say why. */
export type WizardCheck = boolean | string | void;

/** One step of a wizard. */
export interface WizardStep {
  /** Identifies the step. */
  id: string;
  /** Its name, in the row of steps and above its content. */
  label: ReactNode;
  /** A sentence under the name. */
  description?: ReactNode | undefined;
  /** The fields of the step. */
  content: ReactNode;
  /** Adds a "Skip" button, which goes on without a check. */
  optional?: boolean | undefined;
  /** Leaves the step out of the way: "Next" and "Back" pass over it. */
  disabled?: boolean | undefined;
  /** Runs before the wizard goes on. May return a promise. */
  validate?: (() => WizardCheck | Promise<WizardCheck>) | undefined;
  /** Text of the button that goes on from here. */
  nextLabel?: ReactNode | undefined;
}

/** Inner parts of a wizard, for `classNames`. */
export type WizardPart =
  | "root"
  | "steps"
  | "panel"
  | "heading"
  | "title"
  | "description"
  | "content"
  | "error"
  | "footer"
  | "actions";

export interface WizardOwnProps {
  /** The steps, in order. */
  steps: readonly WizardStep[];
  /** What the wizard is for: "Create a workspace". Its accessible name. */
  label: string;
  /** Index of the current step, when you control it. */
  active?: number | undefined;
  /** Index of the step it starts on. @default 0 */
  defaultActive?: number | undefined;
  /** Called with the index of the new step. */
  onStepChange?: ((index: number) => void) | undefined;
  /**
   * Called after the last step. If it returns a promise, the button waits for it, and a rejection is shown.
   */
  onComplete?: (() => void | Promise<unknown>) | undefined;
  /** Adds a "Cancel" button, and is called by it. */
  onCancel?: (() => void) | undefined;
  /** Text of the last button. @default "Finish" */
  completeLabel?: ReactNode | undefined;
  /**
   * `linear` goes forward with the button only. `free` also lets people press any step. The current step is
   * still checked before they move forward.
   *
   * @default "linear"
   */
  navigation?: "linear" | "free" | undefined;
  /** `vertical` puts the steps beside the content when there is room. @default "horizontal" */
  orientation?: "horizontal" | "vertical" | undefined;
  /** Colour of the button that goes on. @default "primary" */
  tone?: Tone | undefined;
  /** Hides the name and description above the content. @default false */
  hideHeading?: boolean | undefined;
  /** Shows the buttons as busy and stops all moves, for work of your own. @default false */
  loading?: boolean | undefined;
  /** Shown above the buttons, for an error that comes from outside. */
  error?: ReactNode | undefined;
  /** Text shown when a check or `onComplete` fails without a message of its own. */
  errorText?: ReactNode | ((error: unknown) => ReactNode) | undefined;
  /** At the start of the row of buttons, such as "Save as draft". */
  footerStart?: ReactNode | undefined;
  /** Element of the name above the content. @default "h2" */
  titleAs?: ElementType | undefined;
  /** Replaces the built-in strings, for translation. */
  messages?: Messages | undefined;
  /** Extra class names per inner part. */
  classNames?: PartClassNames<WizardPart> | undefined;
  /** Forwarded to the root element. */
  ref?: Ref<HTMLFormElement> | undefined;
}

export type WizardProps = WizardOwnProps &
  Omit<FormHTMLAttributes<HTMLFormElement>, keyof WizardOwnProps | "children">;
