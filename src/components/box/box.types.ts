import type { CSSProperties, ElementType, HTMLAttributes, ReactNode, Ref } from "react";

/** A space value: a number is a multiple of `--uir-space`, a string any CSS length. */
export type BoxSpace = number | string;

/**
 * Box: a plain element with a handful of layout shorthands. Deliberately small: it covers the
 * `display`/`gap`/padding/margin cases migrated code reaches for, and nothing that needs a
 * theme lookup. Anything else goes in `style` or a class.
 */
export interface BoxOwnProps {
  /** The element to render. @default "div" */
  as?: ElementType | undefined;
  /** CSS `display`. */
  display?: CSSProperties["display"] | undefined;
  /** CSS `flex-direction`. Needs `display="flex"`. */
  flexDirection?: CSSProperties["flexDirection"] | undefined;
  /** CSS `flex-wrap`. */
  flexWrap?: CSSProperties["flexWrap"] | undefined;
  /** CSS `align-items` for the children. */
  alignItems?: CSSProperties["alignItems"] | undefined;
  /** CSS `justify-content` for the children. */
  justifyContent?: CSSProperties["justifyContent"] | undefined;
  /** CSS `flex`, for a box inside a flex container. */
  flex?: CSSProperties["flex"] | undefined;
  /** Space between children. */
  gap?: BoxSpace | undefined;
  /** Padding, all sides. */
  p?: BoxSpace | undefined;
  /** Padding, inline axis. */
  px?: BoxSpace | undefined;
  /** Padding, block axis. */
  py?: BoxSpace | undefined;
  /** Margin, all sides. */
  m?: BoxSpace | undefined;
  /** Margin, inline axis. */
  mx?: BoxSpace | undefined;
  /** Margin, block axis. */
  my?: BoxSpace | undefined;
  /** Margin, block start. */
  mt?: BoxSpace | undefined;
  /** Margin, block end. */
  mb?: BoxSpace | undefined;
  /** Width. */
  width?: CSSProperties["inlineSize"] | undefined;
  /** Height. */
  height?: CSSProperties["blockSize"] | undefined;
  /** Text alignment. Logical, so it mirrors in right-to-left text. */
  textAlign?: "start" | "center" | "end" | undefined;
  /** The content. */
  children?: ReactNode;
  /** Forwarded to the root element. */
  ref?: Ref<HTMLElement> | undefined;
}

export type BoxProps = BoxOwnProps & Omit<HTMLAttributes<HTMLElement>, keyof BoxOwnProps>;
