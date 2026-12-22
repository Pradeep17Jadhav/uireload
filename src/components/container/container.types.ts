import type { ElementType, HTMLAttributes, ReactNode, Ref } from "react";

/** A step of the container scale, `none` for no limit. */
export type ContainerWidth = "xs" | "sm" | "md" | "lg" | "xl" | "none";

export interface ContainerOwnProps {
  /**
   * The widest the content gets: `xs` 444px, `sm` 600px, `md` 900px, `lg` 1200px, `xl` 1536px, or
   * `none` for the full width.
   *
   * @default "lg"
   */
  maxWidth?: ContainerWidth | undefined;
  /**
   * Drop the padding at the inline edges, for content that runs to them.
   *
   * @default false
   */
  disableGutters?: boolean | undefined;
  /** The element to render, such as `main` or `section`. @default "div" */
  as?: ElementType | undefined;
  /** The content. */
  children?: ReactNode;
  /** Forwarded to the root element. */
  ref?: Ref<HTMLElement> | undefined;
}

export type ContainerProps = ContainerOwnProps &
  Omit<HTMLAttributes<HTMLElement>, keyof ContainerOwnProps>;
