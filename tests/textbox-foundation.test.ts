/**
 * Structural guards for the focus ring.
 *
 * These exist because of a real bug that every behavioural test missed: the ring was
 * drawn on the `<input>`, whose box *is* the text — `.uir-textbox__input` has `padding: 0`
 * — so on an `md` field it traced 181x26 inside a 207x40 control, with the ring's inner
 * edge 1px inside the value rather than around it. Only a rendered page could show that.
 *
 * jsdom has no layout and no cascade, so neither the ring's geometry nor its `:has()`
 * support can be asserted here. What can be asserted is the contract that decides both:
 * which element draws the ring, that the offset pushes it *outside* the control, and that
 * the input's own ring is suppressed only where that replacement actually applies.
 *
 * Appearance is still verified by eye in Storybook across all three schemes.
 */

import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

/**
 * The stylesheet with comments removed.
 *
 * The comments name the very constructs these tests forbid — `outline: none`,
 * `:focus-visible`, `:focus-within` and the negative offset are all discussed at length
 * while explaining what they are for — so scanning the raw text would match the
 * explanation instead of the code. Comments are not CSS.
 *
 * Same failure mode as `tests/button-foundation.test.ts`, which hit it too.
 */
const css = readFileSync(join(process.cwd(), "src/components/textbox/textbox.css"), "utf8").replace(
  /\/\*[\s\S]*?\*\//g,
  ""
);

/** The declaration body of the rule whose selector contains `selector`. */
function ruleFor(selector: string): string {
  const start = css.indexOf(selector);
  expect(start, `no rule matching ${selector}`).toBeGreaterThan(-1);

  const open = css.indexOf("{", start);
  const close = css.indexOf("}", open);

  return css.slice(open + 1, close);
}

/**
 * Every rule whose selector mentions `selector`, as `{ selector, body }`.
 *
 * Walks the stylesheet by brace position rather than by line, because the selectors here span several lines
 * and some contain `:is(...)` with commas inside them - so a line-based or naive comma split would cut a
 * single rule into fragments that match nothing.
 */
function rulesMentioning(selector: string): { selector: string; body: string }[] {
  const found: { selector: string; body: string }[] = [];

  let cursor = css.indexOf("@layer");
  while (cursor !== -1) {
    const open = css.indexOf("{", cursor);
    if (open === -1) break;
    const close = css.indexOf("}", open);
    if (close === -1) break;

    const selectorText = css.slice(cursor, open).trim();
    if (selectorText.includes(selector)) {
      found.push({ selector: selectorText, body: css.slice(open + 1, close) });
    }

    cursor = close + 1;
  }

  return found;
}

const CONTROL_RING = ".uir-textbox__control:has(.uir-textbox__input:focus-visible)";

