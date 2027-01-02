/**
 * The styles of single components, `uireload/components/<name>/styles.css`.
 *
 * Nothing in a component's source imports its styles, so the build works out which ones it needs. This draws
 * every story and looks for a class with styles that the component's own stylesheet does not bring.
 */

import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { act } from "@testing-library/react";
import { createRoot, type Root } from "react-dom/client";
import { describe, expect, it, vi } from "vitest";

import { ownClasses, stylesPerComponent } from "../scripts/component-css.mjs";
import { STORIES } from "./story-list";

const SRC = join(process.cwd(), "src");
const STYLES = stylesPerComponent(SRC);

/** Folder names by the class that they style. */
const OWNERS = new Map<string, Set<string>>();
for (const name of STYLES.keys()) {
  const file = join(SRC, "components", name, `${name}.css`);
  if (!existsSync(file)) continue;
  for (const own of ownClasses(readFileSync(file, "utf8"))) {
    OWNERS.set(own, (OWNERS.get(own) ?? new Set()).add(name));
  }
}

/** The components that a component's examples import, which an app would import the styles of as well. */
const importedBy = (component: string) => {
  const file = join(SRC, "components", component, `${component}.stories.tsx`);
  const code = existsSync(file) ? readFileSync(file, "utf8") : "";
  return [...code.matchAll(/uireload\/components\/([\w-]+)"/g)].map((match) => match[1] ?? "");
};

describe("the styles of one component", () => {
  it.each([...new Set(STORIES.map((story) => story.component))])(
    "%s brings everything it draws",
    async (component) => {
      const quiet = vi.spyOn(console, "error").mockImplementation(() => undefined);
      const brought = new Set(
        [component, ...importedBy(component)].flatMap((name) => STYLES.get(name) ?? [])
      );
      const missing = new Set<string>();

      for (const story of STORIES.filter((one) => one.component === component)) {
        const host = document.body.appendChild(document.createElement("div"));
        let root: Root | undefined;
        await act(async () => {
          root = createRoot(host);
          root.render(story.element());
          await Promise.resolve();
        });
        // The body rather than the host, because surfaces are drawn there.
        for (const element of document.querySelectorAll('body [class*="uir-"]')) {
          for (const name of element.classList) {
            // The one rule of `Icon` is for its wrapper. An icon by itself is in the base styles.
            if (name === "uir-icon" && !element.hasAttribute("data-variant")) continue;
            const owners = [...(OWNERS.get(name) ?? [])];
            if (owners.length > 0 && !owners.some((owner) => brought.has(owner))) {
              missing.add(`${name} (${owners.join(" or ")})`);
            }
          }
        }
        act(() => root?.unmount());
        host.remove();
      }
      quiet.mockRestore();

      expect([...missing], `imports in stories: ${importedBy(component).join(", ")}`).toEqual([]);
    }
  );
});
