/** The button that an item is moved by: dragged with a pointer, or moved with the arrow keys. */

import type { ReactElement } from "react";
import { glyph } from "./glyphs";
import type { Translate } from "./translate";

export function DragHandle({
  name,
  t,
  className,
  disabled = false,
}: {
  /** What the item is called. */
  name: string;
  t: Translate;
  className: string;
  disabled?: boolean;
}): ReactElement {
  return (
    <button
      type="button"
      className={className}
      data-uir-handle=""
      aria-label={t("reorder.handle", { item: name })}
      title={t("reorder.handleHelp")}
      disabled={disabled}
    >
      {glyph("grip")}
    </button>
  );
}