describe("where the ring is drawn", () => {
  it("draws it on the control, not on the input", () => {
    // The input's box is the line box, so a ring on it is a ring on the text. The control
    // is the element whose border box is the field, so that is where the ring belongs.
    expect(ruleFor(CONTROL_RING)).toMatch(
      /outline:\s*var\(--uir-focus-ring-width\) solid var\(--uir-textbox-ring\)/
    );
    expect(css).not.toMatch(/\.uir-textbox__input:focus-visible\s*\{\s*outline:\s*var\(/);
  });

  it("keys the focus ring off :focus-visible inside :has()", () => {
    /*
     * The whole reason for `:has()` over the more obvious `:focus-within`: a mouse click
     * satisfies `:focus-within` and would put a ring on the control, which
     * `docs/accessibility.md` rule 4 rules out. Verified in a browser on a mouse-clicked
     * button: `:has(button:focus-visible)` is false, `:has(button:focus-within)` is true.
     */
    expect(css).toContain(":has(.uir-textbox__input:focus-visible)");
    expect(css).not.toMatch(/uir-textbox__control:has\([^)]*:focus-within/);
  });

  it("lets no :focus-within rule draw an outline on the control", () => {
    /*
     * The invariant this file exists to protect, stated as the thing it actually is.
     *
     * The previous form of this test banned the *string* `uir-textbox__control:focus-within` outright,
     * which is a proxy for "no mouse click may produce a focus ring" rather than the thing itself. The
     * floating label legitimately needs `:focus-within` - a label that stayed at its resting position while
     * the field was focused would leave an empty field looking like a filled one - and a blanket string ban
     * cannot tell that apart from a ring appearing on click.
     *
     * So the rule is asserted on the declaration instead of on the selector: whatever `:focus-within`
     * matches, it may not declare an outline. That is narrower than the old ban in spelling and stricter in
     * substance, because it also catches `:focus-within` reaching the ring by a longer route.
     */
    const focusWithin = rulesMentioning(":focus-within");

    expect(focusWithin.length).toBeGreaterThan(0);
    for (const rule of focusWithin) {
      expect(rule.body, `${rule.selector} declares an outline`).not.toMatch(/outline\s*:/);
    }
  });

  it("floats the label on :focus-within, and only the label", () => {
    /*
     * Pinned rather than merely permitted. If someone later "fixes" the label to use `:focus-visible` and
     * the field is clicked with a mouse, the label will stay put and the change will pass every test that
     * only checks the ring - so the intent is asserted explicitly.
     */
    const labelRules = rulesMentioning(":focus-within").filter((rule) =>
      rule.selector.includes(".uir-textbox__label")
    );

    expect(labelRules.length).toBeGreaterThan(0);
    for (const rule of labelRules) {
      expect(rule.selector, "the label must float on click, not only on keyboard focus").toContain(
        ":focus-within"
      );
    }
  });

  it("offsets the ring outwards, so there is a gap between ring and border", () => {
    // A negative offset is what put the ring inside the border and against the text.
    // The library-wide positive offset is what `Button` and `Switch` already use, and is
    // what makes a field and a button in one row agree.
    const rule = ruleFor(CONTROL_RING);

    expect(rule).toMatch(/outline-offset:\s*var\(--uir-focus-ring-offset\)/);
    expect(rule).not.toMatch(/outline-offset:\s*calc\(-1/);
  });

  it("takes the ring colour from the tone's ring role", () => {
    // `--uir-textbox-ring` is the only role in the focus path, so `invalid` overriding
    // the tone (textbox.css) has to reach the ring as well as the border.
    expect(ruleFor(CONTROL_RING)).toContain("var(--uir-textbox-ring)");
    expect(css).toMatch(/--uir-textbox-ring:\s*var\(--uir-danger\)/);
  });

  it("uses Highlight in forced-colors mode, on the control", () => {
    expect(css).toMatch(/forced-colors: active[\s\S]*?outline-color:\s*Highlight/);
    expect(ruleFor(CONTROL_RING)).not.toMatch(/forced-colors/);
  });

  it("takes the floating label to Canvas in forced-colors mode, with the control", () => {
    /*
     * Source-level, because it cannot be checked any other way here: `forced-colors: active` needs an OS
     * setting, so no amount of driving this browser will reproduce it.
     *
     * The failure it guards is specific. The control becomes `Canvas` under forced colours, and an
     * integrated label that kept `--uir-surface` would then be a near-white patch straddling the border in a
     * dark high-contrast theme - reintroducing through the one query that replaces both colours the notch
     * was matched against. Asserted by extracting the block rather than by a loose `toMatch`, so the rule
     * has to actually be inside `forced-colors` and not merely somewhere in the file.
     */
    /*
     * The block is taken up to its own closing brace, which sits at two spaces of indentation because the
     * `@layer` wraps it. A lazy match to four spaces would stop at the end of the *first nested rule* and
     * silently never see the label - which is exactly the shape of assertion that passes for the wrong
     * reason, so the indent level is the load-bearing part of the pattern.
     */
    const block = /@media \(forced-colors: active\) \{([\s\S]*?)\n {2}\}/.exec(css);

    expect(block, "no forced-colors block found").not.toBeNull();
    expect(block?.[1]).toMatch(/\.uir-textbox__label\s*\{[^}]*background-color:\s*Canvas/);
    // The control's own surface, so the two are the same colour and the border stays hidden.
    expect(block?.[1]).toMatch(/\.uir-textbox__control\s*\{[^}]*background-color:\s*Canvas/);
  });
});

describe("the suppressed input ring", () => {
  it("is gated on the same capability the replacement needs", () => {
    /*
     * The load-bearing detail. An engine that cannot parse `:has(:focus-visible)` drops
     * the rule that draws the control's ring, so without this gate it would also drop
     * the suppression and the field would have no focus indicator at all.
     */
    expect(css).toMatch(
      /@supports selector\(:has\(:focus-visible\)\)\s*\{\s*\.uir-textbox__input:focus-visible\s*\{\s*outline:\s*none/
    );
  });

  it("is the only outline suppression in the component, bar the notched outline's", () => {
    // `outline: none` anywhere else would be a bare removal with no replacement, which is
    // the accessibility failure this library does not ship.
    //
    // The one other is the outlined variant with a floating label. There the keyboard outline would
    // be drawn across the label's gap, so it is off, and the focus halo of `FloatingNotch` takes its
    // place: the same focus indication, drawn so that it leaves the gap. See
    // `.uir-textbox[data-variant="outlined"] .uir-textbox__control[data-floating-notch]`.
    const suppressions = [...css.matchAll(/outline:\s*none/g)];

    expect(suppressions).toHaveLength(2);
    expect(css).toMatch(/\[data-floating-notch\]\s*\{[^}]*outline:\s*none/);
  });

  it("still focuses visibly: the gate cannot resolve to neither ring", () => {
    // Structural form of the guarantee: inside the gate the input's ring is off and the
    // control's ring selector exists; outside it the input keeps its base-layer outline.
    const gate = /@supports selector\(:has\(:focus-visible\)\)\s*\{([\s\S]*?)\n\s*\}/.exec(css);

    expect(gate?.[1]).toContain(".uir-textbox__input:focus-visible");
    expect(gate?.[1]).toContain("outline: none");
    // Nothing in this component re-declares the input's outline outside the gate.
    expect(css).not.toMatch(/\.uir-textbox__input:focus-visible\s*\{[^}]*outline:\s*var\(/);
  });
});

describe("focus stays keyboard-only", () => {
  it("never uses a bare :focus or :focus-within for the ring", () => {
    expect(css).not.toMatch(/\.uir-textbox__control:focus\s*[,{]/);
    expect(css).not.toMatch(/\.uir-textbox__input:focus\s*[,{]/);
  });
});

describe("the placeholder of a floating variant", () => {
  it("is hidden only while there is a label it could print over", () => {
    const hidden =
      /([^{}]*)\{\s*color:\s*transparent;?\s*\}/.exec(
        css.slice(css.indexOf(".uir-textbox__input::placeholder"))
      )?.[1] ?? "";

    expect(hidden).toContain("::placeholder");
    expect(hidden).toContain(":has(.uir-textbox__label)");
  });
});
