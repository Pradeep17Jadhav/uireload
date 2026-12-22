/** Whether an optional slot has anything to render, so an empty one leaves no element behind. */
export function isRenderable(node: unknown): boolean {
  return node !== undefined && node !== null && node !== false && node !== "";
}
