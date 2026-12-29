import type { Mention, MentionOption, MentionTrigger } from "./mention-field.types";

/** What can be in a text, by the way it is written there: `@Asha Rao`. */
export type KnownMentions = ReadonlyMap<string, { sign: string; option: MentionOption }>;

const isWordPart = (letter: string | undefined): boolean =>
  letter !== undefined && /[\p{L}\p{N}_]/u.test(letter);

/** Every known mention in a text, in order. Of two that start at the same place, the longer one. */
export function findMentions(text: string, known: KnownMentions): Mention[] {
  if (known.size === 0) return [];
  const written = [...known.keys()].sort((a, b) => b.length - a.length);
  const signs = [...new Set([...known.values()].map((entry) => entry.sign))];
  const found: Mention[] = [];
  let at = 0;
  while (at < text.length) {
    const isSign = signs.some((sign) => text.startsWith(sign, at));
    const match =
      isSign && !isWordPart(text[at - 1])
        ? written.find((one) => text.startsWith(one, at) && !isWordPart(text[at + one.length]))
        : undefined;
    const entry = match === undefined ? undefined : known.get(match);
    if (match === undefined || entry === undefined) {
      at += 1;
      continue;
    }
    found.push({ ...entry, start: at, end: at + match.length });
    at += match.length;
  }
  return found;
}

export interface OpenQuery {
  trigger: MentionTrigger;
  /** Where the sign is. */
  start: number;
  /** What was typed after it. */
  text: string;
}

/** The sign being typed after, if the caret is behind one. */
export function findQuery(
  text: string,
  caret: number,
  triggers: readonly MentionTrigger[],
  mentions: readonly Mention[]
): OpenQuery | null {
  const before = text.slice(0, caret);
  let best: OpenQuery | null = null;
  for (const trigger of triggers) {
    const start = before.lastIndexOf(trigger.sign);
    if (start === -1 || isWordPart(before[start - 1])) continue;
    /* A finished mention is not a question any more. */
    if (mentions.some((mention) => mention.start <= start && start < mention.end)) continue;
    const typed = before.slice(start + trigger.sign.length);
    /* A name may have a space in it. More than one, or a line break, and it is a sentence. */
    if (/\n|\s.*\s|^\s/.test(typed)) continue;
    if (best === null || start > best.start) best = { trigger, start, text: typed };
  }
  return best;
}
