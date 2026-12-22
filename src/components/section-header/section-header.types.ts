import type { ElementType, HTMLAttributes, ReactNode, Ref } from "react";
import type { Size, Tone } from "../../foundations";
import type { PartClassNames } from "../../types";

/** Inner parts of a section header, for `classNames`. */
export type SectionHeaderPart = "root" | "copy" | "eyebrow" | "title" | "description" | "actions";

export interface SectionHeaderOwnProps {
  /** The heading. */
  title: ReactNode;
  /** A short line above the heading that names the section's topic. */
  eyebrow?: ReactNode | undefined;
  /** A sentence or two under the heading. */
  description?: ReactNode | undefined;
  /** Buttons or links that belong to the section. */
  actions?: ReactNode | undefined;
  /**
   * The heading's element. Pick the rank that fits the page outline; the look comes from `size`.
   *
   * @default "h2"
   */
  titleAs?: ElementType | undefined;
  /** An `id` for the heading, so a section can point `aria-labelledby` at it. */
  titleId?: string | undefined;
  /** How large the heading is. `lg` suits the top of a marketing page. @default "md" */
  size?: Size | undefined;
  /** Text alignment. `split` is always start-aligned. @default "start" */
  align?: "start" | "center" | undefined;
  /**
   * `stacked` puts the actions under the text. `split` puts them at the far end of the same row, and
   * goes back to stacked on a narrow screen.
   *
   * @default "stacked"
   */
  layout?: "stacked" | "split" | undefined;
  /** Colour of the eyebrow. @default "primary" */
  tone?: Tone | undefined;
  /** Extra class names per inner part. */
  classNames?: PartClassNames<SectionHeaderPart> | undefined;
  /** Forwarded to the root element. */
  ref?: Ref<HTMLDivElement> | undefined;
}

export type SectionHeaderProps = SectionHeaderOwnProps &
  Omit<HTMLAttributes<HTMLDivElement>, keyof SectionHeaderOwnProps | "children">;
