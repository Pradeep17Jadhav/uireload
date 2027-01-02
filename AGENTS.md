# AGENTS.md

Instructions for AI agents working in this repository.

Read this file before writing code. It describes how to build a component here, and
one rule that overrides everything else: **every component must be designed against
two real reference libraries, not against memory.** Designed against, never copied from:
UIReload is a standard library with its own look, its own tokens and its own code (section 4).

---

## 1. The rule: always consult both reference libraries

`../referenceUILibraries` holds read-only installs of the two libraries UIReload is
built to line up with:

| Library       | Packages                                                  | Installed |
| ------------- | --------------------------------------------------------- | --------- |
| MUI           | `@mui/material`, `@mui/icons-material`, `@emotion/*`      | 9.4.0     |
| SAP Fiori UI5 | `@ui5/webcomponents`, `@ui5/webcomponents-fiori`, `-base` | 2.27.2    |

Versions float on reinstall (caret ranges), so **always read the version from
`../referenceUILibraries/package.json` and from the installed `package.json` before
citing a number.** The authoritative copy of this guidance, including the read-only
rules, is `../referenceUILibraries/AGENTS.md`.

### When this rule applies

It applies to **every** new component and to every change to an existing component's
props, behaviour, keyboard handling, slots, or ARIA contract:

- Choosing the prop surface and its names.
- Deciding which states exist (`size`, `variant`, `loading`, ...) and their values.
- The keyboard contract, focus management, and the WAI-ARIA APG pattern.
- Slots / sub-components, and the DOM structure of each part.
- Default values, especially the non-obvious ones.

It does **not** apply to: refactors that do not touch the public surface, doc typos,
or `src/internal` changes that no component observes.

### Why two libraries, and why both

The two are genuinely different, and the difference is the point:

- **MUI** is React, prop-driven, theme-driven, heavily composed. It shows how a
  mature React library decomposes a component's API: own props vs. inherited, how
  variants are typed, how overrides work.
- **UI5** is Web Components, attribute-driven, token-driven, enterprise-oriented. Its
  `.d.ts` files carry far richer **JSDoc** than MUI's, and enumerate **styleable
  parts** (`@csspart`) and **events** explicitly. It is the better source for "what
  must this expose, and what does it do".

Use both: take the API decomposition from MUI, the documented behaviour, parts and
event vocabulary from UI5, and reconcile both against UIReload's own rules in
`src/components/README.md` and `docs/accessibility.md`. Where they disagree, the
**WAI-ARIA APG pattern wins**, then UIReload's conventions, then MUI's ergonomics,
then UI5's enterprise details.

### Never guess an API

Do not write a prop name, enum value, event name, or CSS part from memory. Confirm
it in the installed `.d.ts`. If a prop you want does not exist in either library,
that is a finding, not a problem: record it in the component's `README.md` and
implement it only if it serves the APG pattern.

---

## 2. How to look things up

Never read docs blindly. Navigate the installed packages.

### Base paths

```text
../referenceUILibraries/node_modules/@mui/material/
../referenceUILibraries/node_modules/@ui5/webcomponents/dist/
../referenceUILibraries/node_modules/@ui5/webcomponents-fiori/dist/
```

### MUI

| Need                  | Path                                                                           |
| --------------------- | ------------------------------------------------------------------------------ |
| Full component list   | `../referenceUILibraries/node_modules/@mui/material/index.d.ts`                |
| Props for a component | `../referenceUILibraries/node_modules/@mui/material/<Name>/<Name>.d.ts`        |
| Prop unions / enums   | the prop's union type in that same `.d.ts`                                     |
| Behaviour and slots   | `../referenceUILibraries/node_modules/@mui/material/<Name>/<Name>.js`          |
| Class-name contract   | `../referenceUILibraries/node_modules/@mui/material/<Name>/<name>Classes.d.ts` |
| Styling hooks         | `../referenceUILibraries/node_modules/@mui/material/styles/`                   |

MUI folders are `PascalCase` and contain `index.d.ts`, `<Name>.d.ts`, `<Name>.js`,
`<name>Classes.d.ts`, and `.d.mts` / `.mjs` twins. Read the `.d.ts` and `.js`, not
the `.d.mts`.

### Fiori UI5

| Need                      | Path                                                                                                                                                                        |
| ------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Full tag list             | list `../referenceUILibraries/node_modules/@ui5/webcomponents/dist/` and `.../webcomponents-fiori/dist/` — the filenames _are_ the tag list. There is no `dist/index.d.ts`. |
| Props, JSDoc, `@csspart`  | `../referenceUILibraries/node_modules/@ui5/webcomponents/dist/<TagName>.d.ts` (tag `ui5-button` → `Button.d.ts`)                                                            |
| Fiori-only tags           | `../referenceUILibraries/node_modules/@ui5/webcomponents-fiori/dist/<TagName>.d.ts` (e.g. `ShellBar.d.ts`)                                                                  |
| Enum values               | `../referenceUILibraries/node_modules/@ui5/webcomponents/dist/types/<PropName>.d.ts` (e.g. `types/ButtonDesign.d.ts`)                                                       |
| Machine-readable metadata | `../referenceUILibraries/node_modules/@ui5/webcomponents/dist/web-types.json` and `.../dist/custom-elements.json`                                                           |
| CSS custom properties     | `--sap-*` variables; `@csspart` names in the `.d.ts`                                                                                                                        |

Notes:

- UI5 components are Custom Elements, so you set **attributes**, not React props:
  `<ui5-button design="Emphasized" icon="add">`, `disabled=""`. Enums use the exact
  casing from the `.d.ts` (`design="Emphasized"`, not `"emphasized"`).
- UI5 events are `ui5-<component>-<something>` (e.g. `ui5-item-click`).
- A `*Template` class usually pairs with each tag (e.g. `CardTemplate`); it is the
  render template, not something to use directly.
- Do not edit anything under `node_modules/`. They are read-only references.

### Worked example: designing a Button

1. **MUI props** — `../referenceUILibraries/node_modules/@mui/material/Button/Button.d.ts`
   shows `ButtonOwnProps`: `color`, `variant`, `size`, `fullWidth`, `loading`,
   `loadingIndicator`, `startIcon`, `endIcon`, `href`, `disableElevation`,
   `disableFocusRipple`, plus `OverridableComponent` (so `component` decides the
   rendered element). That is the **API decomposition** reference.
2. **UI5 behaviour, parts, events** — `.../@ui5/webcomponents/dist/Button.d.ts` shows
   `design: \`${ButtonDesign}\``, `disabled`, `icon`and`type`; the styleable parts
`@csspart button`, `@csspart icon`and`@csspart endIcon`; and the `click`and`active-state-change`events. That is the **exposed surface and behaviour**
reference.`.../webcomponents/dist/types/ButtonDesign.d.ts` holds the legal designs.
3. **Reconcile** against `src/components/README.md`: keep only what the APG button
   pattern and UIReload's conventions need, rename to UIReload's own token vocabulary,
   render state as `data-*`, drop theme-driven props, and skip Material-isms like
   ripples and elevation.
4. **Cite** in the component `README.md`: which file and symbol backed each
   non-obvious choice.

---

## 3. Finding the counterpart component in each library

Most UIReload components have a close analogue in both libraries. Read the analogue
before designing. These are the usual starting points (verify the exact filename
before relying on it):

