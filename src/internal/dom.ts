/**
 * Questions about the page that have another answer in a shadow root or an iframe.
 *
 * - **Focus:** `document.activeElement` is the host of a shadow root, and never the element inside it.
 * - **Events:** a listener on the document gets the host as the target of whatever happens inside.
 * - **Classes:** an element of an iframe is not an `instanceof` the `Element` of the page around it.
 *
 * Components ask here and not the browser, so that each of them works in all three places.
 * `tests/component-guards.test.ts` holds them to it.
 */

/** The document or shadow root that a node is in. The document of a node that is in neither. */
export function rootOf(node: Node | null | undefined): Document | ShadowRoot {
  if (node === null || node === undefined) return document;
  const root = node.getRootNode();
  return "activeElement" in root
    ? (root as Document | ShadowRoot)
    : (node.ownerDocument ?? (node as Document));
}

/** The document that a node is in, or the page's own. */
export function documentOf(node: Node | null | undefined): Document {
  return node?.ownerDocument ?? document;
}

/** The window that shows a node, which is the one of an iframe for a node in it. */
export function windowOf(node: Node | null | undefined): Window & typeof globalThis {
  return documentOf(node).defaultView ?? window;
}

/**
 * What has the focus, as seen from where `node` is. `null` when that is nothing around it.
 *
 * For a question such as "is the focus in this list", with `contains`.
 */
export function activeElementOf(node: Node | null | undefined): Element | null {
  return rootOf(node).activeElement;
}

/** The element that really has the focus, also inside open shadow roots. To give the focus back to later. */
export function focusedElement(doc: Document = document): Element | null {
  let active = doc.activeElement;
  while (active?.shadowRoot?.activeElement) active = active.shadowRoot.activeElement;
  return active;
}

/** The text that is marked where `node` is. In a shadow root the browser may keep that apart from the page's. */
export function selectionOf(node: Node | null | undefined): Selection | null {
  const root = rootOf(node) as (Document | ShadowRoot) & { getSelection?: () => Selection | null };
  return (root.getSelection?.() ?? documentOf(node).getSelection()) || null;
}

/** Whether nothing has the focus, which is so once the element that had it is gone or hidden. */
export function isFocusLost(node: Node | null | undefined): boolean {
  const doc = documentOf(node);
  return doc.activeElement === null || doc.activeElement === doc.body;
}

/** Where an event started, also in a shadow root. Only while the event is under way. */
export function targetOf(event: Event): EventTarget | null {
  return event.composedPath()[0] ?? event.target;
}

/** The host of a shadow root, and `null` for anything else. By its kind, because a link has a `host` too. */
function hostOf(root: Node | null): Element | null {
  return root?.nodeType === 11 && "host" in root ? (root as ShadowRoot).host : null;
}

/** The element around another one. At the top of a shadow root that is its host. */
export function parentAround(element: Element): Element | null {
  return element.parentElement ?? hostOf(element.parentNode);
}

/** The element that a colour scheme is set on for a place: the host of its shadow root, or its `<html>`. */
export function schemeRootOf(node: Node | null | undefined): Element {
  return hostOf(node?.getRootNode() ?? null) ?? documentOf(node).documentElement;
}

/** `contains`, for a node that may be in a shadow root somewhere inside. */
export function containsNode(
  container: Node | null | undefined,
  node: EventTarget | null | undefined
): boolean {
  if (container === null || container === undefined) return false;
  let at: Node | null = isNode(node) ? node : null;
  while (at !== null) {
    if (container.contains(at)) return true;
    at = hostOf(at.getRootNode());
  }
  return false;
}

/** `closest`, which goes on around the host at the edge of a shadow root. */
export function closestAround(element: Element | null, selector: string): Element | null {
  for (let at = element; at !== null;) {
    const found = at.closest(selector);
    if (found !== null) return found;
    at = hostOf(at.getRootNode());
  }
  return null;
}

/** Whether something is a node, of any window. */
export function isNode(value: unknown): value is Node {
  return typeof value === "object" && value !== null && "nodeType" in value;
}

/** Whether something is an element, of any window. */
export function isElement(value: unknown): value is Element {
  return isNode(value) && value.nodeType === 1;
}

/** Whether something is an element that can be told to take the focus, of any window. */
export function isFocusable(value: unknown): value is HTMLElement {
  return isElement(value) && typeof (value as HTMLElement).focus === "function";
}

/** Whether something is an `<input>`, of any window. */
export function isInput(value: unknown): value is HTMLInputElement {
  return isElement(value) && value.localName === "input";
}
