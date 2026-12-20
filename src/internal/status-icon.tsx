/**
 * Status glyphs for components that announce an outcome: `Alert`, `Snackbar`.
 *
 * Drawn on the icon set's 24-unit grid with its stroke weight and round caps, so a status
 * glyph and an icon from `uireload/icons` sit side by side as one family. Inline rather than
 * imported from the icon modules because a component may not depend on another public entry,
 * and these four are a few hundred bytes together.
 *
 * Each tone has its own *shape*, not only its own colour, so the status survives colour
 * blindness and forced colours: a circle with an "i", a circle with a tick, a triangle, an
 * octagon.
 */

import type { ReactElement } from "react";
import type { Tone } from "../foundations";

const COMMON = {
  xmlns: "http://www.w3.org/2000/svg",
  viewBox: "0 0 24 24",
  width: "1em",
  height: "1em",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.75,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  focusable: "false" as const,
  "aria-hidden": true,
};

const SHAPES: Record<"info" | "success" | "warning" | "danger", ReactElement> = {
  info: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 11v5.5M12 7.75v.01" />
    </>
  ),
  success: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="m8.25 12.25 2.5 2.5 5-5.25" />
    </>
  ),
  warning: (
    <>
      <path d="M10.3 4.2a2 2 0 0 1 3.4 0l7.1 12.4a2 2 0 0 1-1.7 3H4.9a2 2 0 0 1-1.7-3Z" />
      <path d="M12 9.5v4M12 16.75v.01" />
    </>
  ),
  danger: (
    <>
      <path d="M8.3 3h7.4L21 8.3v7.4L15.7 21H8.3L3 15.7V8.3Z" />
      <path d="m9.5 9.5 5 5m0-5-5 5" />
    </>
  ),
};

/** The glyph for a tone, or `null` for a tone that carries no status of its own. */
export function statusGlyph(tone: Tone, className: string): ReactElement | null {
  const shape =
    tone === "success"
      ? SHAPES.success
      : tone === "warning"
        ? SHAPES.warning
        : tone === "danger"
          ? SHAPES.danger
          : tone === "neutral"
            ? null
            : SHAPES.info;
  if (shape === null) return null;
  return (
    <svg {...COMMON} className={className}>
      {shape}
    </svg>
  );
}