| UIReload component                      | MUI                                                   | Fiori UI5                                                                 |
| --------------------------------------- | ----------------------------------------------------- | ------------------------------------------------------------------------- |
| `button`                                | `material/Button`                                     | `webcomponents/dist/Button.d.ts`                                          |
| `icon-button`                           | `material/IconButton`                                 | `webcomponents/dist/Button.d.ts` (`icon`)                                 |
| `dialog`                                | `material/Dialog`                                     | `webcomponents/dist/Dialog.d.ts`                                          |
| `select`                                | `material/Select`                                     | `webcomponents/dist/Select.d.ts`                                          |
| `text-input`                            | `material/TextField`                                  | `webcomponents/dist/Input.d.ts`                                           |
| `checkbox`                              | `material/Checkbox`                                   | `webcomponents/dist/CheckBox.d.ts`                                        |
| `radio-group`                           | `material/RadioGroup`                                 | `webcomponents/dist/RadioButton.d.ts`                                     |
| `switch`                                | `material/Switch`                                     | `webcomponents/dist/Switch.d.ts`                                          |
| `slider`                                | `material/Slider`                                     | `webcomponents/dist/Slider.d.ts`                                          |
| `card`                                  | `material/Card`                                       | `webcomponents/dist/Card.d.ts`                                            |
| `accordion`                             | `material/Accordion`                                  | `webcomponents/dist/Panel.d.ts`                                           |
| `tabs`                                  | `material/Tabs`                                       | search `dist/` for `*Tab*.d.ts`                                           |
| `popover` / `menu`                      | `material/Popover`, `Menu`                            | `webcomponents/dist/Popover.d.ts`, `Menu.d.ts`                            |
| `tooltip`                               | `material/Tooltip`                                    | `webcomponents/dist/Tooltip.d.ts`                                         |
| `progress`                              | `material/LinearProgress`                             | `webcomponents/dist/ProgressIndicator.d.ts`                               |
| `alert` / `banner`                      | `material/Alert`                                      | `webcomponents/dist/MessageStrip.d.ts`                                    |
| `text`                                  | `material/Typography`                                 | `webcomponents/dist/Title.d.ts`                                           |
| `icon`                                  | `material/SvgIcon`                                    | `webcomponents/dist/Icon.d.ts`                                            |
| `shell` / `app-bar`                     | `material/AppBar`, `Toolbar`                          | `webcomponents-fiori/dist/ShellBar.d.ts`                                  |
| `side-nav`                              | `material/ListItemButton`                             | `webcomponents-fiori/dist/SideNavigation.d.ts`                            |
| `breadcrumbs`                           | `material/Breadcrumbs`                                | `webcomponents/dist/Breadcrumbs.d.ts`                                     |
| `badge`                                 | `material/Badge`                                      | `webcomponents/dist/ButtonBadge.d.ts`                                     |
| `number-field`                          | none; `material/InputBase`                            | `webcomponents/dist/StepInput.d.ts`                                       |
| `search-field`                          | none; `material/InputBase`                            | `webcomponents-fiori/dist/Search.d.ts`                                    |
| `combobox`, `multi-combobox`            | `material/Autocomplete`                               | `webcomponents/dist/ComboBox.d.ts`, `MultiComboBox.d.ts`                  |
| `date-range-field`                      | none in `material`                                    | `webcomponents/dist/DateRangePicker.d.ts`                                 |
| `file-upload`                           | none                                                  | `webcomponents/dist/FileUploader.d.ts`                                    |
| `snackbar`, `toaster`                   | `material/Snackbar`                                   | `webcomponents/dist/Toast.d.ts`                                           |
| `table`, `data-table`                   | `material/Table`, `TableSortLabel`, `TablePagination` | `webcomponents/dist/Table.d.ts`                                           |
| `empty-state`                           | none                                                  | `webcomponents-fiori/dist/IllustratedMessage.d.ts`                        |
| `confirm-dialog`                        | `material/Dialog`                                     | `webcomponents/dist/Dialog.d.ts`                                          |
| `button-group`, `split-button`          | `material/ButtonGroup`                                | `webcomponents/dist/SplitButton.d.ts`                                     |
| `avatar-group`                          | `material/AvatarGroup`                                | `webcomponents/dist/AvatarGroup.d.ts`                                     |
| `progress-ring`                         | `material/CircularProgress`                           | none                                                                      |
| `rating`                                | `material/Rating`                                     | `webcomponents/dist/RatingIndicator.d.ts`                                 |
| `time-field`, `date-time-field`         | none in `material`                                    | `webcomponents/dist/TimePicker.d.ts`, `DateTimePicker.d.ts`               |
| `color-picker`                          | none                                                  | `webcomponents/dist/ColorPicker.d.ts`, `ColorPalettePopover.d.ts`         |
| `tree`                                  | none in `material`                                    | `webcomponents/dist/Tree.d.ts`, `TreeItem.d.ts`                           |
| `toolbar`                               | `material/Toolbar` (layout only)                      | `webcomponents/dist/Toolbar.d.ts`, `ToolbarButton.d.ts`                   |
| `carousel`                              | `material/MobileStepper`                              | `webcomponents/dist/Carousel.d.ts`                                        |
| `splitter`                              | none                                                  | none                                                                      |
| `bottom-nav`                            | `material/BottomNavigation`                           | none                                                                      |
| `expandable-text`                       | none                                                  | `webcomponents/dist/ExpandableText.d.ts`                                  |
| `app-shell`, `page-header`              | `material/AppBar`                                     | `webcomponents-fiori/dist/NavigationLayout.d.ts`, `DynamicPageTitle.d.ts` |
| `wizard`, `timeline`                    | `material/Stepper`                                    | `webcomponents-fiori/dist/Wizard.d.ts`, `Timeline.d.ts`                   |
| `notification-list`, `user-menu`        | none                                                  | `webcomponents-fiori/dist/NotificationList.d.ts`, `UserMenu.d.ts`         |
| `checkbox-group`                        | `material/FormGroup`                                  | none                                                                      |
| `transition`                            | `material/Fade`, `Grow`, `Zoom`, `Slide`              | none                                                                      |
| `loading-overlay`                       | `material/Backdrop`                                   | `webcomponents/dist/BusyIndicator.d.ts`                                   |
| `password-field`, `one-time-code-field` | none; `material/InputBase`                            | `webcomponents/dist/Input.d.ts`                                           |

If a component is not listed, look in `docs/references.md` for what was read for it, then find it in `@mui/material/index.d.ts` and by listing
the UI5 `dist` folders. Most MUI components are `PascalCase` folders named after the
component; most UI5 tags are `PascalCase` `.d.ts` files.

