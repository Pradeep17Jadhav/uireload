// @vitest-environment node

/**
 * Every story, rendered on a server.
 *
 * Runs in Node with no `window`, `document` or `CSS`, so a component that reads one of them while
 * rendering throws here. `TabBar` and `RadioGroup` both did, and no test in jsdom could show it.
 */

import { renderToString } from "react-dom/server";
import { beforeAll, describe, expect, it, vi } from "vitest";

import { STORIES } from "./story-list";

describe("on a server", () => {
  // A test helper adds this to every environment. Node itself has none.
  beforeAll(() => void vi.stubGlobal("CSS", undefined));

  it("has no browser to lean on", () => {
    expect(typeof window).toBe("undefined");
    expect(typeof CSS).toBe("undefined");
  });

  it.each(STORIES.map((story) => [story.component, story.name, story] as const))(
    "%s %s",
    (_component, _name, story) => {
      expect(() => renderToString(story.element())).not.toThrow();
    }
  );
});
