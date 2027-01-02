/**
 * Which stylesheets a component needs, and the tokens for a shadow root. Used by `bundle-css.mjs`.
 *
 * A component's TypeScript never imports its CSS, so nothing in the source says that `Select` needs the styles
 * of `Popover`. Two things together do:
 *
 * 1. **Imports.** What a component imports it may draw, and it needs the styles for that.
 * 2. **Class names.** Shared code such as `src/internal/calendar-panel.tsx` uses the classes of `Calendar`
 *    without importing it. The file that styles a class is found by the class.
 */

import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import postcss from "postcss";

/** A component has one file at most, so a class found here can be looked up by its folder. */
export const CLASS = /uir-[a-z0-9]+(?:-[a-z0-9]+)*(?:__[a-z0-9]+(?:-[a-z0-9]+)*)?/g;

/** The part of a class before its part name: `uir-list` of `uir-list__item`. @param {string} name */
const blockOf = (name) => name.split("__")[0] ?? name;

/** A source without comments, where a class may be named and not used. @param {string} code */
const withoutComments = (code) =>
  code.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");

/** What is there at runtime of an import or a re-export: its names, and where from. Types are gone by then. */
const IMPORTS = /^\s*(?:import|export)\s+(?!type\b)(?:([^;"']*?)\sfrom\s+)?["'](\.[^"']+)["']/gm;

/**
 * @typedef {{ theirs: string, ours: string }} Name What the other file calls something, and what this one does.
 * @typedef {{ path: string, names: Name[] | undefined }} Import
 */

/**
 * The names in `{ a, type B, c as d }`. `undefined` when it may be all of them.
 *
 * @param {string | undefined} clause
 * @returns {Name[] | undefined}
 */
function namesIn(clause) {
  const list = /^\{([^}]*)\}$/.exec((clause ?? "").trim())?.[1];
  return list
    ?.split(",")
    .map((name) => name.trim())
    .filter((name) => name !== "" && !name.startsWith("type "))
    .map((name) => {
      const [theirs = name, ours = theirs] = name.split(/\s+as\s+/);
      return { theirs, ours };
    });
}

/** @param {string} from @param {string} specifier */
function resolveSource(from, specifier) {
  const path = resolve(dirname(from), specifier);
  for (const end of ["", ".ts", ".tsx", "/index.ts", "/index.tsx"]) {
    const file = `${path}${end}`;
    if (existsSync(file) && statSync(file).isFile()) return file;
  }
  return undefined;
}

/**
 * The classes that a stylesheet styles for itself, rather than restyling inside or together with its own.
 *
 * @param {string} css
 * @returns {Set<string>}
 */
export function ownClasses(css) {
  const own = new Set();
  postcss.parse(css).walkRules((rule) => {
    for (const selector of rule.selectors) {
      const first = selector.trim().split(/[\s>+~]/)[0] ?? "";
      const classes = [...first.matchAll(/\.(uir-[\w-]+)/g)].map((match) => match[1] ?? "");
      if (new Set(classes.map(blockOf)).size !== 1) continue;
      for (const name of classes) own.add(name);
    }
  });
  return own;
}

/**
 * The components whose stylesheets style a class.
 *
 * @param {string} dir The folder of the components.
 * @param {string[]} names
 * @returns {Map<string, Set<string>>}
 */
export function ownersIn(dir, names) {
  const owners = new Map();
  for (const name of names) {
    const file = join(dir, name, `${name}.css`);
    if (!existsSync(file)) continue;
    for (const own of ownClasses(readFileSync(file, "utf8"))) {
      owners.set(own, (owners.get(own) ?? new Set()).add(name));
    }
  }
  return owners;
}

/**
 * The component stylesheets that each component needs, its own included, in the order of the bundle.
 *
 * @param {string} src The `src` folder.
 * @returns {Map<string, string[]>} Component name to the names of the folders with the styles.
 */
export function stylesPerComponent(src) {
  const dir = join(src, "components");
  const names = readdirSync(dir, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && !entry.name.startsWith("_"))
    .map((entry) => entry.name)
    .sort();
  const ownersOf = ownersIn(dir, names);

  /** @type {Map<string, { imports: Import[], styles: Set<string> }>} */
  const sources = new Map();
  /** @param {string} file */
  const read = (file) => {
    const known = sources.get(file);
    if (known !== undefined) return known;
    const code = withoutComments(readFileSync(file, "utf8"));
    const imports = [...code.matchAll(IMPORTS)].flatMap(([, clause, specifier = ""]) => {
      const path = resolveSource(file, specifier);
      const names = namesIn(clause);
      return path === undefined || names?.length === 0 ? [] : [{ path, names }];
    });
    const styles = new Set(
      [...code.matchAll(CLASS)].flatMap(([name]) => [
        ...(ownersOf.get(name) ?? ownersOf.get(blockOf(name)) ?? []),
      ])
    );
    const source = { imports, styles };
    sources.set(file, source);
    return source;
  };

  return new Map(
    names.map((name) => {
      const needed = new Set();
      const seen = new Set();
      /** @type {Import[]} */
      const queue = [{ path: join(dir, name, "index.ts"), names: undefined }];
      for (let next = queue.pop(); next !== undefined; next = queue.pop()) {
        const { path, names: wanted } = next;
        const source = read(path);
        /* `src/internal/index.ts` passes on everything that is shared, and a component uses a little of it. */
        const isList = wanted !== undefined && path.endsWith("index.ts");
        const asked = new Set(wanted?.map(({ theirs }) => theirs));
        const key = isList ? `${path} ${[...asked].join()}` : path;
        if (seen.has(key)) continue;
        seen.add(key);
        for (const style of source.styles) needed.add(style);
        queue.push(
          ...source.imports.filter(
            ({ names: passed }) =>
              !isList || passed === undefined || passed.some(({ ours }) => asked.has(ours))
          )
        );
      }
      return [name, [...needed].sort()];
    })
  );
}

/**
 * Animations that a stylesheet plays and does not have, which happens when they are in the file of a component
 * that it does not bring.
 *
 * @param {string} css
 * @returns {string[]}
 */
export function missingAnimations(css) {
  const has = new Set();
  const plays = new Set();
  const root = postcss.parse(css);
  root.walkAtRules("keyframes", (rule) => void has.add(rule.params));
  root.walkDecls(/^animation(-name)?$/, (declaration) => {
    for (const [name] of declaration.value.matchAll(/\buir-[\w-]+/g)) {
      if (!declaration.value.includes(`-${name}`)) plays.add(name);
    }
  });
  return [...plays].filter((name) => !has.has(name)).sort();
}

const SCHEME_AROUND = /^(:where\()?(\[data-uir-(?:scheme|density)="?[\w-]+"?\])\)?(?=\s)/;

/**
 * A component's styles for a scheme, for when the scheme is on the host of a shadow root as well.
 *
 * `[data-uir-scheme="high-contrast"] .uir-select` looks for an element around the component, and nothing inside
 * a shadow root can see its host like that. Each such selector gets a second one that asks the host, at the same
 * weight, so that the order of the rules decides in both places.
 *
 * @param {string} css
 * @returns {string}
 */
export function withHostSchemes(css) {
  if (!css.includes("[data-uir-scheme=") && !css.includes("[data-uir-density=")) return css;
  const root = postcss.parse(css);
  root.walkRules((rule) => {
    const added = rule.selectors.flatMap((selector) => {
      const [all, where, scheme] = SCHEME_AROUND.exec(selector) ?? [];
      if (all === undefined) return [];
      const host = where === undefined ? `:host(:where(${scheme}))` : `:where(:host(${scheme}))`;
      return [`${host}${selector.slice(all.length)}`];
    });
    if (added.length > 0) rule.selectors = [...rule.selectors, ...added];
  });
  return root.toString();
}

/**
 * The rules with `:dir()` a second time, for a browser that does not know it: Chrome and Edge before 120.
 *
 * There the nearest `dir` above is not known, only that one is `rtl`, so this is not used anywhere else. The
 * selectors weigh the same, and each rule comes right after its own, so that the order decides as before.
 *
 * @param {string} css
 * @returns {string}
 */
export function withDirectionFallback(css) {
  if (!css.includes(":dir(")) return css;
  const root = postcss.parse(css);
  root.walkRules(/:dir\(/, (rule) => {
    const fallback = rule.clone({
      selector: rule.selector
        .replaceAll(":dir(rtl)", ':is([dir="rtl"], [dir="rtl"] *)')
        .replaceAll(":dir(ltr)", ':not([dir="rtl"], [dir="rtl"] *)'),
    });
    rule.after(
      postcss.atRule({
        name: "supports",
        params: "not selector(:dir(rtl))",
        nodes: [fallback],
      })
    );
  });
  return root.toString();
}

const SCHEME = /^\[data-uir-(?:scheme|density)="?[\w-]+"?\]$/;

/**
 * A selector of the tokens, for the host of a shadow root. `undefined` for one that is not about the root.
 *
 * Each weighs the same as `:host` alone, as they all weigh the same on a page. So a `:host` rule of the app
 * that comes later wins in every scheme.
 *
 * @param {string} selector
 */
function onHost(selector) {
  if (selector === ":root" || selector === ":where(:root)") return ":host";
  if (selector === ":root:where(:not([data-uir-scheme]))")
    return ":host(:where(:not([data-uir-scheme])))";
  if (SCHEME.test(selector)) return `:host(:where(${selector}))`;
  return undefined;
}

/**
 * The rules that set tokens on the root of a page, set on the host of a shadow root instead.
 *
 * @param {string} css The tokens and the base styles.
 * @returns {string}
 */
export function hostTokens(css) {
  const root = postcss.parse(css);
  root.walkComments((comment) => void comment.remove());
  root.walkRules((rule) => {
    if (rule.parent?.type === "atrule" && /keyframes$/.test(rule.parent.name)) return;
    const selectors = [...new Set(rule.selectors.map(onHost).filter((one) => one !== undefined))];
    /* `:host` covers the light scheme that stands beside it. */
    if (selectors.includes(":host")) rule.selector = ":host";
    else if (selectors.length > 0) rule.selectors = selectors;
    else rule.remove();
  });
  root.walkAtRules((rule) => {
    const empty = rule.nodes !== undefined && rule.nodes.length === 0;
    if (empty || rule.name === "keyframes") rule.remove();
  });
  /* A query whose only rule was in another query that is gone by now. */
  root.walkAtRules((rule) => {
    if (rule.nodes?.length === 0) rule.remove();
  });
  return root.toString();
}
