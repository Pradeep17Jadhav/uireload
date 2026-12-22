/**
 * A value as part of an element id: anything but letters, digits, `-` and `_` becomes its character code.
 *
 * An id with a space in it breaks `aria-controls` and `aria-labelledby`, which take lists of ids.
 * `CSS.escape` is no help here: Node has no `CSS`, so it throws while rendering on a server.
 */
export function idPart(value: string): string {
  return value.replace(
    /[^a-zA-Z0-9_-]/g,
    (character) => `_${character.charCodeAt(0).toString(16)}`
  );
}