**Cite the file and symbol you actually read.** When a choice is non-obvious, note
the path so it can be reviewed later (e.g. "enum values from
`@ui5/webcomponents/dist/types/ButtonDesign.d.ts`").

---

## 4. What to take from them, and what to reject

**Copy nothing.** No CSS, markup, wording, names, data or design values from a reference library, from an
application or website, or from a screenshot someone sends as an example. An application shows which
_need_ to cover; the component is then drawn from UIReload's own primaries and tokens, with neutral example
content. Other people build on this library and adjust it, so nothing in it may belong to someone else.

UIReload is not a Material clone and not a Fiori clone. Borrow the **API thinking**
and the **documented behaviour**; reject the **implementation machinery**.

### Take

- The prop surface and its **decomposition**: own props vs. inherited vs. native DOM
  attributes.
- Typed enums, their allowed values, and their default values, including the
  reasoning behind a non-obvious default.
- The **keyboard contract** and the focus-management strategy for the widget.
- The set of **events** a component should surface, and their names.
- The **slots / sub-components** a component needs to be usable.
- Documented edge cases and platform behaviour.

### Reject

These are deliberate architectural decisions here, not oversights:

| Reject                                                          | Why (source of truth)                                                          |
| --------------------------------------------------------------- | ------------------------------------------------------------------------------ |
| `sx` prop, `styled()`, Emotion, CSS-in-JS                       | `docs/roadmap.md` — consumer-owned theming, zero runtime CSS-in-JS             |
| Theme provider or context                                       | `docs/roadmap.md` — theming is CSS custom properties                           |
| `color` / `variant` as a theme-key string union                 | There is no provider and no palette to key into; use `data-*` + our own tokens |
| Ripples, elevation, Material motion                             | The surface is a plain CSS custom-property contract                            |
| `--sap-*` or `--mui-*` custom property names                    | Our tokens are `--uir-*`; see `src/theme/tokens.css`                           |
| MUI `classes` / `components` override objects                   | State is expressed as `data-*`; see `src/components/README.md`                 |
| Any added runtime dependency                                    | `tests/package-structure.test.ts` fails the build                              |
| Nesting a UI5 Custom Element inside MUI layout expecting layout | Two different rendering models; keep them in separate layers                   |

The mapping between the two paradigms, one line each:

- MUI **props** -> UIReload **props**, minus the theme-driven ones.
- MUI **classes** / UI5 **`@csspart`** -> UIReload **`data-*` attributes** on
  `uir-<component>` classes.
- MUI **theme** / UI5 **`--sap-*` tokens** -> UIReload **`--uir-*` tokens** in
  `src/theme/tokens.css`.
- MUI **`sx`** / UI5 **inline styles** -> UIReload **`className` + `style` on the
  root only**; there is no `sx`.
- MUI **event handlers** / UI5 **Custom Events** -> UIReload **React handler props**,
  composed with `composeHandlers` so the consumer runs first and can
  `preventDefault()` to opt out.

---

## 5. Playbooks

Five playbooks: adding a component, changing one, adding icons, the theme checklist every
stylesheet is held to, and adding a secondary component. Two checklists follow them: mistakes made
before (5.6), and the browser check (5.7). Each step names the file or command that does it. `DEVELOPMENT.md` has the
same workflow for people; this section is the version for agents and does not skip steps.

### 5.1 Adding a component

1. **Find the pattern.** Identify the WAI-ARIA APG pattern: required role, states, properties and
   keyboard behaviour. The APG is the specification, not a suggestion.
2. **Read both references** (sections 1 to 4): the MUI counterpart for the prop surface, defaults
   and slots, and the UI5 counterpart for behaviour, `@csspart`s, events and enum values. Write down
   the reconciled design (props, states, keyboard table, parts, defaults) and mark anything neither
   covers. Record the provenance in `docs/references.md` only.
3. **Copy the template.**

   ```bash
   cp -r src/components/_template src/components/thing
   # rename every `example` / `Example` occurrence to `thing` / `Thing`
   npm run sync:exports
   ```

4. **Types first** (`thing.types.ts`): own props with JSDoc and `@default` for each; `tone?: Tone`,
   `variant?: Variant` and `size?: Size` from `src/foundations.ts` where the component has them
   (never a local union); a `ThingPart` union naming every styled element;
   `classNames?: PartClassNames<ThingPart>`, plus `slotProps` where a part takes props; `as` if the
   component can render as a link or another element. Export every one of these types from `index.ts` and
   from `src/index.ts`.
5. **Markup** (`thing.tsx`): `uir-thing` on the root and `uir-thing__<part>` on each part, merged
   with `classNames`; every visual state as a `data-*` attribute (`data-size`, `data-variant`,
   `data-tone`, `data-disabled`, `data-open`, `data-active`, ...), never a modifier class; user-visible
   strings from `src/i18n/base-messages.ts` under a `thing.*` namespace; no DOM reads during render.
   A label, title or helper text must work when the caller passes no `id`: generate one with `useSafeId`
   from `src/internal`, and let the caller's own `id` win. Write the comment above the `export` as
   section 8.1 describes, with an example.
6. **Stylesheet** (`thing.css`): wrapped in `@layer uireload.components`, logical properties only,
   and every value from a token, following the theme checklist in 5.4. Expose the values a consumer
   will want to change as component variables read with a global fallback and never declared:
   `var(--uir-thing-radius, var(--uir-control-radius))`. Tone comes from `--uir-tone*` (set per
   `data-tone`), so all seven tones work without seven rule blocks. Add `@media (forced-colors:
active)` rules wherever colour carries meaning, and make motion collapse under reduced motion
   (duration tokens do this for you).
7. **Schemes and direction:** check the CSS works in `light`, `dark` and `high-contrast`, under both
   densities and in `dir="rtl"`; a chevron or slide that points one way needs an RTL rule.
   **Search engines:** links and text that open later stay in the HTML, a destination is an `<a href>` with a text in it,
   and the component has a place in the table of `docs/seo.md` ("Search engines" in section 5.6).
8. **Tests** (`thing.test.tsx`): rendering, every prop, keyboard paths, controlled and uncontrolled
   state, ARIA, RTL, `classNames` reaching each part, and every row of section 5.6 that applies. Your
   stories are tests too: `tests/stories-server.test.ts` renders each one without a browser, and
   `tests/stories-browser.test.tsx` hydrates each one and runs axe. Contrast and target size are not
   automatic: add the component to `tests/contrast.test.ts` or `tests/target-size.test.ts` if it brings
   a new colour pair or a small target.
9. **Stories** (`thing.stories.tsx`): one per state that matters (every variant, tone and size,
   disabled, invalid, loading, open), importing from `uireload/components/thing`. On the docs page
   (`thing.mdx`), give each example one or two short sentences above it: what it shows and when to use it.
10. **Render the example** from the comment, in a story or a scratch test, and look for console warnings,
    axe violations and missing parts. Compiling is not enough: rendering the examples is what exposed
    labels that were not connected and a title that did not show.
    Then look at every story in a real browser (section 5.7). jsdom lays nothing out, so no test sees
    an overlap, a clipped label or a page that scrolls sideways.

11. **README** (`README.md` beside it): props table matching the types, "On phones and tablets" where something changes there, parts and `classNames` keys,
    `data-*` attributes, component variables, keyboard, accessibility notes and gaps. No reference
    library names.
12. **Finish:** `npm run sync:exports`, `npm run verify`, a CHANGELOG entry under `[Unreleased]`
    (`Added`), and the component in the README component tables.

### 5.2 Changing an existing component

1. **Read before editing:** the component's README, its types and its tests. The README is the
   contract; if the change contradicts it, the change is a decision, not a fix.
2. **Classify the change** before writing it:

   | Change                                                                                                                                                                                                    | Release                            |
   | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------- |
   | Bug fix that restores documented behaviour                                                                                                                                                                | patch                              |
   | New optional prop, new part, new `data-*` attribute, new component variable, new token                                                                                                                    | minor                              |
   | Changed default, renamed or removed prop, part, `data-*` attribute, class, component variable or token, changed message key, changed keyboard behaviour, a markup change that breaks the documented parts | major (breaking)                   |
   | Visual change with the same API                                                                                                                                                                           | minor, called out in the CHANGELOG |

   The library is stable since 1.0.0, so a breaking change waits for the next major release. Until then, add the new
   way beside the old one, mark the old one `@deprecated`, and add a row to `docs/next-major.md`. That file is
   the to-do list of the next major release. Put a breaking change there too when it has no way beside the old one.

3. **Keep the conventions while you are there:** a hard-coded value you touch becomes a token
   (`npm run lint:css` will insist), a modifier class becomes a `data-*` attribute, and a missing part
   class or `classNames` key gets added.
4. **Test the change first:** a failing test that reproduces the bug or pins the new behaviour, then
   the fix. Never loosen an existing assertion to make a change pass; if one is wrong, say why in the
   commit.
   Read the rows of section 5.6 that match what you touch. If the bug is of a kind not listed there, look
   for it in the other components, and add a row.

5. **Update everything that describes it:** README (props, defaults, parts, variables, keyboard, "On phones and tablets"), the
   component's comment and its example, prop comments and `@default`s, the `.mdx` page, stories, `docs/seo.md` and the
   "Search engines" part of the README and the `.mdx` page when it changes what is in the HTML, and a CHANGELOG entry (`Fixed`, `Changed`, or `Breaking` with a
   migration note).
6. **Finish** with `npm run verify`.

### 5.3 Adding icons

1. **Check it is missing:** search the lookup table in `src/icons/README.md` for the familiar name;
   most requests are an existing glyph under another name, which only needs a new alias.
2. **Draw it** in the right `scripts/icons/glyphs/*.mjs` file with the helpers in
   `scripts/icons/lib.mjs` (`circle`, `rect`, `line`, `poly`, `arc`, ...). The grid is 24 units with a
   2-unit margin, at the set's one stroke weight (1.75). Wrap each piece in its role (`S` solid body,
   `L` line, `K`/`KF` knockouts, `O`, `F`, `G`; see `GlyphRole` in `src/icons/_create-icon.tsx`).
   Original path data only: never copy another icon set's paths.
   **Logos of other companies** are the one exception to the style of the set, and not to this rule. They go in
   `09-brands.mjs`, as one solid `F` form in one colour, with no `Filled`/`Outlined` pair and no redrawing in
   the set's stroke. Draw the real shape yourself from plain geometry, compare it with the published logo, and
   leave out any that you cannot match: never ship an approximate logo, and never take a file or path data from an
   icon set or from the company. Add `Logo` to a name that means something else (`XLogo`, `AppleLogo`). Record the
   logo, or why it is missing, in `docs/brand-logos.md`, and add it to "Brands" in `icons.stories.tsx`.
