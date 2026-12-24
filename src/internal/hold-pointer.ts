/**
 * Ties a pointer to an element until it is let go.
 *
 * The element's cursor then stays for the whole drag, also when the hand is ahead of what it moves or
 * has left it. The events still reach a listener on the window. A pointer that is gone by now, and a
 * test DOM without the method, both throw, and the drag works without it.
 */
export function holdPointer(element: Element, pointerId: number): void {
  try {
    element.setPointerCapture(pointerId);
  } catch {
    /* Only the cursor is lost. */
  }
}
