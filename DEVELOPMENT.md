# Development guide

How to work on UIReload itself. For using the package, see [`README.md`](./README.md). For the
rules a change must meet, see [`CONTRIBUTING.md`](./CONTRIBUTING.md). For why the library is
built the way it is, see [`docs/architecture.md`](./docs/architecture.md).

## Setup

Node `>=20.11` and npm.

```bash
npm install
npm run verify   # everything CI runs; it must pass before a change is done
npm run storybook
```

## Repository layout

```
src/
  index.ts             public API barrel (re-exports only)
  types.ts             shared public types (PartClassNames, PartSlotProps, …)
  foundations.ts       VARIANTS, TONES, SIZES, BREAKPOINTS, control token names
  index.css            base and utility layers, assembled into styles.css
  config.tsx           UIReloadConfigProvider and default props
  hooks.ts             useMediaQuery, useBreakpoint, usePrefersDark, usePrefersReducedMotion
  baseline.css         optional page styles, published as uireload/baseline.css
  theme/               tokens.css (the token contract), tokens.ts, createTheme
  i18n/                message catalog and interpolation
  internal/            private utilities: focus, positioning, state, slots, RTL
  icons/               one generated module per icon, _set.ts, README
  components/
    <name>/            tsx, types, css, README, tests, stories: one folder per component
    _template/         authoring template, excluded from the build and from Storybook
tests/                 architecture, packaging, SSR, accessibility and convention suites
scripts/               build, export-map, CSS lint, size, release and icon generators
.storybook/            Storybook config, theme presets and toolbars
                       and the look, sections and "Getting started" pages of the documentation
docs/                  architecture, foundations, theming, i18n, RTL, accessibility, testing, roadmap,
                       references, the lists of components to build next, and what 2.0.0 will change
dist/docs/             generated docs for AI coding agents; never edited by hand
```

## Scripts

