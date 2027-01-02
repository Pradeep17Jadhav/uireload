import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const css = readFileSync(join(__dirname, "../src/internal/floating-notch.css"), "utf8");

/**
 * jsdom has no layout, so this pins the sum. A fieldset draws its top border through the middle of its
 * legend. The halo is thicker than the outline, so each has to take off half of its own border: with the
 * same offset for both, the halo stood 1px above the outline on the top edge and nowhere else.
 */
describe("the outline and the focus halo of a floating label", () => {
  it("start half their own border lower, so they meet on the top edge as on the others", () => {
    expect(css).toMatch(
      /inset-block-start:\s*calc\(var\(--_line\) \/ 2 - var\(--_lift\) - var\(--_reach\)\)/
    );
    const halo = /\.uir-floating-notch__halo \{([^}]*)\}/.exec(css)?.[1] ?? "";
    expect(halo).toContain("--_line: var(--uir-focus-halo-width)");
    expect(halo).toContain("border: var(--_line) solid");
    expect(halo).not.toContain("inset-block-start");
  });

  it("follows the edge of a host that has a border of its own", () => {
    const edge = "--uir-floating-notch-edge: var(--uir-control-border-width)";
    for (const name of ["textbox", "combobox"]) {
      const host = readFileSync(join(__dirname, `../src/components/${name}/${name}.css`), "utf8");
      expect(host, name).toContain(edge);
    }
    /* All other fields share these rules. */
    expect(/\.uir-floating-field > \[data-floating-notch\] \{([^}]*)\}/.exec(css)?.[1]).toContain(
      edge
    );
  });

  it("shows the focus of a read-only field, which takes the focus and draws no ring itself", () => {
    const halo =
      /\n {2}([^{}]*)\s*\{\s*display: block;/.exec(css.slice(css.indexOf("/* Focus")))?.[1] ?? "";
    const host = document.body.appendChild(document.createElement("div"));
    host.setAttribute("data-floating-notch", "");
    host.setAttribute("data-notch-inert", "");
    host.innerHTML = '<input readonly /><i class="uir-floating-notch__halo"></i>';
    const selector = halo.replace(/\/\*[\s\S]*?\*\//g, "").replace(/:focus-visible/g, ":focus");
    expect(document.querySelector(selector)).toBeNull();
    host.querySelector("input")?.focus();
    expect(document.querySelector(selector)).not.toBeNull();
    host.remove();
  });
});