3. **Name it by the set's rules, even when the request gives a name.** A requested name is a
   description, not the final name. If it breaks a rule below, use the conforming name and report the
   old and new names side by side.
   - PascalCase, no separators, and no `Filled`/`Outlined` in the glyph name: the build adds it.
   - Name the object or action itself, not its category or where it is used: `Hexagon`, `Circle` and
     `Cube`, not `ShapeHexagon` or `PickerCube`. Add a word only when the bare name is too vague
     (`DiagonalLine`, not `Line`), and follow an existing family (`Arrow*`, `*Chart`, `*Line`).
   - Check the neighbours first. If an existing icon already draws the same thing, do not add a second
     one: use it, and give it the new name as an alias.
   - List every familiar name it answers to as an alias. An alias belongs to one glyph only, and is a
     row in the lookup table, not something a consumer can import.
4. **Ship every form the glyph can have.** Anything that encloses an area (a hexagon, a heart, a badge,
   a device) is drawn with an `S` body, so it ships as `<Name>Filled` **and** `<Name>Outlined`; interior
   detail is `K`/`KF`, so the filled form cuts it out. Do not draw a closed shape with `L` only: that
   ships the outline alone. A bare name is only for a glyph with nothing to fill (a line, an arrow, a
   zigzag) or one whose filled form would be unreadable; say which in your summary.
5. **Generate:** `node scripts/icons/build.mjs` validates names, aliases and coordinates, then writes
   the modules, `src/icons/_set.ts` and the lookup table. Review both forms on a contact sheet with
   `node scripts/icons/build.mjs --sheet-only --sheet sheet.html`.
6. **Categorise:** if no pattern in `CATEGORIES` in `src/icons/icons.stories.tsx` matches the new
   name, it lands in "Places and life"; extend the right category's pattern instead.
7. **Finish:** `npm run sync:exports`, then `npm run verify`. `src/icons/icons.test.tsx` checks every
   module stays inside its viewport and paints only `currentColor`;
   `tests/package-structure.test.ts` checks the Filled/Outlined pairing. Add a CHANGELOG entry.

### 5.4 Theme consistency checklist

A new component looks native when it uses the same tokens as the rest. Use this table instead of
picking values; if a value you need is not here, add a token to `src/theme/tokens.css` (with a
`TOKENS` entry and `createTheme` support) rather than writing a literal. The full list with defaults
is the token reference in `docs/theming.md`.

| Dimension            | Use                                                                                                                                                                                                                        |
| -------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Control height       | `--uir-control-height-{sm,md,lg}` per `data-size`; never below 24px. They grow on a touch screen by themselves                                                                                                             |
| Touch                | `--uir-touch-row` for a row of a list, `--uir-touch-part` for a small button inside a control, `--uir-field-font-size-min` for the text of a field, each inside a `max()` with your own size                               |
| Control padding, gap | `--uir-control-pad-inline-*`, `--uir-control-pad-block-*`, `--uir-control-gap`                                                                                                                                             |
| Other spacing        | `--uir-space-N` (fixed: `--uir-space-4` is 4px, `--uir-space-8` 8px, ...); `--uir-space` only for rhythm that should follow density                                                                                        |
| Radius               | Controls `--uir-control-radius`; surfaces `--uir-radius-lg`; small marks `--uir-radius-xs`/`-2xs`; round `--uir-radius-pill`; never a raw `border-radius`                                                                  |
| Borders              | `--uir-border-width` hairlines in `--uir-border`; `--uir-border-strong` for field outlines; `-medium`, `-thick`, `-heavy` for small controls, emphasis and tone bars                                                       |
| Glyphs drawn in CSS  | `--uir-stroke-width`, `--uir-stroke-width-thick`, sized with `--uir-glyph-size-*` (em) or `--uir-icon-size-*`                                                                                                              |
| Surfaces and text    | `--uir-surface`, `--uir-surface-raised`, `--uir-surface-sunken`; `--uir-text`, `--uir-text-muted`, `--uir-text-disabled`                                                                                                   |
| Tone                 | `--uir-tone`, `--uir-tone-soft`, `--uir-tone-border`, ... set per `data-tone`; never a tone's hex                                                                                                                          |
| Elevation            | `--uir-shadow-xs` to `-xl` (popups `-lg`, dialogs `-xl`); `-handle`, `-thumb`, `-inset` for controls                                                                                                                       |
| Typography           | `--uir-font-family`; sizes `--uir-font-size-*` or `--uir-control-font-size-*`; weights `--uir-font-weight-*` or `--uir-control-font-weight`; `--uir-line-height-*`; `--uir-letter-spacing-*`; headings `--uir-heading-N-*` |
| Focus                | The global `:focus-visible` ring (`--uir-focus-ring-*`); `--uir-focus-halo-width` for a field's pointer-focus halo; never a custom ring colour                                                                             |
| Motion               | `--uir-duration-fast` (hover), `-quick` (toggles), `--uir-duration` (default), `-slow` (expand, enter); `--uir-easing`, `-out`, `-emphasized`. Animate `transform`/`opacity`.                                              |
| Layers               | `--uir-z-index-raised`/`-focus` inside a component; `--uir-z-index-overlay`, `-toast`, `-tooltip` for portals                                                                                                              |
| Opacity              | `--uir-disabled-opacity` for disabled; `--uir-opacity-N` otherwise                                                                                                                                                         |
| Panels               | `--uir-size-*` for menu, popover, drawer and dialog dimensions; `--uir-container-*` for page-width containers; `--uir-measure*` for text width                                                                             |

