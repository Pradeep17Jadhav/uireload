# Component authoring

This directory holds one folder per public component.

**Before writing any of it, read [`docs/foundations.md`](../../docs/foundations.md).**
It specifies sizes, the emphasis ladder, the tone set, the six control states, shape,
typography and truncation. A component that implements those is consistent with every
other component by construction; one that invents its own scale is not.

## Layout

A component lives in `src/components/<kebab-name>/` and owns its styles, types,
tests, stories and documentation:

```
src/components/
  button/
    index.ts         # public surface: components + types, nothing else
    button.tsx       # implementation
    button.css       # component styles, wrapped in @layer uireload.components
    button.types.ts  # prop types, if they do not fit in index.ts
    button.test.tsx
    button.stories.tsx
    README.md
```

Rules:

- `index.ts` is the **only** public module. Internal helpers stay in sibling files
  and are never re-exported from `index.ts`. A consumer must never need a deep path
  like `uireload/components/button/button`.
- Directories starting with `_` are excluded from the build, the stylesheet bundle
  and the export map.
- One component per folder. Shared logic that ends up used by three or more
  components graduates to `src/internal/`; shared _visual_ patterns graduate to
  `src/theme/tokens.css` or `src/index.css`, not to a `styled-system` runtime.

## Primary and secondary components

A **primary** component is one control or one surface: `Button`, `Tile`, `Text`. A **secondary** component
is a ready-made block that shows one kind of content, and is made of primary ones: `StatGroup` is a `Tile`
round a list of figures. A secondary component:

- Takes data (`items`, `title`, `actions`) and not markup, and draws an optional slot only when it is filled.
- Composes primaries with a relative import (`../tile`), and restyles their parts under its own root class.
  The bundle is alphabetical, so those selectors need more specificity than the primary's own.
- Lets the caller choose heading ranks with `titleAs`. The look never depends on the rank.
- Lays itself out by its own width, not the screen's, where it can be put in a column.
- Uses tokens for every design value, with no multiplier or percentage standing in for a missing step. If a
  step is missing, add a token. Queries repeat a breakpoint number, because a query cannot read a token.
- Copies nothing: no CSS, wording or names from an application or another library, in code or in examples.
- Has its stories under `Secondary components/`.

What to build next is in [`docs/secondary-components.md`](../../docs/secondary-components.md), and the order for all
components, primary ones included, is in [`docs/new-components.md`](../../docs/new-components.md).

## Stylesheets

Each component owns a `<name>.css` next to its implementation, with its rules wrapped
in `@layer uireload.components`.

`scripts/bundle-css.mjs` assembles every component stylesheet, plus tokens and base
styles, into a single published `dist/index.css` that consumers import as
`uireload/styles.css`.

**A component's TypeScript must not import its own stylesheet.** Two reasons:

1. Importing CSS from JavaScript makes `sideEffects: false` untrue, which silently
   breaks tree shaking for every consumer.
2. The rules would be duplicated in every consumer bundle instead of shipping once.

A story imports no stylesheet either. `.storybook/preview.tsx` loads the assembled `dist/index.css` for all of them, and
Storybook assembles it again when you save a part of it. `tests/stories.test.ts` checks this.

A published component's **story and test import the component through the package
specifier**, not relatively:

```ts
import { Button } from "uireload/components/button";
```

`.storybook/main.ts` and `vitest.config.ts` alias those specifiers back to source, so
the dev loop stays fast. The point is that the documented import path is the one
actually exercised during development; a broken export map fails immediately instead of
at publish time.

`_template` is the one exception: it is not in the export map, so it imports relatively.
Change that line when you copy the folder.

## Public surface

Every component exports:

- The component, named in `PascalCase` and matching the folder in `kebab-case`.
- Its props type as `<Name>Props`, and every type a caller may need to name: `<Name>Part`, `<Name>OwnProps`,
  item types and unions.
- Nothing else. No internal state, no context, no unstyled variants.

`src/index.ts` exports the same names, so a type is never on one entry point and missing from the other.

## Comments for people and agents

The comment above a component's `export` is its documentation: it is the hover text in an editor, and
`npm run build:docs` turns it into the agent docs in `dist/docs/`. Write it in this shape:

```tsx
/**
 * One sentence that says what it is.
 *
 * **Use when** the situation it is for.
 *
 * **Use instead:** the component people confuse it with, and when that one is right.
 *
 * **Note:** anything that is easy to get wrong.
 *
 * @example
 * (a fenced `tsx` block, with its imports, that works when pasted into a file)
 */
```

- Put it directly above the `export`. Above anything else, such as a type, it does not reach the package.
- Notes on markup or on why something is built a certain way go in a plain `/* */` comment.
- Every prop gets a comment that starts with what it does. `@default` goes last, because text after it becomes
  part of the default.
- Do not point to a README or to `docs/`: those files are not in the package.

`tests/agent-docs.test.ts` checks all of this, and compiles every example. It does not render them, so do that
yourself: an example that logs a warning or leaves out a part has found a bug.

## The template

`_template/` is a complete, working reference for a new component. Copy it:

```
cp -r src/components/_template src/components/thing
```

