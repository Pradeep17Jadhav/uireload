/** The text under a field that has a `status`: an icon, the status in words, and the helper text. */

import type { ReactNode } from "react";
import type { FieldStatus } from "../foundations";
import { isRenderable } from "./renderable";
import { statusGlyph } from "./status-icon";
import type { Translate } from "./translate";

/**
 * Colour alone says nothing to many people, so a status always has a shape and a word too. The word is for
 * screen readers when there is helper text, and for everyone when there is none.
 */
export function withStatus(
  status: FieldStatus | undefined,
  helper: ReactNode,
  t: Translate
): ReactNode {
  if (status === undefined) return helper;
  const word = t(`common.${status}`);
  return (
    <>
      {statusGlyph(status, "uir-field-status")}
      {isRenderable(helper) ? (
        <>
          <span className="uir-visually-hidden">{`${word}: `}</span>
          {helper}
        </>
      ) : (
        word
      )}
    </>
  );
}