States follow `docs/foundations.md` section 5: hover gated on `(hover: hover) and (pointer: fine)`,
focus on `:focus-visible`, disabled with `--uir-disabled-opacity` and `pointer-events` left intact.

### 5.5 Adding a secondary component

A secondary component is a ready-made block built from primary ones, such as `StatGroup` or `FilterBar`. The
rules are in "Primary and secondary components" in `src/components/README.md`, and the list of what to build
next is in `docs/secondary-components.md`.

1. **Check it is worth having:** it shows one kind of content that many products need. If a primary with a
   few props covers it, do not add it.
2. **List the primaries it is made of.** If one is missing something, fix or extend the primary first
   (section 5.2). Do not work around it in the block, because every other user of the primary has the same
   problem. If the fix has to wait, record it in `docs/roadmap.md`.
3. **Follow 5.1** with these differences: take data (`items`, `title`, `actions`), render lists, buttons,
   links and inputs through the primaries and never as raw elements, and lay out by the block's own width.
4. **Use tokens for everything**, with no number multiplied into a token, no viewport unit and no percentage
   in a `color-mix`. If a step is missing, add a token.
5. **Add its folder name to `SECONDARY`** in `tests/secondary-components.test.ts`, which checks steps 3 and 4,
   and put its stories under `Secondary components/`.
6. **Move it from Next to Built** in `docs/secondary-components.md`. Ideas you had on the way go in Next.

### 5.6 Mistakes made before

A review of the whole library found the same few mistakes again and again. Check a new component against
every row that applies, and write a test for it. Rows marked **(tested)** fail the build by themselves, in
`tests/component-guards.test.ts` or the story suites. The rest are yours to check.

**Surfaces and focus**

| Do                                                                                                                                                                                               | Because                                                                                                                                 |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------- |
| Close a surface with `useDismiss`, never with your own Escape or outside-press listener. Pass `modal` when it blocks the page. **(tested)**                                                      | It keeps the stack of open surfaces. Without it, one Escape closed a `Dialog` and the list open inside it.                              |
| Try the component inside a `Dialog` and a `Drawer`, and with a `Select` open inside it. Use the `--uir-z-index-*` layers as they are, with no `+ 1`.                                             | Lists were drawn behind the surface they opened from.                                                                                   |
| Give focus back to what opened the surface, however it closes, and move focus in once, on opening.                                                                                               | Focus was lost after an action, or jumped to the first control on every key typed.                                                      |
| Give a portalled surface `dir={portalDirection(anchor, surface)}`.                                                                                                                               | A portal leaves the anchor's subtree and loses its direction.                                                                           |
| Set and clear what a surface holds, such as a search, from `open` itself and not in the handlers of its own buttons.                                                                             | A caller who controlled `open` got yesterday's search and the wrong column.                                                             |
| Call `.focus({ preventScroll: true })`, except on an item that must scroll into view, such as a tab.                                                                                             | The page jumped, or a focused tab stayed out of sight.                                                                                  |
| In a roving group, always leave one item in the tab order, also when the selected one is disabled, missing or arrives later.                                                                     | The whole group could not be reached.                                                                                                   |
| Leave keys pressed with Alt, Ctrl or Command alone: `if (hasModifier(event)) return;`. A shortcut goes through `matchesHotkey`. **(tested)**                                                     | Alt and Left, which goes back a page, moved the choice in ten components.                                                               |
| Act only on keys that come from the component's own controls, when a caller can put anything inside it.                                                                                          | A text field in an option of `RadioGroup` lost its arrow keys and changed the choice.                                                   |
| Ask `src/internal/dom.ts` what has the focus, where an event started and whether something is an element. No `document.activeElement`, `document.body` or `instanceof HTMLElement`. **(tested)** | In a shadow root the document sees only the host, and an element of an iframe is of another class. Tab stood still in a `Dialog` there. |
| Listen on the document of the component, `useSurfaceDocument()` or `documentOf(node)`, and read `targetOf(event)`.                                                                               | An iframe has a document of its own, and a press in a shadow root says that it came from the host.                                      |
| Write `.uir-x:dir(rtl)` and not `[dir="rtl"] .uir-x`. **(tested)**                                                                                                                               | A selector in a shadow root cannot see the `dir` of its host.                                                                           |
| Say things with `useAnnounce()`, and let a floating label come from `fieldLabel()` with the styles in `src/internal/floating-notch.css`.                                                         | The app's `container` decides where a message is read from. Six fields had a copy of the same 80 lines.                                 |
| Handle only the arrow keys of the component's own axis, and let the others scroll.                                                                                                               | A horizontal `TabBar` took the up and down arrows.                                                                                      |

**Names and descriptions**

| Do                                                                                                                                                         | Because                                                                                |
| ---------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------- |
| Let the caller's `aria-label` and `aria-labelledby` win over a built-in name, and put them on the element that has the role.                               | They were overwritten, or landed on a root with no role, where nothing reads them.     |
| Read `useFieldContext()` in every form control: id, label, description, `required`, `invalid`, `disabled`. Own props win. **(tested)**                     | Five controls ignored the `FormField` around them, so they had no name.                |
| Give words that only sighted users see (optional, an error, a chosen value) to screen readers too, as part of the name or with `aria-describedby`.         | `Stepper` and `Select` showed them and announced nothing.                              |
| Read every built-in string with `useTranslator(messages)`, and translate it in `src/locales`.                                                              | Half of the strings could not be translated, because components read the English ones. |
| Reset a form field with its form: pass the third value of `useControllableState` to `useFormReset`.                                                        | Every field kept its value when the form was reset.                                    |
| Give every part in the `Part` type its class and `slotProps`, and make every prop change something. Add the component to `tests/component-props.test.tsx`. | Buttons inside `Tour`, `LoadingOverlay` and `QRCode` ignored their `slotProps`.        |
| Say what happened with `announce()`, not with a live region of the component's own.                                                                        | Messages from behind a modal were never read.                                          |
| Keep the name when content is swapped: an image that fails, a loading state, a collapsed label.                                                            | `Avatar` lost its name with its image.                                                 |
| Make content that is covered or loading `inert`.                                                                                                           | Links under a loading `Tile` still took focus.                                         |