It is excluded from the build, the stylesheet bundle and the export map, but it is
type-checked, linted and tested in CI, so it cannot rot.

## Conventions

| Concern       | Convention                                                                                                                                                                                                                                                             |
| ------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Styling       | A single CSS file per component, plain CSS and custom properties, wrapped in `@layer uireload.components`.                                                                                                                                                             |
| CSS imports   | Never imported from JavaScript. Asserted by `tests/conventions.test.ts`.                                                                                                                                                                                               |
| Naming        | Classes are `uir-<component>` and `uir-<component>__<part>`. No modifier classes, and never global.                                                                                                                                                                    |
| State styling | Visual state via `data-*` attributes (`data-open`, `data-disabled`, `data-active`), not via class names.                                                                                                                                                               |
| Parts         | Every styled element has a `uir-<component>__<part>` class and a key in the `<Name>Part` union; `classNames?: PartClassNames<NamePart>` adds classes per part.                                                                                                         |
| Tokens        | Every design value comes from a `--uir-*` token; `npm run lint:css` rejects literals outside `src/theme/tokens.css`. Component variables are read as `var(--uir-<component>-<prop>, <global token>)` and left undeclared. Which token to use: `AGENTS.md` section 5.4. |
| Tones         | `tone` takes the seven `TONES` and `variant` the four `VARIANTS` from `src/foundations.ts`; never a local list.                                                                                                                                                        |
| `as`          | Components that can be links or layout wrappers take `as` (Box, Button, Container, Grid, IconButton, Link, List, Stack, Table, Text, Tile).                                                                                                                            |
| Direction     | Logical properties only (`margin-inline-start`, `inset-inline-end`). Enforced by `npm run lint:css`.                                                                                                                                                                   |
| Screens       | Works from 320px up, with a finger and with a mouse. Sizes for touch come from `--uir-touch-row`, `--uir-touch-part` and `--uir-field-font-size-min`. See "Phones, tablets and touch" in `AGENTS.md` section 5.6.                                                      |
| Refs          | Forwarded to the root element for single-element components. Document the element type.                                                                                                                                                                                |
| Styling props | `className` and `style` on the root. No `sx`.                                                                                                                                                                                                                          |
| Controlled    | Any open/closed or checked state accepts `value` + `defaultValue` + `onValueChange` via `useControllableState`.                                                                                                                                                        |
| Keys          | Keys with Alt, Ctrl or Command belong to the browser: `hasModifier`. Shortcuts go through `matchesHotkey`.                                                                                                                                                             |
| Formatting    | `src/internal/intl.ts` for numbers, plurals and sorting, `src/internal/date.ts` for dates.                                                                                                                                                                             |
| Handlers      | Consumer handler runs first; `preventDefault()` opts out of internal behaviour.                                                                                                                                                                                        |
| i18n          | All user-visible strings live in `src/i18n/base-messages.ts` under a `<component>.*` namespace, are translated in every file of `src/locales`, and are read with `useTranslator(messages)`.                                                                            |
| Ids           | A label, title or helper text is connected when no `id` is passed: generate one with `useSafeId`. The caller's `id` wins.                                                                                                                                              |
| Accessibility | WAI-ARIA APG pattern is followed, keyboard support is complete, and tests assert roles and keyboard paths.                                                                                                                                                             |
| Form controls | Read `useFieldContext()` for the id, name, description, `required`, `invalid` and `disabled` they were not given.                                                                                                                                                      |
| Surfaces      | Close through `useDismiss`, which closes one surface at a time.                                                                                                                                                                                                        |
| SSR           | No DOM reads during render. Effects use `useIsomorphicLayoutEffect`.                                                                                                                                                                                                   |
| Exports       | Run `npm run sync:exports` after creating the folder.                                                                                                                                                                                                                  |

## Definition of done for a component

1. `npm run verify` passes: format, lint, CSS lint, typecheck, build, tests, size
   budget, package audit.
2. `npm run sync:exports` has been run and its output committed.
3. Tests cover rendering, keyboard interaction, controlled/uncontrolled state, and
   `dir="rtl"`.
4. A Storybook story exists per state that matters, including dark and
   high-contrast.
5. `README.md` documents props, keyboard support, the CSS contract (parts, `data-*`,
   component variables) and the `classNames` keys.
6. No new runtime dependency.
7. `axe` reports zero violations in the Storybook a11y addon.
8. The component's stylesheet is wrapped in `@layer uireload.components` and contains
   no physical direction properties.
9. It was looked at in a browser at 320, 360, 768 and 1280px, with touch and with a mouse, and what changes on a phone
   is in `README.md` under "On phones and tablets".
10. The comments follow "Comments for people and agents", and the example renders with no warnings.
11. Nothing is copied from another library, an application or a screenshot.
12. It has been checked against "Mistakes made before" (section 5.6 of [`AGENTS.md`](../../AGENTS.md)), and its
    stories have been looked at in a browser, at phone width too.
13. A search engine can read it: it follows [`docs/seo.md`](../../docs/seo.md) and has a place in the table there. Props
    that change what is in the HTML are in its `README.md` and `.mdx` page under "Search engines".
