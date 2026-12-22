# Roadmap

This records intent and, more usefully, the conditions under which a decision should
be revisited. Everything here is deliberately conditional: a design system's
architecture should be re-examined when evidence contradicts it, not when a
quarter passes.

## Done: 0.4.0, a full replacement kit

0.4.0 has 43 components and 644 icon modules, enough to move the two applications it was
measured against (one trading dashboard, one personal-finance site) off a general-purpose
kit entirely: forms with field wiring, a combobox, dates on native `Date`, overlays with
parts, tables, lists, a responsive grid, and a typed theme. It also redrew every component
on a new design, added `classNames` for every part, and raised coverage thresholds to
85/90/85/85 (lines, functions, branches, statements).

## Done: 0.5.0, page-level pieces

0.5.0 has 44 components and 666 icon modules. It fixes system dark mode and adds what a whole page needs around the
components: a Navbar that collapses, `useColorScheme`, `uireload/baseline.css` and `Container`.

## Now: migrate the two applications

| Step                               | Done when                                                                                                         |
| ---------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| Publish 0.5.0                      | The `v0.5.0` tag is pushed from `main` after merging `feat/v0.4.0`.                                               |
| Migrate the trading dashboard      | Its old component kit and icon packages are removed from `package.json`, using the `trading` preset as its theme. |
| Migrate the personal-finance site  | The same, with the `money` preset.                                                                                |
| Feed back what the migrations need | Every workaround written in an application becomes an issue here, then a fix or a documented gap.                 |

## Next

| Candidate                                            | Why                                                                                 |
| ---------------------------------------------------- | ----------------------------------------------------------------------------------- |
| Date range selection                                 | Both applications pick a single date or month today; a range is the next request.   |
| Table sorting and selection helpers                  | `Table` renders what it is given; a `useTableSort` hook would remove repeated code. |
| Virtualised `List` / `Table` body                    | Only when a consumer's row count makes rendering every row measurable.              |
| Responsive `spacing` / `direction` on Grid and Stack | Per-breakpoint objects, if inline media queries in consumers keep appearing.        |
| `Autocomplete` with chips (multi-value)              | `Combobox` is single-value; multi-value selection uses `Select multiple` for now.   |

## Known gaps

Found while building the secondary components and the agent docs, and not fixed yet.

| Gap                                                                                                           | What to do                                                                                                                                            |
| ------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| The `success` tone of a soft `Chip` has a text contrast of 4.27 in the light scheme, and 4.5 is needed        | Fix it in `Chip`. `MetricPanel` corrects it for itself today, and that correction then goes.                                                          |
| Callbacks have different names: `onValueChange` on some components, `onChange` or `onCheckedChange` on others | Settle on one per kind of value in the next major release, since it breaks callers. Until then `dist/docs/llms.txt` lists which component uses which. |
| No measurement of how well an agent uses the library                                                          | Give an agent the same few screens to build with and without `dist/docs/`, and compare.                                                               |

## Secondary components

`[Unreleased]` adds the first 10. Suggestions for the next ones, in order, with the reason for each, are in
[`secondary-components.md`](./secondary-components.md).

## Deferred by design

Each of these has a trigger, not a date.

| Deferred                                                | Revisit when                                                                                                                                                                                                                                                                                                                                                                                              |
| ------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Per-component CSS                                       | Bundle data shows the stylesheet is a real cost for a consumer.                                                                                                                                                                                                                                                                                                                                           |
| Plural forms                                            | The first component that needs them. Use `Intl.PluralRules` then.                                                                                                                                                                                                                                                                                                                                         |
| i18n extraction tooling                                 | The key count makes manual extraction painful. `BASE_MESSAGES` means extraction is optional, not required.                                                                                                                                                                                                                                                                                                |
| Monorepo packages                                       | Components need independent release cadences, or publishing is slow enough to matter.                                                                                                                                                                                                                                                                                                                     |
| Automated visual regression                             | A specific class of regression is escaping review.                                                                                                                                                                                                                                                                                                                                                        |
| Automated AT testing                                    | A testing vendor or budget becomes available.                                                                                                                                                                                                                                                                                                                                                             |
| Context instead of child cloning in `ToggleButtonGroup` | The group rebuilds each child, so it needs each child's `value` prop. A child that is a _component_ or a fragment hides it, and the group collapses to one empty button. It now logs an error, but the constraint is real. Revisit when a second group component needs the same behaviour: a context plus member registration removes the constraint, and the registration cost is amortised across both. |
| Per-subtree light and dark simultaneously               | Auto dark mode is decided on `:root`, so a `light` pin below the root cannot undo it. Plain CSS cannot express this. Revisit only if a real consumer needs it, and then likely with an explicit opt-out attribute rather than `:has()`.                                                                                                                                                                   |

## Explicitly out of scope

- **A theme provider for styling.** The architecture is CSS custom properties;
  `createTheme` generates them, and `UIReloadConfigProvider` carries default props only.
- **CSS-in-JS.** See `architecture.md` for the reasoning.
- **A monorepo.** See `architecture.md` for the trigger conditions.
- **Shipping a styled `sx` prop.** It would make every component a styling API
  surface to maintain.

## Long-term API stability

- Tokens, message key namespaces, and the export map shape are the stable surface.
  Changes to any of them are breaking.
- Component internals are not. `src/internal` may change in any release.
- Adding a component is a minor release. Adding an optional prop is a minor release.
  Changing or removing a prop, renaming a token, or changing a message namespace is a
  major release.
- `src/components/README.md` holds the conventions that keep a hundred components
  consistent. When it needs changing, change it there first.
