import type { HTMLAttributes, ReactNode, Ref } from "react";
import type { Size } from "../../foundations";
import type { Messages } from "../../i18n";
import type { PartClassNames, PartSlotProps } from "../../types";

/** How much of the code can be hidden or dirty: about 7, 15, 25 and 30 percent. */
export type QRCodeErrorLevel = "L" | "M" | "Q" | "H";

/** The shape of the squares, and of the three corners. */
export type QRCodeShape = "square" | "rounded" | "dots";

/**
 * - `active`: it can be scanned.
 * - `loading`: a new one is on its way.
 * - `expired`: it no longer works, and a button asks for a new one.
 * - `scanned`: someone scanned it, and goes on with their phone.
 */
export type QRCodeStatus = "active" | "loading" | "expired" | "scanned";

/** Inner parts of a QR code, for `classNames` and `slotProps`. */
export type QRCodePart = "root" | "frame" | "code" | "logo" | "cover" | "caption" | "download";

export interface QRCodeOwnProps {
  /** What is in the code: a link, a payment, any text. */
  value: string;
  /** Size of the code: `sm`, `md`, `lg`, or pixels. @default "md" */
  size?: Size | number | undefined;
  /** How much can be hidden and still be read. At least `H` with a logo. @default "M" */
  errorLevel?: QRCodeErrorLevel | undefined;
  /** The shape of the squares. @default "square" */
  shape?: QRCodeShape | undefined;
  /** The shape of the three corners. Follows `shape` by default. */
  cornerShape?: QRCodeShape | undefined;
  /** Colour of the squares, as in CSS. It has to be much darker than `background`. @default "#000000" */
  color?: string | undefined;
  /** Colour of the three corners. That of the squares by default. */
  cornerColor?: string | undefined;
  /** Colour behind the code, in dark mode too, because many phones cannot read a light code on dark. @default "#ffffff" */
  background?: string | undefined;
  /** Empty squares around the code. A scanner needs four, less only where the page around it is as light. @default 4 */
  margin?: number | undefined;
  /** A picture in the middle: its address, or an element. */
  logo?: ReactNode | undefined;
  /** How much of the width the logo takes, from 0 to 0.3. @default 0.22 */
  logoSize?: number | undefined;
  /** Whether it can be scanned now. @default "active" */
  status?: QRCodeStatus | undefined;
  /** Shows a button on an expired code, and calls this. */
  onRefresh?: (() => void) | undefined;
  /** Shown over the code in place of the built-in words for the status. */
  statusContent?: ReactNode | undefined;
  /** Text under the code. */
  caption?: ReactNode | undefined;
  /** Shows a button that saves the code as a picture of this kind. */
  download?: "png" | "svg" | undefined;
  /** Name of the saved picture, without its ending. @default "qr-code" */
  downloadName?: string | undefined;
  /** What the code is for, for screen readers: "Link to the menu". "QR code" by default. */
  label?: string | undefined;
  /** A frame around the code. @default true */
  bordered?: boolean | undefined;
  /** Replaces the built-in strings, for translation. */
  messages?: Messages | undefined;
  /** Extra class names per inner part. */
  classNames?: PartClassNames<QRCodePart> | undefined;
  /** Native attributes per inner part. */
  slotProps?: PartSlotProps<QRCodePart> | undefined;
  /** Forwarded to the root element. */
  ref?: Ref<HTMLDivElement> | undefined;
}

export type QRCodeProps = QRCodeOwnProps &
  Omit<HTMLAttributes<HTMLDivElement>, keyof QRCodeOwnProps | "children">;
