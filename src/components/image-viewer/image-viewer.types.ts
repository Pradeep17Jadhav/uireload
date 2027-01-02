import type { HTMLAttributes, ReactNode, Ref } from "react";
import type { Size } from "../../foundations";
import type { Messages } from "../../i18n";
import type { PartClassNames, PartSlotProps } from "../../types";

export interface ImageViewerImage {
  /** Address of the large picture. */
  src: string;
  /** What is on it, for people who cannot see it. */
  alt: string;
  /** Shown under the large picture. */
  caption?: ReactNode | undefined;
  /** Address of a small version, for the page and for the row of pictures. The large one by default. */
  thumbnail?: string | undefined;
  /** File name when it is downloaded. */
  downloadName?: string | undefined;
}

/** `grid` and `row` show small pictures on the page. With `none` you open the viewer yourself, with `open`. */
export type ImageViewerLayout = "grid" | "row" | "none";

/** A button over the large picture. */
export type ImageViewerAction = "zoom" | "rotate" | "flip" | "reset" | "download";

/** Inner parts of an image viewer, for `classNames` and `slotProps`. */
export type ImageViewerPart =
  | "root"
  | "thumbnail"
  | "more"
  | "viewer"
  | "toolbar"
  | "counter"
  | "stage"
  | "image"
  | "previous"
  | "next"
  | "caption"
  | "strip"
  | "strip-item"
  | "error";

export interface ImageViewerOwnProps {
  /** The pictures, in order. */
  images: readonly ImageViewerImage[];
  /** Whether the viewer is open, controlled. */
  open?: boolean | undefined;
  /** Whether it is open at first, when it is not controlled. @default false */
  defaultOpen?: boolean | undefined;
  /** Called with the new state when it opens or closes. */
  onOpenChange?: ((open: boolean) => void) | undefined;
  /** Index of the large picture, controlled. */
  index?: number | undefined;
  /** The picture at first, when it is not controlled. @default 0 */
  defaultIndex?: number | undefined;
  /** Called with the index of the new picture. */
  onIndexChange?: ((index: number) => void) | undefined;
  /** The small pictures on the page. @default "grid" */
  layout?: ImageViewerLayout | undefined;
  /** Size of the small pictures. @default "md" */
  size?: Size | undefined;
  /** Shape of the small pictures: `"1"`, `"16 / 9"`. @default "1" */
  aspectRatio?: string | undefined;
  /**
   * When the small pictures load. Use `eager` for pictures at the top of a page, which are seen at once.
   * @default "lazy"
   */
  imageLoading?: "lazy" | "eager" | undefined;
  /** Shows this many small pictures, with how many more there are on the last one. */
  maxVisible?: number | undefined;
  /** The buttons, in their order. @default ["zoom", "rotate", "reset", "download"] */
  actions?: readonly ImageViewerAction[] | undefined;
  /**
   * Keeps the captions, and the pictures that have no small one on the page, in the HTML while the viewer is
   * closed, where a search engine finds them. Nobody sees them, and the browser does not load them.
   * @default false
   */
  prerender?: boolean | undefined;
  /** More buttons, before the one that closes the viewer. */
  extraActions?: ((image: ImageViewerImage, index: number) => ReactNode) | undefined;
  /** Goes on with the first picture after the last one. @default true */
  loop?: boolean | undefined;
  /** Shows the row of pictures at the bottom when there is more than one. @default true */
  showStrip?: boolean | undefined;
  /** Shows "2 of 5" when there is more than one. @default true */
  showCounter?: boolean | undefined;
  /** How large it can get, where 1 fits the screen. @default 5 */
  maxZoom?: number | undefined;
  /** How much one press on a zoom button adds. @default 0.5 */
  zoomStep?: number | undefined;
  /** Zooms with the wheel of the mouse. @default true */
  wheelZoom?: boolean | undefined;
  /** What is behind the large picture. @default "dark" */
  backdrop?: "dark" | "blur" | "surface" | undefined;
  /** Closes when the space beside the picture is pressed. @default true */
  closeOnBackdropPress?: boolean | undefined;
  /** What the set shows, for screen readers. "Pictures" by default. */
  label?: string | undefined;
  /** Replaces the built-in strings, for translation. */
  messages?: Messages | undefined;
  /** Extra class names per inner part. */
  classNames?: PartClassNames<ImageViewerPart> | undefined;
  /** Native attributes per inner part. */
  slotProps?: PartSlotProps<ImageViewerPart> | undefined;
  /** Forwarded to the element around the small pictures. */
  ref?: Ref<HTMLDivElement> | undefined;
}

export type ImageViewerProps = ImageViewerOwnProps &
  Omit<HTMLAttributes<HTMLDivElement>, keyof ImageViewerOwnProps | "children">;
