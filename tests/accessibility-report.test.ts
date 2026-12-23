/** The accessibility report says what the tests do, so it has to follow them. */

import { readFileSync } from "node:fs";
import { describe, expect, it, vi } from "vitest";

import { build, collect, REPORT, testsIn } from "../scripts/accessibility-report.mjs";
import { STORIES } from "./story-list";

vi.setConfig({ testTimeout: 30_000 });

describe("the accessibility report", () => {
  it("is up to date (run `npm run a11y:report` when it is not)", async () => {
    expect(readFileSync(REPORT, "utf8").replace(/\r\n/g, "\n")).toBe(await build());
  });

  it("counts the examples that axe checks", () => {
    for (const { name, examples } of collect()) {
      expect(examples, name).toBe(STORIES.filter((story) => story.component === name).length);
    }
  });

  it("leaves out tests that do not run", () => {
    const found = testsIn(
      `it("a", () => {}); it.skip("b", () => {}); it.todo("c"); it.each([1])("d %s", () => {});`
    );
    expect(found.map(({ title }) => title as string)).toEqual(["a", "d %s"]);
  });
});
