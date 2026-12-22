/**
 * Small glyphs drawn by components that need one of their own: a search field, a card that links
 * somewhere, a ticked list.
 *
 * On the icon set's 24-unit grid with its stroke weight and round caps, and inline rather than
 * imported from the icon modules for the reason `status-icon.tsx` gives: a component may not depend
 * on another public entry.
 */

import type { ReactElement } from "react";

const PATHS = {
  /** A magnifier. */
  search: "M11 4a7 7 0 1 0 0 14a7 7 0 1 0 0-14M16 16L20.5 20.5",
  /** An arrow to the block-start, inline-end corner. Mirror it in right-to-left. */
  "arrow-corner": "M6 18L18 6M8 6L18 6L18 16",
  /** A tick with no circle. */
  check: "M5 12.5L10 17.5L19.5 7",
  /** A vertical arrow, pointing up. Rotate it for down. */
  "arrow-up": "M12 19L12 5M6 11L12 5L18 11",
} as const;

export type GlyphName = keyof typeof PATHS;

/** A decorative glyph at the current text size and colour. */
export function glyph(name: GlyphName, className?: string): ReactElement {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      width="1em"
      height="1em"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      focusable="false"
      aria-hidden
      className={className}
    >
      <path d={PATHS[name]} />
    </svg>
  );
}
