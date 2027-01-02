/**
 * The stack of open surfaces, lowest first.
 *
 * Surfaces nest: a `Select` list opens inside a `Dialog`, a `Dialog` opens from a `Menu`. Each one listens
 * on the document, so without an order between them one Escape would close all of them, and a press in the
 * upper surface would count as a press outside the lower one. Only the topmost surface answers Escape, and
 * nothing that happens in a surface above is "outside" to the ones below.
 *
 * Kept in a global registry, like the field context, so the copies of this module bundled into separate
 * CommonJS entry points still share one stack.
 */

import { containsNode } from "./dom";

export interface Layer {
  /** The surface's node, read when it is needed because it mounts after the layer opens. */
  node: () => Element | null;
  /** Whether the surface blocks everything below it. */
  modal: boolean;
  /** Whether a press outside it closes it. Optional, since another copy of the library may add the layer. */
  outsidePress?: boolean;
  /** Whether an Escape pressed at `target` closes it. */
  escape: (target: EventTarget | null) => boolean;
}

const KEY = Symbol.for("uireload.layers");

function stack(): Layer[] {
  const registry = globalThis as unknown as Record<symbol, Layer[] | undefined>;
  return (registry[KEY] ??= []);
}

/** Put a layer on top. Returns the function that takes it off again. */
export function pushLayer(layer: Layer): () => void {
  stack().push(layer);
  return () => {
    const layers = stack();
    const at = layers.indexOf(layer);
    if (at !== -1) layers.splice(at, 1);
  };
}

/** The layers opened after `layer`. */
function layersAbove(layer: Layer): Layer[] {
  const layers = stack();
  const at = layers.indexOf(layer);
  return at === -1 ? [] : layers.slice(at + 1);
}

/** The layers opened after the one whose surface is `node`. */
export function layersAboveNode(node: Element): Layer[] {
  const layer = stack().find((candidate) => candidate.node() === node);
  return layer === undefined ? [] : layersAbove(layer);
}

/**
 * Whether an Escape pressed at `target` belongs to a layer.
 *
 * A layer above that is modal, or that closes on Escape itself, goes first. One that is neither, such as a
 * list whose own field handles the key, is passed over.
 */
export function ownsEscape(layer: Layer, target: EventTarget | null): boolean {
  return (
    layer.escape(target) && !layersAbove(layer).some((above) => above.modal || above.escape(target))
  );
}

/** Whether something that happened at `target` happened in a layer above. */
export function isInLayerAbove(layer: Layer, target: Node): boolean {
  return layersAbove(layer).some((above) => above.modal || containsNode(above.node(), target));
}

/** The surface of the topmost modal layer, which is all of the page that is in use while it is open. */
export function topModalNode(): Element | null {
  const open = stack().filter((layer) => layer.modal && layer.node()?.isConnected === true);
  return open.at(-1)?.node() ?? null;
}
