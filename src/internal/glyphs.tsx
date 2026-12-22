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
  close: "M7 7L17 17M17 7L7 17",
  plus: "M12 5.5L12 18.5M5.5 12L18.5 12",
  minus: "M5.5 12L18.5 12",
  more: "M5.5 12L5.51 12M12 12L12.01 12M18.5 12L18.51 12",
  "chevron-down": "M7 10L12 15L17 10",
  "chevron-end": "M9.5 6.5L15 12L9.5 17.5",
  "sidebar-toggle": "M4 5.5L20 5.5L20 18.5L4 18.5L4 5.5M9.5 5.5L9.5 18.5",
  calendar:
    "M6.4 5.4L17.6 5.4A2.5 2.5 0 0 1 20.1 7.9L20.1 17.6A2.5 2.5 0 0 1 17.6 20.1L6.4 20.1A2.5 2.5 0 0 1 3.9 17.6L3.9 7.9A2.5 2.5 0 0 1 6.4 5.4M3.9 10L20.1 10M8 3.5L8 7M16 3.5L16 7",
  upload:
    "M12 15.5L12 4.5M7 9L12 4.5L17 9M4.5 15L4.5 17.5A2 2 0 0 0 6.5 19.5L17.5 19.5A2 2 0 0 0 19.5 17.5L19.5 15",
  file: "M13.5 3.5L7 3.5A2 2 0 0 0 5 5.5L5 18.5A2 2 0 0 0 7 20.5L17 20.5A2 2 0 0 0 19 18.5L19 9L13.5 3.5L13.5 9L19 9",
  retry: "M19.5 12A7.5 7.5 0 1 1 17.3 6.7L19.5 9M19.5 4.5L19.5 9L15 9",
  /** The rest have the shapes of the icon set, in one path. */
  clock: "M3 12a9 9 0 1 0 18 0a9 9 0 1 0 -18 0ZM12 7L12 12L15.5 14",
  sun: "M8 12a4 4 0 1 0 8 0a4 4 0 1 0 -8 0ZM19 12L21.5 12M16.95 16.95L18.72 18.72M12 19L12 21.5M7.05 16.95L5.28 18.72M5 12L2.5 12M7.05 7.05L5.28 5.28M12 5L12 2.5M16.95 7.05L18.72 5.28",
  moon: "M20 14.5A8.5 8.5 0 1 1 9.5 4a6.8 6.8 0 0 0 10.5 10.5Z",
  computer:
    "M5 4h14a2 2 0 0 1 2 2v8a2 2 0 0 1 -2 2h-14a2 2 0 0 1 -2 -2v-8a2 2 0 0 1 2 -2ZM12 16L12 20M8 20L16 20",
  contrast:
    "M3.5 12a8.5 8.5 0 1 0 17 0a8.5 8.5 0 1 0 -17 0ZM12 3.5L12 20.5M12 8L19.5 8M12 12L20.5 12M12 16L19.5 16",
  play: "M7 4.5L19 12L7 19.5Z",
  pause: "M8 5.5L8 18.5M16 5.5L16 18.5",
  "sign-out":
    "M10 4H6.5A2.5 2.5 0 0 0 4 6.5v11A2.5 2.5 0 0 0 6.5 20H10M10 12L20 12M16 8L20 12L16 16",
  star: "M12 3.2L14.47 9.2L20.94 9.7L15.99 13.9L17.53 20.2L12 16.8L6.47 20.2L8.01 13.9L3.06 9.7L9.53 9.2Z",
  dropper: "M13.5 7L17 10.5M15.8 4.7a2.4 2.4 0 0 1 3.5 3.5L9 18.5L4.5 19.5L5.5 15Z",
  menu: "M4 7L20 7M4 12L20 12M4 17L20 17",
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