| Script                                                      | What it does                                                                                                                                                                     |
| ----------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `npm run verify`                                            | Format check, ESLint, CSS lint, typecheck, build, tests, size budget, `check:pkg` and `pack:check`, in that order.                                                               |
| `npm run build`                                             | Cleans `dist/`, runs the CSS lint, builds ESM and CJS with tsup, removes comments nobody sees, then writes `dist/index.css`, a stylesheet for each component and the agent docs. |
| `npm run build:js` / `build:css`                            | Just the JS, or just the stylesheet. Storybook assembles the stylesheet itself.                                                                                                  |
| `npm run build:docs`                                        | Writes the agent docs to `dist/docs/` from the built types. Runs at the end of `npm run build`.                                                                                  |
| `npm run storybook`                                         | Builds the CSS, then serves Storybook on port 8999, and shows saved changes.                                                                                                     |
| `npm test` / `test:watch` / `test:coverage`                 | Vitest once, in watch mode, or with v8 coverage.                                                                                                                                 |
| `npm run lint` / `lint:css` / `typecheck` / `format`        | The individual gates. `format` writes; `format:check` only checks.                                                                                                               |
| `npm run sync:exports`                                      | Regenerates the `package.json` export map from `src/components` and `src/icons`. `sync:exports:check` fails if it is stale.                                                      |
| `npm run size`                                              | Reports gzipped sizes and fails over the budget.                                                                                                                                 |
| `npm run check:pkg`                                         | Export map check, `publint --strict` and `attw --pack`.                                                                                                                          |
| `npm run release:patch` / `release:minor` / `release:major` | Bump, move `[Unreleased]` in the changelog, verify, commit, tag and push. See [Releasing](#releasing).                                                                           |

**Declarations are made from one-line files.** The declaration step of tsup loads the project again for every
folder that an entry is in, which ran past 8 GB with 95 components. `tsup.config.ts` puts its entries in one
folder, and `scripts/icon-types.mjs` writes the types of the 786 icons from the one that was made. The whole
build takes about half a minute.

## Adding a component

```bash
cp -r src/components/_template src/components/thing
# rename every `example` / `Example` occurrence to `thing` / `Thing`
npm run sync:exports
npm run storybook
```

What to build next is in [`docs/new-components.md`](./docs/new-components.md). What has to wait for the next major release is in
[`docs/next-major.md`](./docs/next-major.md).

Then follow the step-by-step playbook in [`AGENTS.md`](./AGENTS.md) section 5.1 (section 5.2 for
changing a component, 5.3 for icons, 5.5 for a secondary component). In short:

1. Check the API against the reference libraries, as [`AGENTS.md`](./AGENTS.md) describes.
2. Write the types first: own props, a `ThingPart` union for every styled part, and
   `classNames?: PartClassNames<ThingPart>`.
3. Style with tokens only, in `@layer uireload.components`, with logical properties. Expose
   state as `data-*` attributes and name every part `uir-thing__part`. `npm run lint:css` rejects
   any hard-coded colour, length, duration, easing, weight, line height, z-index or opacity; the
   theme checklist in `AGENTS.md` section 5.4 says which token to use for each.
4. Write the comment above the component and on every prop: what it is, when to use it, and an example. It is
   the hover text in an editor and the source of the agent docs. The shape is in
   [`src/components/README.md`](./src/components/README.md).
5. Write the README: props, parts, CSS variables, `data-*` attributes, keyboard,
   accessibility and gaps.
6. Write tests for rendering, keyboard, controlled and uncontrolled use, and RTL.
7. Write a story for every state that matters, including dark and high contrast, and check them in
   Storybook with the scheme, direction and theme toolbars.

## Charts

The charts are in `src/components/*-chart`, and share what is in `src/internal`:

| File                                      | What it has                                                                                              |
| ----------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| `chart-types.ts`                          | The props and types that the charts share.                                                               |
| `chart-frame.tsx`                         | The legend, the axes, the tooltip, the colours, and the way through the values by pointer and keyboard.  |
| `chart-cartesian.tsx`                     | The drawing of `LineChart` and `BarChart`.                                                               |
| `chart-scale.ts`, `line-path.ts`          | The numbers behind them: round steps, labels that fit, fewer points for long lines, and paths. No React. |
| `../components/line-chart/line-chart.css` | The styles that all charts share, on `.uir-chart`. The other stylesheets have only what is their own.    |

Their colours are the tokens `--uir-chart-1` to `--uir-chart-8`. Rules for a new or changed chart are in
[`AGENTS.md`](./AGENTS.md) section 5.8.

## Icons

Icons are generated. Never edit `src/icons/*.tsx` by hand.

1. Add or edit a glyph in `scripts/icons/glyphs/*.mjs`. Each glyph is a name, its parts on
   the 24-unit grid, and optional aliases.
2. Run `node scripts/icons/build.mjs`. It writes the modules, `src/icons/_set.ts` and the name
   table in `src/icons/README.md`. Add `--sheet out.html` for a contact sheet to review.
3. Run `npm run sync:exports` so the new modules get export entries.

A glyph with any solid body ships as a `Filled` and `Outlined` pair; a line-only glyph ships
once, with no suffix. Draw anything that encloses an area with a solid body, so it gets both. Original path data only: do not copy another icon set's paths.

## Tests

| Suite                                                                           | Enforces                                                                                                                     |
| ------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| `src/components/*/*.test.tsx`                                                   | Each component's behaviour: rendering, keyboard, state, ARIA, RTL.                                                           |
| `tests/conventions.test.ts`                                                     | CSS and token architecture: tokens defined, no `!important`, no CSS imported from JS, no runtime style injection.            |
| `tests/source-hygiene.test.ts`                                                  | Every component variable declared is used, and every variable read without a fallback is declared.                           |
| `tests/package-structure.test.ts`                                               | No runtime dependencies, `sideEffects`, one export per component, no deep imports between components, no internals exported. |
| `tests/published-package.test.ts`                                               | The built package resolves from ESM, CJS, node16 and bundler resolution.                                                     |
| `tests/published-content.test.ts`                                               | Shipped files name no reference library, and have no source maps and no internal comments.                                   |
| `tests/agent-docs.test.ts`                                                      | Every component has a summary, "Use when" and an example that compiles; every prop is described.                             |
| `tests/secondary-components.test.ts`                                            | Secondary components use primaries and tokens only.                                                                          |
| `tests/ssr.test.tsx`                                                            | Server rendering and hydration without mismatches.                                                                           |
| `tests/seo.test.ts`                                                             | Every story as a search engine reads it: links with an address and text, pictures with `alt`, closed content in the HTML.    |
| `tests/accessibility.test.tsx`                                                  | axe over every component.                                                                                                    |
| `tests/contrast.test.ts`, `theme-tokens.test.ts`                                | Contrast of every tone in every scheme; the token contract.                                                                  |
| `tests/component-guards.test.ts`                                                | Mistakes made before, looked for in the source: section 5.6 of `AGENTS.md`.                                                  |
| `tests/keyboard-modifiers.test.tsx`                                             | Keys with Alt, Ctrl or Command are left to the browser.                                                                      |
| `tests/component-props.test.tsx`, `callback-names.test.tsx`                     | Every prop and part changes something; callbacks share their names.                                                          |
| `tests/forms.test.tsx`, `field-status.test.tsx`, `autofill.test.ts`             | Fields submit, reset, show their status and look right when the browser fills them in.                                       |
| `tests/layers.test.tsx`, `reorder.test.tsx`, `cursors.test.ts`                  | Surfaces open over one another; dragging and moving with keys; pointers.                                                     |
| `tests/responsive.test.tsx`, `narrow-layout.test.ts`                            | Layout in narrow places and on touch screens.                                                                                |
| `tests/stories-server.test.ts`, `stories-browser.test.tsx`, `examples.test.tsx` | Every story renders on a server, hydrates cleanly and passes axe; the example screens work.                                  |
| `tests/accessibility-report.test.ts`                                            | `docs/accessibility-report.md` is up to date. Write it again with `npm run a11y:report`.                                     |
| `tests/target-size.test.ts`                                                     | 24px minimum pointer targets.                                                                                                |
| `tests/*-foundation.test.ts`, `group-seam.test.ts`                              | Button, IconButton and Textbox styling contracts; grouped-button seams.                                                      |
| `tests/class-names.test.tsx`                                                    | `classNames` reaches every part.                                                                                             |
| `tests/stories.test.ts`, `markdown.test.ts`                                     | Story and template hygiene; Markdown tables are well formed.                                                                 |
| `scripts/*.test.ts`                                                             | The export map generator, the CSS lint rules and the release script.                                                         |

**Coverage thresholds:** lines 85, functions 90, branches 85, statements 85 (the suite
reaches about 88.5 / 94.6 / 89.1 / 88.5). Raise them as coverage rises; never lower them to
land a change.

## Storybook

Stories live beside their components and import through the published specifier
(`uireload/components/<name>`), so a broken export map shows up here. Storybook injects
the assembled `dist/index.css`, and assembles it again when you save a stylesheet, so that change shows by itself too.

`npm run dev` in the [website](https://github.com/Pradeep17Jadhav/uireload-ui) folder starts this same Storybook together with
the website, and the website's `/documentation/` leads to it.

The toolbar has four switches:

- **Theme:** the UIReload default, `trading` (violet and teal, 16px radius, pill buttons)
  and `money` (green, 14px radius, pill buttons, weight 650). The two presets reproduce the
  looks of the two applications UIReload replaces its old kit in.
- **Direction:** LTR or RTL.
- **Scheme:** light, dark or high contrast.
- **Density:** comfortable (the default) or compact.

The a11y addon checks a story when you ask for it in the Accessibility panel, because it is slow on long pages.
`tests/stories-browser.test.tsx` runs `axe` on every story.

## Releasing

1. Write the `[Unreleased]` entries in `CHANGELOG.md` (the command refuses an empty one).
2. On `main` with a clean tree, run `npm run release:minor` (or `patch` / `major`). Use
   `-- --dry-run` to see the plan first.
3. The command bumps the version, dates the changelog, runs `verify`, commits, tags
   `v<version>` and pushes. Pushing the tag triggers `.github/workflows/release.yml`, which
   re-runs the checks and publishes with provenance.

### Publishing with a tag

The release command pushes the tag for you. If the version in `package.json` is already bumped and committed, do not
run it, because it would bump the version again. Push the tag yourself:

```bash
git push origin main
git tag v<version>
git push origin v<version>
```

Pushing the tag starts the Release workflow. It builds the package, runs `verify`, checks that the tag matches
`package.json`, and publishes. A published version cannot be replaced.

npm lets the workflow publish because it trusts this repository, so there is no token to store. That is set up once, on
the npm page of `uireload` under Settings > Trusted publishing:

1. Choose GitHub Actions, with `Pradeep17Jadhav` as the user, `uireload` as the repository and `release.yml` as the
   workflow. Leave the environment empty.
2. Under the allowed actions, turn on `npm publish`. A new publisher may only stage a version without it.
3. Publish a version with it within two days. npm drops a publisher that was not used by then.

If the "Publish" step fails, check these names first, because npm does not check them when you save. Then choose "Re-run
failed jobs" on the failed run. It does not need a new tag.

### Publishing by hand

Use this when the workflow cannot publish. The version then has no provenance, the proof on npm of which commit it was
built from. Only the workflow can add that.

```bash
git push origin main
npm login
npm run verify
npm publish
npm view uireload version
```

`npm publish` builds the package again before it uploads (`prepublishOnly` in `package.json`), so an old `dist/` cannot be
published. Never publish with `--ignore-scripts`, which skips that build. 1.1.0 was published without a build, and had the
code of an earlier version. 1.1.1 is the release that has the code of 1.1.0.

Then push the tag. The website builds its documentation from it, and cannot be updated or deployed without it:

```bash
git tag v<version>
git push origin v<version>
```

This starts the Release workflow, which sees that the version is on npm already and publishes nothing.

### The website after a release

The website's own workflow finds the new version on npm within six hours and opens a pull request. Its live documentation is
built from the `v<version>` tag, so work that is not released never shows there. See
[The website](./CONTRIBUTING.md#the-website).

### Checklist

- [ ] `npm run verify` passes locally.
- [ ] The changelog section is complete, including breaking changes and a migration note.
- [ ] README and component READMEs match the shipped API.
- [ ] `dist/docs/llms.txt` lists every new component, with a "Use when" that sets it apart from its neighbours.
- [ ] `npm run pack:check` lists only `dist/`, `README.md`, `LICENSE` and `CHANGELOG.md`.