**Events and values**

| Do                                                                                                                                                          | Because                                                                                                                          |
| ----------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| Ignore keys while `event.nativeEvent.isComposing` in anything with a text input. **(tested)**                                                               | Enter accepts composed Japanese, Chinese and Korean text. It also submitted it.                                                  |
| Report a change only when the value changed, once, and never `null` on the way to a new value.                                                              | Callers saved the same value again, or cleared it.                                                                               |
| Put `disabled` and `loading` in front of every path: click, keyboard, drop, and a component rendered as a link.                                             | A disabled link ran `onClick`, and a drop on a disabled upload left the page.                                                    |
| Take `ref` with `forwardRef`, and not from the props. **(tested)**                                                                                          | React 18 does not pass it as a prop, and says nothing: eleven components had no `ref` there, so focus did not go into a popover. |
| Pass `form` on to a hidden input, together with `name`.                                                                                                     | A field outside its form was not sent with it.                                                                                   |
| Forward `ref`, `id` and every native handler in every branch that returns markup. Compose handlers with `composeHandlers` and refs with `composeRefs`.      | `Chip`, `Popover` and `Snackbar` dropped them in some of their forms.                                                            |
| Validate after the user has typed or left the field, not before.                                                                                            | Fields showed an error on text nobody typed.                                                                                     |
| When an answer arrives late, look where the focus is and what is being asked now before you act on it.                                                      | `EditableText` took the focus back from the next field, and `MentionField` offered the answer to another sign.                   |
| Listen on the window for the end of a press or drag, and stop timers at a limit and on unmount.                                                             | A `NumberField` button held at its limit went on repeating.                                                                      |
| Ignore an answer from an earlier opening, and handle a caller's promise that rejects or callback that throws.                                               | A slow `ConfirmDialog` answer closed the next dialog.                                                                            |
| Test the edges: an empty list, one item, no value, `min` equal to `max`, `0`, a decimal step, all items disabled, items that arrive or go while it is open. | Most of the wrong values were at an edge.                                                                                        |

**Servers, languages and direction**

| Do                                                                                                                              | Because                                                                                           |
| ------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------- |
| Read no browser global while rendering, `CSS.escape` included. Build an id from a value with `idPart`. **(tested)**             | `TabBar` and `RadioGroup` threw on a server.                                                      |
| Format and parse dates only with `src/internal/date.ts`. **(tested)**                                                           | A bare `Intl.DateTimeFormat` uses the locale's calendar, so Persian and Thai showed other months. |
| Format numbers, plurals and sorted text with `src/internal/intl.ts`, never with `new Intl` or `toLocaleString`. **(tested)**    | A formatter is slow to make, and components made new ones for each cell on each redraw.           |
| Never build a word from parts, such as a translated word and an "s". Give it a message of its own.                              | `Pagination` was called "Seites" in German.                                                       |
| Mirror the pointer in right-to-left: measure from the right edge, and flip an animation that moves along the line.              | Dragging a `Slider` moved it the wrong way.                                                       |
| Write every number and percentage that is shown or announced with the formatters of the locale, also a page number or a rating. | Arabic pages had Latin digits in `Pagination`.                                                    |
| Compare typed text with `foldText`, and trim it.                                                                                | Typing "e" did not find "École", and a space at the end found nothing.                            |
| Give a message with a number in it a separate form for one.                                                                     | "1 files".                                                                                        |

**Search engines**

[`docs/seo.md`](./docs/seo.md) has the reasons and the sources. `tests/seo.test.ts` reads every story as a crawler does.

| Do                                                                                                                                                               | Because                                                                                          |
| ---------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| Keep links and text that open later in the HTML, with `hidden`. Render nothing only where the content is an action or a surface. **(tested for the navigation)** | The links inside a closed `Navbar` item, and the middle steps of `Breadcrumbs`, were in no page. |
| Give a link text, also when it shows an icon: `uir-visually-hidden` next to `aria-label`. **(tested)**                                                           | The way back in `PageHeader` was a link with no words for a search engine.                       |
| Hide a closed panel of text with `FoundPanel`, so that find in page and a search result can open it.                                                             | Closed panels of `Accordion` and `TabBar` could not be found.                                    |
| Give every item with an `href` a `target` and a `rel`, and set neither by yourself.                                                                              | A link in `Navbar` could not be `nofollow`.                                                      |
| Draw pictures with `<img>` and a real `alt`, never as a CSS background. Put `loading` before `src`. **(tested in part)**                                         | The pictures of `ImageViewer` had an empty `alt`.                                                |
| Place a new component in the table of `docs/seo.md`. **(tested)**                                                                                                | It is the list of what a search engine gets from each.                                           |

**Speed and shared code**

| Do                                                                                                                                | Because                                                                    |
| --------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------- |
| Look in `src/internal` before you write a helper. Use `isRenderable` to ask if a slot is filled, never a copy of it. **(tested)** | Nineteen copies of it did not agree on an empty string.                    |
| Memoise the marks of a large grid, and change only the active one when the pointer moves.                                         | Each move over a `HeatmapChart` made every cell again.                     |
| Default an array prop to a constant outside the component, not to `[]`, when a `useMemo` or an effect depends on it.              | `CommandPalette` and `SideNav` worked everything out again on each redraw. |
| Keep the old object in state when a measurement gives the same values. `keepSame` does it for positions.                          | `Popover` and `Tooltip` drew twice on each scroll.                         |

**Styles**

| Do                                                                                                                                                                      | Because                                                                                                             |
| ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| Set `font-family: var(--uir-font-family)` wherever you set a font size. **(tested)**                                                                                    | `FormField` labels showed in the page's own font.                                                                   |
| Give a part no size or padding while it has `uir-visually-hidden`: use `:not(.uir-visually-hidden)`.                                                                    | Component rules win over that class. A hidden label 100% wide made the page scroll sideways.                        |
| Decide what happens when the content does not fit: wrap, scroll inside the component, or truncate.                                                                      | `Stepper` markers sat on top of the labels.                                                                         |
| Check that a part which appears now and then (an error, a hint, a count) does not move its neighbours.                                                                  | An error lifted one `Stepper` marker off the line.                                                                  |
| Make a painted cell or cover, such as a pinned column, take the hover and selected colours of what it covers.                                                           | The pinned cell stayed plain in a selected row.                                                                     |
| Make every size prop reach the element that is drawn, alone and together (`width`, `height`, each `size` and `variant`), and give the shape a default size.             | A 64px circular `Skeleton` was drawn at 40px, and a `rounded` one had no height.                                    |
| Give a rule that changes another component more weight than the rule it changes, such as `.uir-thing .uir-button.uir-button`.                                           | The styles of each component are a file of their own too, and an app can load them in any order.                    |
| Use a class of another component only with an import of it, or of its part in `src/internal`. **(tested)**                                                              | The build finds out from that which styles a component brings.                                                      |
| Give each state that is shown by colour a shape, border or `forced-colors` rule as well.                                                                                | A pressed `ToggleButton` could not be read in high contrast.                                                        |
| Look at the high contrast scheme. Its soft colours are the page colour and its shadows are empty, so a selected or soft part needs a border there. **(tested in part)** | The selected pill of `TabBar` and `ToggleButtonGroup` was gone, because `none` in a list of shadows drops the list. |

