// @vitest-environment node
/** The build fails when a component lacks styles. */

import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { stylesPerComponent } from "./component-css.mjs";
import { missingClasses } from "./missing-classes.mjs";

describe("missingClasses", () => {
  let src = "";
  beforeEach(() => void (src = mkdtempSync(join(tmpdir(), "uireload-css-"))));
  afterEach(() => rmSync(src, { recursive: true, force: true }));

  it("names what the component is made of and its styles do not bring, also when it is drawn later", () => {
    for (const [name, code] of [
      ["menu", 'export const Menu = () => "uir-menu";'],
      /* No import that `stylesPerComponent` could read. */
      ["box", 'export const open = () => import("../menu");\nexport const a = "uir-box";'],
      ["list", 'export const List = "uir-list uir-list__hook";'],
    ] as const) {
      const dir = join(src, "components", name);
      mkdirSync(dir, { recursive: true });
      writeFileSync(join(dir, "index.ts"), code);
      writeFileSync(join(dir, `${name}.css`), `.uir-${name} {}`);
    }
    const styles = stylesPerComponent(src);
    expect(styles.get("box")).toEqual(["box"]);

    expect([...missingClasses(src, styles)]).toEqual([["box", ["uir-menu (menu)"]]]);
    expect(missingClasses(src, new Map([...styles, ["box", ["box", "menu"]]])).size).toBe(0);
  });
});
