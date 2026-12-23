/**
 * The "Motion" toolbar. The library stands still for people whose system asks for less motion, which
 * leaves nothing to see on a page about movement. This answers that question for Storybook alone.
 */

export type Motion = "system" | "full" | "reduced";

const KEY = "uir-storybook-motion";
const QUERY = /\(prefers-reduced-motion:\s*(reduce|no-preference)\)/g;
const originals = new WeakMap<CSSMediaRule, string>();
const systemMatchMedia = typeof window === "undefined" ? undefined : window.matchMedia.bind(window);

export function savedMotion(): Motion {
  try {
    const saved = localStorage.getItem(KEY);
    if (saved === "full" || saved === "reduced") return saved;
  } catch {
    // Storage is blocked. Follow the system.
  }
  return "system";
}

/** The query with the question about motion answered: always true, or never. */
const answered = (query: string, motion: Motion): string =>
  motion === "system"
    ? query
    : query.replace(QUERY, (_, wanted: string) =>
        (wanted === "reduce") === (motion === "reduced") ? "(min-width: 0px)" : "(max-width: 0px)"
      );

function answerRules(rules: CSSRuleList, motion: Motion): void {
  for (const rule of rules) {
    if (rule instanceof CSSMediaRule) {
      const original = originals.get(rule) ?? rule.media.mediaText;
      if (original.includes("prefers-reduced-motion")) {
        originals.set(rule, original);
        const next = answered(original, motion);
        if (rule.media.mediaText !== next) rule.media.mediaText = next;
      }
    }
    if ("cssRules" in rule) answerRules(rule.cssRules as CSSRuleList, motion);
  }
}

export function applyMotion(motion: Motion): void {
  try {
    if (motion === "system") localStorage.removeItem(KEY);
    else localStorage.setItem(KEY, motion);
  } catch {
    // It holds for this page only.
  }
  for (const sheet of document.styleSheets) {
    try {
      answerRules(sheet.cssRules, motion);
    } catch {
      // A stylesheet from elsewhere cannot be read.
    }
  }
  // Some components ask from JavaScript.
  if (systemMatchMedia !== undefined)
    window.matchMedia = (query) => systemMatchMedia(answered(query, motion));
}
