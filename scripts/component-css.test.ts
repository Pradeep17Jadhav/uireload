/** Which stylesheets a component needs, and the tokens of a shadow root. */

import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import {
  hostTokens,
  missingAnimations,
  ownClasses,
  stylesPerComponent,
  withDirectionFallback,
  withHostSchemes,
} from "./component-css.mjs";

describe("stylesPerComponent", () => {
  let src = "";
  beforeEach(() => void (src = mkdtempSync(join(tmpdir(), "uireload-css-"))));
  afterEach(() => rmSync(src, { recursive: true, force: true }));

  const write = (files: Record<string, string>) => {
    for (const [path, text] of Object.entries(files)) {
      const file = join(src, path);
      mkdirSync(dirname(file), { recursive: true });
      writeFileSync(file, text);
    }
  };
  const component = (name: string, code: string, css?: string) =>
    write({
      [`components/${name}/index.ts`]: `export * from "./${name}";`,
      [`components/${name}/${name}.tsx`]: code,
      ...(css === undefined ? {} : { [`components/${name}/${name}.css`]: css }),
    });

  it("takes a component that another one draws, and what that one draws", () => {
    component("icon-button", 'import { Button } from "../button";', ".uir-icon-button {}");
    component("button", 'import { Spinner } from "../spinner";\nc("uir-button")', ".uir-button {}");
    component("spinner", 'c("uir-spinner")', ".uir-spinner {}");

    expect(stylesPerComponent(src).get("icon-button")).toEqual(["button", "spinner"]);
  });

  it("leaves out an import that is only types", () => {
    component(
      "a",
      'import type { B } from "../b";\nimport { type C } from "../b";\nc("uir-a")',
      ""
    );
    component("b", 'c("uir-b")', ".uir-b {}");

    expect(stylesPerComponent(src).get("a")).toEqual([]);
  });

  it("follows a name that a list passes on as another one", () => {
    component("menu", 'c("uir-menu")', ".uir-menu {}");
    component("box", 'import { List as Items } from "../../internal";', undefined);
    write({
      "internal/index.ts": 'export { Menu as List } from "./panel";',
      "internal/panel.tsx": 'c("uir-menu")',
    });

    expect(stylesPerComponent(src).get("box")).toEqual(["menu"]);
  });

  it("finds the styles of shared code by the class", () => {
    component("calendar", 'c("uir-calendar")', ".uir-calendar {} .uir-calendar__day {}");
    component("date-field", 'import { Panel } from "../../internal";', undefined);
    component("box", 'import { join } from "../../internal";\n// like uir-calendar', undefined);
    write({
      "internal/index.ts":
        'export { Panel } from "./panel";\nexport { join, type Words } from "./join";',
      "internal/panel.tsx": 'c("uir-calendar__day")',
      "internal/join.ts": "",
    });

    const styles = stylesPerComponent(src);
    expect(styles.get("date-field")).toEqual(["calendar"]);
    expect(styles.get("box")).toEqual([]);
  });
});

describe("withHostSchemes", () => {
  const both = (css: string) => withHostSchemes(css).replace(/\s+/g, " ");

  it("asks the host of a shadow root as well, at the same weight", () => {
    expect(both('[data-uir-scheme="dark"] .uir-a { top: 0 }')).toBe(
      '[data-uir-scheme="dark"] .uir-a, :host(:where([data-uir-scheme="dark"])) .uir-a { top: 0 }'
    );
    expect(both(':where([data-uir-scheme="dark"]) .uir-a { top: 0 }')).toBe(
      ':where([data-uir-scheme="dark"]) .uir-a, :where(:host([data-uir-scheme="dark"])) .uir-a { top: 0 }'
    );
  });

  it("leaves the tokens of a scheme alone, which are in shadow.css", () => {
    const tokens = '[data-uir-scheme="dark"] { --uir-a: 1 }';
    expect(withHostSchemes(tokens)).toBe(tokens);
  });
});

describe("ownClasses", () => {
  it("leaves out a class that is only restyled", () => {
    const own = ownClasses(".uir-a, .uir-a__b:hover {} .uir-a .uir-c {} .uir-d.uir-a {}");

    expect([...own]).toEqual(["uir-a", "uir-a__b"]);
  });
});

describe("missingAnimations", () => {
  it("names an animation without its keyframes", () => {
    const css = "@keyframes uir-in {} .a { animation: uir-in 1s } .b { animation-name: uir-out }";

    expect(missingAnimations(css)).toEqual(["uir-out"]);
  });

  it("does not take a token for an animation", () => {
    expect(missingAnimations(".a { animation: none var(--uir-duration) }")).toEqual([]);
  });
});

describe("hostTokens", () => {
  const onHost = (css: string) => hostTokens(css).replace(/\s+/g, " ");

  it("sets the tokens of the root on the host", () => {
    expect(onHost(':root, [data-uir-scheme="light"] { --uir-a: 1 }')).toBe(":host { --uir-a: 1 }");
  });

  it("keeps every scheme as light as the host alone, so that a theme that comes later wins", () => {
    expect(onHost('[data-uir-scheme="dark"] { --uir-a: 2 }')).toBe(
      ':host(:where([data-uir-scheme="dark"])) { --uir-a: 2 }'
    );
    expect(onHost(":root:where(:not([data-uir-scheme])) { --uir-a: 2 }")).toBe(
      ":host(:where(:not([data-uir-scheme]))) { --uir-a: 2 }"
    );
  });

  it("leaves out everything else", () => {
    expect(onHost("@layer a { .uir-b { color: red } } @keyframes uir-c { from { top: 0 } }")).toBe(
      ""
    );
  });
});

describe("withDirectionFallback", () => {
  it("writes a rule again for a browser without `:dir()`, right after its own", () => {
    const css = withDirectionFallback(
      "@layer a { .uir-x:dir(rtl)::after { left: 0; } .uir-y:dir(ltr) svg { top: 0; } }"
    );
    expect(css).toContain(
      '@supports not selector(:dir(rtl)) { .uir-x:is([dir="rtl"], [dir="rtl"] *)::after { left: 0; } }'
    );
    expect(css).toContain('.uir-y:not([dir="rtl"], [dir="rtl"] *) svg { top: 0; }');
    expect(css.indexOf("left: 0", css.indexOf("@supports"))).toBeLessThan(css.indexOf(".uir-y"));
  });

  it("leaves everything else as it is", () => {
    expect(withDirectionFallback(".uir-x { top: 0 }")).toBe(".uir-x { top: 0 }");
  });
});
