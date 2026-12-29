/**
 * Every story, hydrated over its server markup and checked with axe.
 *
 * Fails on anything React logs (a hydration mismatch, invalid nesting, a missing key, an unknown
 * prop) and on any axe violation. A new component is covered as soon as it has stories.
 */

import { act } from "@testing-library/react";
import axe from "axe-core";
import { hydrateRoot, type Root } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

import knownViolations from "./known-violations.json";
import { STORIES } from "./story-list";

vi.setConfig({ testTimeout: 60_000 });

/** Rules about a whole page, which a story showing one component several times is not. */
const PAGE_RULES = [
  "region",
  "page-has-heading-one",
  "landmark-one-main",
  "landmark-unique",
  "heading-order",
];

const OPTIONS: axe.RunOptions = {
  rules: Object.fromEntries(
    // jsdom computes no colours. `contrast.test.ts` measures those.
    [...PAGE_RULES, "color-contrast"].map((rule) => [rule, { enabled: false }])
  ),
};

/**
 * Violations that are known, by story. Adding one is a decision: say why in the file, which the
 * accessibility report shows, and record a fault in the component in `docs/roadmap.md`. An entry that no longer happens fails, so none outlives its fix.
 */
const KNOWN: Record<string, { rules: string[]; why: string }> = knownViolations;

describe("in a browser", () => {
  it.each(STORIES.map((story) => [story.component, story.name, story] as const))(
    "%s %s",
    async (component, name, story) => {
      const consoleError = vi.spyOn(console, "error").mockImplementation(() => undefined);
      const html = renderToString(story.element());
      // A page has one `main`, and `AppShell` brings its own.
      const host = document.createElement(html.includes("<main") ? "div" : "main");
      document.body.append(host);
      host.innerHTML = html;

      let root: Root | undefined;
      await act(async () => {
        root = hydrateRoot(host, story.element());
        await Promise.resolve();
      });

      const logged = consoleError.mock.calls.map((call) => call.map(String).join(" "));
      consoleError.mockRestore();

      // The body rather than the host, because surfaces are portalled out of it.
      const { violations } = await axe.run(document.body, OPTIONS);
      act(() => root?.unmount());

      // React always logs what an `ErrorBoundary` catches, and its examples crash on purpose.
      const unexpected = logged.filter(
        (text) =>
          // React 19 names the error, and React 18 the component.
          (component !== "error-boundary" ||
            !/Cannot read the sales of March|error occurred in the <Broken>/.test(text)) &&
          // Only React 18, and only here, where the "server" has a window. `useIsomorphicLayoutEffect`
          // looks for one. On a real server, `stories-server.test.ts` finds nothing logged.
          !text.includes("useLayoutEffect does nothing on the server")
      );
      expect(unexpected, "React logged an error").toEqual([]);

      const known = KNOWN[`${component} ${name}`]?.rules ?? [];
      expect(
        violations.map((violation) => violation.id),
        violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.html).join(" ")}`).join("\n")
      ).toEqual(known);
    }
  );
});