**Phones, tablets and touch**

| Do                                                                                                                                                                                                                                                                                                      | Because                                                                                                                            |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| Make it work from 320px up, with a finger as well as a mouse. Put it in a small, a middle and a wide place before you call it done.                                                                                                                                                                     | Components were only looked at on a desktop. At 360px, 22 stories were wider than the screen.                                      |
| Decide by what is being asked. **Size of a target:** the pointer, through the touch tokens. **Layout inside a component:** the width of its own place, with `@container` or `useTooNarrow`. **Surfaces that belong to the screen** (`Dialog`, `Drawer`, `Snackbar`, a popup): `@media (width < 600px)`. | A tablet is wide and is touched, and a sidebar on a desktop is narrow and is not.                                                  |
| Take the larger of your own size and a touch token: `max(…, var(--uir-touch-row))` for a row of a list, `--uir-touch-part` for a small button inside a control. Never write your own `pointer: coarse` size.                                                                                            | Rows and buttons of 24px were hard to hit with a finger. The tokens are `0px` with a mouse, so a desktop stays as dense as it was. |
| Give the text of a field at least `--uir-field-font-size-min`. **(tested)**                                                                                                                                                                                                                             | An iPhone zooms into the page when a field with text under 16px takes the focus.                                                   |
| Give a component whose items are in a row a way to be narrow: fewer items, a column, or scrolling inside itself. Where that changes what is shown, make it a `responsive` prop that is on by default.                                                                                                   | `Pagination` wrapped onto three lines, and the labels of a `Stepper` ran into each other.                                          |
| Use `dvh` for a height that depends on the screen, never `vh`. **(tested)**                                                                                                                                                                                                                             | The bars of a mobile browser covered the buttons of a `Dialog`.                                                                    |
| Add `env(safe-area-inset-*)` to whatever sits at an edge of the screen.                                                                                                                                                                                                                                 | The notch and the home bar covered the end of a `Drawer` and a message.                                                            |
| Make a list in a `Popover` at most `--uir-popover-room` high. Let a panel with one fixed layout, such as a calendar, be as high as the screen, and not as high as other popovers.                                                                                                                       | Lists went under the keyboard of the phone, and `DateTimeField` hid its Done button.                                               |
| Try the longest words with the narrowest place: a long title, a number with its unit, two dates, a placeholder.                                                                                                                                                                                         | `StatGroup` broke a number away from its unit, and a range of two dates was cut off.                                               |
| Keep what is pinned or sticky under about 60% of the width, and keep a message inside a wide scroller in view.                                                                                                                                                                                          | Pinned columns filled the phone, so the others could not be read. The empty message of a `DataTable` was off the screen.           |
| Offer nothing that needs a mouse or keys alone. Hide key hints under `(hover: none) and (pointer: coarse)`.                                                                                                                                                                                             | `Menu` and `SearchField` told people with a phone which keys to press.                                                             |
| Make the rows of examples in a story wrap.                                                                                                                                                                                                                                                              | A story is documentation, and is read on a phone too.                                                                              |

### 5.7 The browser check

Do this for every new component, and for every change to a stylesheet or to where something is placed. How
to run it, with a script that opens every story at phone width, is in "The browser check" in
`docs/testing.md`.

1. Run `npm run storybook`, or `npm run dev` in the website's folder, which starts the same Storybook. A saved change shows
   by itself, in a stylesheet too. If a style does not show, look in the terminal for an error from the stylesheet.
2. Every story renders, with no error page, and none scrolls sideways at 375px or at 320px. Use a touch
   screen in the browser's device mode, because controls are larger there, and look at a tablet and a phone
   on its side as well.
3. Each story looks right in light, dark and high contrast, in right-to-left, and in both densities.
4. A component that opens something works inside a `Dialog` and at every edge of the screen. Open it on a phone too,
   upright and on its side: nothing in it is cut off, and its last button can be reached.
5. A change for phones leaves the desktop as it was. Compare the same stories before and after at 1280px, without
   touch.
6. Tab through it, and use it with the keyboard alone.

### 5.8 Adding or changing a chart

The charts follow 5.1 and 5.2. On top of that:

1. **Build on what they share** in `src/internal`: `chart-frame.tsx` (legend, axes, tooltip, keyboard),
   `chart-scale.ts` (scales, dates, labels that fit) and `chart-types.ts` (the props that have the same name everywhere). The
   shared styles are on `.uir-chart`, in `line-chart.css`.
2. **No chart library**, and no canvas. Zooming, panning and live streams stay out: see "The charts" in `docs/new-components.md`.
3. **Colours come from `--uir-chart-1` to `--uir-chart-8`**, in that order, and stay with their series when another
   is hidden. `tone` is only for values that are good or bad.
4. **Place marks in percentages**, so that a server draws the same chart. Measure only to choose how many labels fit.
5. **The arrow keys reach every value** that the pointer does, and the tooltip's words are read out.
6. **Pass `timeZone` where a story or a test draws dates.** Without it, the result depends on the computer.
7. **Add it to the "Charts" group** in `.storybook/groups.ts`, with the title `Charts/<Name>`, and to the order in
   `.storybook/preview.tsx`.

## 6. Definition of done

The standard list from `CONTRIBUTING.md`, all enforced in CI:

1. `npm run verify` passes (format, lint, CSS lint, typecheck, build, tests, size
   budget, package audit).
2. `npm run sync:exports` has been run and its output committed.
3. Tests cover rendering, keyboard interaction, controlled and uncontrolled state,
   and `dir="rtl"`.
4. Storybook stories cover each state that matters, including dark and
   high-contrast. A new component is in a section of the sidebar (`.storybook/groups.ts`). The website's
   documentation is a build of this Storybook, so nothing has to be repeated there.
5. `README.md` documents props, keyboard support, and the CSS contract.
6. No new runtime dependency.
7. `axe` reports zero violations.
8. The stylesheet is wrapped in `@layer uireload.components` and contains no physical
   direction properties.
9. **No hard-coded design values.** Every colour, length, duration, easing, weight, line height,
   z-index and opacity comes from a token (section 5.4); `npm run lint:css` enforces it.

Additionally, because of the rule in section 1:

10. The component's provenance is recorded in **`docs/references.md`**, not in
    the component's `README.md` or in any source comment. `docs/references.md`
    names the counterpart component consulted in **each** reference library and
    cites the file and symbol behind each non-obvious API choice.

11. **Nothing published may name a reference library.** `dist/**`, `README.md`,
    `CHANGELOG.md` and every source comment reachable from them — including the
    JSDoc that becomes the published `.d.ts`, the CSS that becomes
    `dist/theme/tokens.css` —
    must be free of `MUI`, `UI5`, `Fiori`, `@mui/*`, `@ui5/*` and
    `referenceUILibraries`.

    A comment explains **why**, stated in terms of the widget, the ARIA pattern,
    WCAG or platform behaviour: "every hover rule here is gated on
    `pointer: fine`", not "the reference library gates `:hover` the same way".
    Attribution moves to `docs/references.md`; the reasoning stays and is
    de-attributed, never deleted. `tests/published-content.test.ts` enforces it.

