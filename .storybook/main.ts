import { execFile } from "node:child_process";
import { fileURLToPath } from "node:url";
import type { StorybookConfig } from "@storybook/react-vite";
import { placeOf } from "./sidebar";

/**
 * Storybook configuration.
 *
 * The website's documentation is a build of this same Storybook, so both always look the same. The
 * colours are in `theme.ts`, the sections of the sidebar in `groups.ts` and the "Getting started" pages in
 * `pages/`.
 *
 * Three deliberate constraints:
 *
 * 1. Stories import components through the `uireload/components/*` specifier, the
 *    same path consumers use. If a story can only be written via a relative import,
 *    the export map is wrong and Storybook is where we find out. The alias below maps
 *    those specifiers back to source so the dev server stays fast.
 * 2. Stories are colocated with components (`src/components/*\/*.stories.tsx`)
 *    rather than in a top-level folder, so a component cannot be added without its
 *    documentation.
 * 3. Types are checked once, by `npm run typecheck`. Doing it again in Storybook only
 *    slows `storybook dev` down and duplicates errors across terminals.
 */

const SRC = fileURLToPath(new URL("../src", import.meta.url));

/** Mirrors the `exports` map in package.json, resolved against source. */
const aliases = [
  { find: /^uireload\/components\/(.+)$/, replacement: `${SRC}/components/$1` },
  { find: /^uireload\/icons\/(.+)$/, replacement: `${SRC}/icons/$1` },
  { find: /^uireload$/, replacement: `${SRC}/index.ts` },
];

/** Puts each component's stories in a section, as they are read. The files keep their own titles. */
const groupStories = {
  name: "group-stories",
  enforce: "pre" as const,
  transform(code: string, path: string) {
    if (!/\.stories\.tsx?$/.test(path.split("?")[0] ?? "")) return undefined;
    let placed = false;
    const grouped = code.replace(/\btitle: "([^"]+)"/g, (text, title: string) => {
      // An example can have titles of its own, so only the one that names a page counts.
      const place = placed ? undefined : placeOf(title);
      if (place === undefined) return text;
      placed = true;
      return `${place.id === undefined ? "" : `id: "${place.id}", `}title: "${place.title}"`;
    });
    // The list of pages has this one in a section, so without the same change here it would not open.
    if (!placed && /["'`](Secondary components|Components|Charts)\/[^"'`/]+["'`]/.test(code)) {
      throw new Error(`The title in ${path} is not written as title: "Components/Name".`);
    }
    return grouped;
  },
};

const BUNDLE_CSS = fileURLToPath(new URL("../scripts/bundle-css.mjs", import.meta.url));

/** Stories show the assembled `dist/index.css`, so it is assembled again when a part of it is saved. */
const assembleStyles = {
  name: "assemble-styles",
  apply: "serve" as const,
  // Vite does not watch the folder it would empty for a build, and that is `dist`.
  config: () => ({ build: { emptyOutDir: false } }),
  configureServer({ watcher }: { watcher: { on(event: "all", run: Listener): unknown } }) {
    let timer: ReturnType<typeof setTimeout> | undefined;
    watcher.on("all", (_event, path) => {
      if (!/[\\/]src[\\/].+\.css$/.test(path)) return;
      clearTimeout(timer);
      timer = setTimeout(() => {
        execFile(process.execPath, [BUNDLE_CSS], (error, _output, problem) => {
          if (error) console.error(problem);
        });
      }, 100);
    });
  },
};
type Listener = (event: string, path: string) => void;

const config: StorybookConfig = {
  /*
   * No negation here, and that is deliberate.
   *
   * `_template` used to be published as a component: `index.json` listed `template-example--*`
   * alongside the nine real ones and it appeared in the sidebar as "Template/Example", so a
   * screenshot review or visual-regression sweep would pick up scaffolding.
   *
   * Storybook's `!`-negated `stories` globs were tried in two forms -- one excluding the whole
   * `_template` directory and one excluding only `*.stories.tsx` beneath it -- and neither
   * excluded anything: both builds
   * still emitted all six template stories. Rather than depend on negation behaviour that is not
   * observable here, the template's story file is named `example.stories.template.tsx`, so the glob
   * cannot match it at all. `tests/stories.test.ts` fails if a `*.stories.tsx` reappears under
   * `_template`.
   *
   * The template remains a complete, copyable starting point: `AGENTS.md` section 5 step 5 already
   * requires renaming every `example` occurrence when copying it, so this suffix is renamed too.
   */
  // The written pages come first, so that a component opens on its page and not on an example.
  stories: [
    "./pages/*.mdx",
    "../src/**/*.mdx",
    "../src/**/*.stories.@(ts|tsx)",
    "./examples/*.stories.tsx",
  ],
  addons: ["@storybook/addon-essentials", "@storybook/addon-a11y"],
  framework: {
    name: "@storybook/react-vite",
    options: {},
  },
  core: {
    disableTelemetry: true,
    disableWhatsNewNotifications: true,
  },
  staticDirs: [{ from: "./static", to: "/" }],
  // The sidebar's list of pages. `groupStories` makes the same change in the stories themselves.
  experimental_indexers: (indexers = []) =>
    indexers.map((indexer) => ({
      ...indexer,
      createIndex: async (file, options) =>
        (await indexer.createIndex(file, options)).map((entry) => {
          const place = placeOf(entry.title);
          if (place === undefined) return entry;
          const metaId = place.id ?? entry.metaId;
          return { ...entry, title: place.title, ...(metaId === undefined ? {} : { metaId }) };
        }),
    })),
  typescript: {
    check: false,
    reactDocgen: "react-docgen-typescript",
  },
  viteFinal: async (config) => {
    config.plugins = [...(config.plugins ?? []), groupStories, assembleStyles];
    config.resolve ??= {};

    // Vite's `alias` is `Alias[] | Record<string, string>`. Normalise before
    // prepending so we never hand it a mixed shape.
    const existing = config.resolve.alias;
    config.resolve.alias = [...aliases, ...(Array.isArray(existing) ? existing : [])];

    return config;
  },
};

export default config;
