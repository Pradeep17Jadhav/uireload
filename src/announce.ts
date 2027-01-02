/**
 * Says something to screen readers, from anywhere.
 *
 * A live region only works if it is in a place that the screen reader is looking at. While a modal dialog is
 * open that is the dialog and nothing else, so a region at the end of the page is silent just when a dialog
 * has something to say. This finds the right place for each message.
 */

import { documentOf, isElement } from "./internal/dom";
import { topModalNode } from "./internal/layers";

/** Settings of one announcement. */
export interface AnnounceOptions {
  /** Interrupts what is being read. Only for something that cannot wait, such as a lost connection. @default false */
  urgent?: boolean | undefined;
  /**
   * Where the text is put, for an app in a shadow root or an iframe: the `container` of its
   * `UIReloadConfigProvider`. The components do this by themselves. The end of the page by default.
   */
  container?: Element | DocumentFragment | null | undefined;
}

/** A new region has to be known to the screen reader before its text arrives, or the text is not read. */
const SETTLE = 100;
/** Long enough to be read, and short enough that nobody comes across it afterwards. */
const KEPT = 5000;

/** What `uir-visually-hidden` does. */
const HIDDEN = {
  position: "absolute",
  inlineSize: "1px",
  blockSize: "1px",
  margin: "-1px",
  overflow: "hidden",
  clipPath: "inset(50%)",
  whiteSpace: "nowrap",
} as const;

/** The live region of a host, made on first use. */
function regionIn(host: Element | DocumentFragment, urgent: boolean): HTMLElement {
  const politeness = urgent ? "assertive" : "polite";
  for (const child of host.children) {
    if (isElement(child) && (child as HTMLElement).dataset["uirAnnouncer"] === politeness)
      return child as HTMLElement;
  }
  const region = documentOf(host).createElement("div");
  region.className = "uir-visually-hidden";
  /* By hand too: an app in a shadow root has its styles in there, and this may be in the page around it. */
  Object.assign(region.style, HIDDEN);
  region.dataset["uirAnnouncer"] = politeness;
  region.setAttribute("aria-live", politeness);
  region.setAttribute("aria-relevant", "additions");
  host.append(region);
  return region;
}

/**
 * Has a screen reader say `text`. Nothing is shown.
 *
 * **Use when** something changed that a sighted person sees and nobody else would notice: results that were
 * filtered, a row that moved, a draft that was saved.
 *
 * **Use instead:** `toast` or `Alert` when everyone should be told, `helperText` for what is wrong with a
 * field.
 *
 * **Note:** It works inside an open `Dialog` or modal `Drawer` too. On a server it does nothing.
 *
 * @example
 * ```tsx
 * import { announce, Button } from "uireload";
 *
 * <Button onClick={() => announce("Draft saved")}>Save draft</Button>;
 * ```
 */
export function announce(text: string, { urgent = false, container }: AnnounceOptions = {}): void {
  if (typeof document === "undefined" || text.trim() === "") return;
  const host = topModalNode() ?? container ?? document.querySelector("body");
  if (host === null) return;
  const region = regionIn(host, urgent);
  /* Each message is an element of its own, so the same words twice are read twice. */
  setTimeout(() => {
    const message = region.ownerDocument.createElement("div");
    message.textContent = text;
    region.append(message);
    setTimeout(() => message.remove(), KEPT);
  }, SETTLE);
}