12. **Its comments teach it.** The component's comment has a summary, **Use when** and an example that
    compiles and renders cleanly, and every prop is described (section 8.1).
    `tests/agent-docs.test.ts` enforces all but the rendering.

13. **Nothing is copied** from a reference library, an application or a screenshot (section 4).

14. **Every row of section 5.6 that applies has been checked**, with a test where one can be written, and
    the browser check in section 5.7 has been done. If you could not do it, say so.

15. **It works on phones, tablets and desktops:** at 320, 360, 768 and 1280px, on a phone on its side, with touch and
    with a mouse ("Phones, tablets and touch" in section 5.6). The device mode of a browser is not a real phone, so say
    which one you used.
16. **A search engine can read it:** `tests/seo.test.ts` passes with no exception added for it, what is closed is in the HTML
    or there is a reason why not in `docs/seo.md`, and a new prop that takes an `href` comes with `target` and `rel`.

---

## 7. Rules for agents

1. **Verify before you write.** Confirm a prop, enum, event, or part exists in the
   installed `.d.ts` before you use it. Never invent an API from memory.
2. **Prefer the typed definition over the docs.** The installed version is
   authoritative; online documentation may describe a different major version.
3. **Read both libraries.** One is not enough, and neither is a substitute for
   reading. The two disagree in useful ways.
4. **Do not edit anything under `node_modules/`** in either project. They are
   read-only references.
5. **Cite the file you used** whenever a choice is non-obvious.
6. **Do not mix paradigms.** A MUI React component and a UI5 Custom Element are
   different rendering models; keep them in clearly separated layers rather than
   nesting one inside the other.
7. **Record gaps.** If something is needed that neither library provides, note it in
   the component's `README.md` instead of working around it silently.
8. **Respect this repository's architecture over both references.** The libraries
   inform the API; the conventions in `src/components/README.md`,
   `docs/accessibility.md` and `docs/architecture.md` decide the implementation.
9. **Only use icon path data you drew.** Glyphs live in `scripts/icons/glyphs/` and are
   generated by `node scripts/icons/build.mjs`; never paste another icon set's paths.
10. **Name new icons by this repository's convention, and ship both forms where they exist.** Follow
    section 5.3, steps 3 and 4, whatever name the request used.
11. **Applications are read-only.** Sites and apps that use UIReload are there to find bugs and needs. Fix
    what you find here, not there.
12. **Report what you found and did not fix.** Put it in `docs/roadmap.md` with the reason, rather than
    leaving it in a chat.
13. **Turn a bug into a rule.** After you fix one, ask whether a new component could repeat it. If a test
    can catch it in every component, add it to `tests/component-guards.test.ts`. If not, add a row to
    section 5.6.
14. **Do not silence a shared check.** An exception in `tests/component-guards.test.ts` or in `KNOWN` in
    `tests/stories-browser.test.tsx` needs its reason beside it, and a fault needs a row in
    `docs/roadmap.md`.
15. **Think of a phone with every change.** The library is used on desktops, tablets and phones alike. A change that
    only looks right on a desktop is not finished.
16. **Think of a search engine with every change.** It reads the HTML from the server, follows `<a href>`, and presses
    nothing. Read `docs/seo.md` before you hide, delay or unmount content, or draw a link or a picture. Structured data and
    search rules change, so check the current documentation of Google before you add any, and cite it in `docs/seo.md`.

---

## 8. Conventions every component follows

| Convention         | What it means                                                                                                                                                                                                   |
| ------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `variant` / `tone` | `variant`: `ghost`, `outline`, `soft`, `solid`. `tone`: `primary`, `secondary`, `success`, `warning`, `danger`, `info`, `neutral` (`accent`/`positive` no longer exist). From `src/foundations.ts`.             |
| `size`             | `sm`, `md`, `lg`, on the `--uir-control-*` ladder.                                                                                                                                                              |
| Parts              | Every styled element has a stable `uir-<component>__<part>` class and is a key of the component's `<Name>Part` union.                                                                                           |
| `classNames`       | `classNames?: PartClassNames<NamePart>` adds classes per part; `slotProps` adds props where a part takes them.                                                                                                  |
| State              | Visual state is a documented `data-*` attribute (`data-open`, `data-active`, `data-checked`, …), never a modifier class.                                                                                        |
| Component tokens   | Read as `var(--uir-<component>-<prop>, <global token>)` and left undeclared, so a consumer can set them at any scope. A declared variable must be read in the same file (`tests/source-hygiene.test.ts`).       |
| Hardcoded sizes    | None for size, padding, margin or font size; use tokens (`tests/button-foundation.test.ts`).                                                                                                                    |
| Screens            | Works from 320px up, with touch and with a mouse. A prop that adapts the layout to its room is called `responsive` and is on by default.                                                                        |
| Search engines     | Content is in the server's HTML, also while it is closed. Destinations are `<a href>` with text, pictures are `<img alt>`. See `docs/seo.md`.                                                                   |
| `as`               | Box, Button, Container, Grid, IconButton, Link, List, Stack, Table, Text and Tile render as another element or component (router links).                                                                        |
| Ids                | A label, title or helper text is connected without the caller passing `id` (`useSafeId`). The caller's `id` wins, and nothing is generated when there is nothing to connect.                                    |
| Callbacks          | Pass the value, not an event. Use `onValueChange` for a value and `onOpenChange` for open state. `onChange` is only ever a native event. What closes and says why has `onClose(reason)` next to `onOpenChange`. |
| Names              | The same thing has the same name everywhere, and an old name can only go in a major version. Look at what other components call it first; `tests/shared-names.test.ts` holds the settled ones.                  |
| Opt-in costs       | Effects with a GPU or attention cost are off by default behind a token (`--uir-backdrop-filter`, `--uir-navbar-backdrop-filter`).                                                                               |
| Defaults           | `UIReloadConfigProvider` sets default props only; it is the one provider, and styling never needs it.                                                                                                           |

## 8.1 Comments that ship

The comment above each component's `export`, and on each prop, is what an agent in a consumer's project
reads. `npm run build` also turns them into `dist/docs/`: `llms.txt`, an index, and a page per component. Never
edit or commit those by hand; change the comment, or `scripts/agent-docs-intro.md` for the rules at the top of
the index.

Follow "Comments for people and agents" in `src/components/README.md`: what it is, **Use when**,
**Use instead**, **Note**, and an `@example` that compiles. When you change a prop, update its comment, its
`@default` and the example in the same change.

## 9. Commands

Run from `uireload/`. Full list in `DEVELOPMENT.md`.

| Command                        | Use                                                                                          |
| ------------------------------ | -------------------------------------------------------------------------------------------- |
| `npm run verify`               | The whole gate. Must pass before work is done.                                               |
| `npm run storybook`            | Storybook on port 8999. It shows a saved change by itself, in a stylesheet too.              |
| `npm run build:css`            | Rebuild `dist/index.css` when Storybook is not running, such as before a test that reads it. |
| `npx vitest run <path>`        | One test file.                                                                               |
| `npm run sync:exports`         | After adding a component or an icon.                                                         |
| `npm run build:docs`           | Rebuild `dist/docs/` from the built types. Part of `npm run build`.                          |
| `node scripts/icons/build.mjs` | Regenerate icons from `scripts/icons/glyphs/`.                                               |
| `npm run format`               | Prettier; `verify` runs `format:check`.                                                      |
