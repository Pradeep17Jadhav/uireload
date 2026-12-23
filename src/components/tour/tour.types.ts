import type { HTMLAttributes, ReactNode, Ref } from "react";
import type { Size, Tone } from "../../foundations";
import type { Messages } from "../../i18n";
import type { FocusTarget, PartClassNames, PartSlotProps } from "../../types";

export type TourPlacement = "top" | "bottom" | "start" | "end" | "center";
export type TourIndicator = "dots" | "text" | "bar" | "none";

/** How someone left before the end. */
export type TourSkipReason = "skip" | "close" | "escape" | "mask-press";

/** Inner parts of a tour, for `classNames` and `slotProps`. */
export type TourPart =
  | "root"
  | "mask"
  | "spotlight"
  | "card"
  | "arrow"
  | "media"
  | "body"
  | "title"
  | "content"
  | "footer"
  | "indicator"
  | "actions"
  | "close"
  | "skip"
  | "back"
  | "next";

export interface TourStep {
  /**
   * What the step points at: a ref, an element, a function that finds it, or a CSS selector. Without one,
   * or while it is not on the page, the card is in the middle of the screen.
   */
  target?: FocusTarget | string | undefined;
  /** The heading of the card, which names it. */
  title: ReactNode;
  /** One or two sentences under the title. */
  content?: ReactNode | undefined;
  /** A picture or a video, over the whole width of the card. */
  media?: ReactNode | undefined;
  /** Where the card is. Goes to the other side where there is no room. That of the tour by default. */
  placement?: TourPlacement | undefined;
  /** Lets people use what the step points at. That of the tour by default. */
  interactive?: boolean | undefined;
  /** Darkens the rest of the page. That of the tour by default. */
  mask?: boolean | undefined;
  /** Room between the element and the edge of the light, in pixels. That of the tour by default. */
  spotlightPadding?: number | undefined;
  /** Text of the button that goes on. */
  nextLabel?: ReactNode | undefined;
  /** More buttons, before "Back" and "Next". */
  actions?: ReactNode | undefined;
  /** Called before the step is shown, such as to open the menu that its target is in. */
  onEnter?: (() => void) | undefined;
}

export interface TourOwnProps {
  /** The steps, in order. */
  steps: readonly TourStep[];
  /** Whether it is shown, controlled. */
  open?: boolean | undefined;
  /** Whether it is open at first, when it is not controlled. @default false */
  defaultOpen?: boolean | undefined;
  /** Called with the new state when it opens or closes. */
  onOpenChange?: ((open: boolean) => void) | undefined;
  /** Index of the step, controlled. */
  step?: number | undefined;
  /** The step at first, when it is not controlled. @default 0 */
  defaultStep?: number | undefined;
  /** Called with the index of the new step. */
  onStepChange?: ((step: number) => void) | undefined;
  /** Called after the last step. */
  onFinish?: (() => void) | undefined;
  /** Called when someone leaves before the end. */
  onSkip?: ((reason: TourSkipReason, step: number) => void) | undefined;
  /** Offers a way out on every step: a button, a cross and `Escape`. @default true */
  skippable?: boolean | undefined;
  /** Ends when the dark part of the page is pressed. @default false */
  closeOnMaskPress?: boolean | undefined;
  /** Darkens the page around the target. @default true */
  mask?: boolean | undefined;
  /** Lets people use what a step points at. @default false */
  interactive?: boolean | undefined;
  /** Where the card is, from its target. @default "bottom" */
  placement?: TourPlacement | undefined;
  /** Room between the target and the edge of the light, in pixels. @default 8 */
  spotlightPadding?: number | undefined;
  /** How far on it is. @default "dots" */
  indicator?: TourIndicator | undefined;
  /** Points from the card to the target. @default true */
  arrow?: boolean | undefined;
  /** `solid` fills the card with the tone, so that it stands out without a mask. @default "plain" */
  variant?: "plain" | "solid" | undefined;
  /** The left and right arrow keys go through the steps. @default true */
  arrowKeys?: boolean | undefined;
  /** Colour, by meaning. @default "primary" */
  tone?: Tone | undefined;
  /** Width of the card. @default "md" */
  size?: Size | undefined;
  /** Replaces the built-in strings, for translation. */
  messages?: Messages | undefined;
  /** Extra class names per inner part. */
  classNames?: PartClassNames<TourPart> | undefined;
  /** Native attributes per inner part. */
  slotProps?: PartSlotProps<TourPart> | undefined;
  /** Forwarded to the card. */
  ref?: Ref<HTMLDivElement> | undefined;
}

export type TourProps = TourOwnProps &
  Omit<HTMLAttributes<HTMLDivElement>, keyof TourOwnProps | "children">;
