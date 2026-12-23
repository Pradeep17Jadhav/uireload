/** Finding commands. No React here. */

import { foldText } from "../../internal";
import type { CommandItem } from "./command-palette.types";

/** One result: the item, and the items it is inside. */
export interface Found {
  item: CommandItem;
  path: readonly CommandItem[];
}

/** Whether every letter of `needle` is in `text`, in order: "nwin" is in "new invoice". */
function inOrder(text: string, needle: string): boolean {
  let at = 0;
  for (const letter of text) if (letter === needle[at]) at += 1;
  return at === needle.length;
}

/** How well one word fits a text, from 0, not at all, to 5. */
function fit(text: string, word: string): number {
  if (text === word) return 5;
  if (text.startsWith(word)) return 4;
  const at = text.indexOf(word);
  if (at > 0) return /[\s\-_/.]/.test(text[at - 1] ?? "") ? 3 : 2;
  return 0;
}

/** How well an item fits what is searched for. 0 leaves it out. */
export function rank(item: CommandItem, query: string): number {
  const words = foldText(query).split(/\s+/).filter(Boolean);
  if (words.length === 0) return 1;
  const label = foldText(item.label);
  const others = [...(item.keywords ?? []), item.description ?? "", item.group ?? ""].map(foldText);
  let total = 0;
  for (const word of words) {
    const inLabel = fit(label, word) * 2;
    const elsewhere = Math.max(0, ...others.map((text) => fit(text, word)));
    const best = Math.max(inLabel, elsewhere);
    if (best === 0) {
      /* Letters left out, as in "nwin". Only for a longer word, because two letters fit almost anything. */
      const joined = label.replace(/\s+/g, "");
      return words.length === 1 && word.length > 2 && inOrder(joined, word) ? 0.5 : 0;
    }
    total += best;
  }
  return total / words.length + (label.startsWith(foldText(query.trim())) ? 2 : 0);
}

/** Every item, and the ones inside others when `inside` is set. */
export function flatten(
  items: readonly CommandItem[],
  inside: boolean,
  path: readonly CommandItem[] = []
): Found[] {
  return items.flatMap((item) => [
    { item, path },
    ...(inside && item.items !== undefined ? flatten(item.items, true, [...path, item]) : []),
  ]);
}
