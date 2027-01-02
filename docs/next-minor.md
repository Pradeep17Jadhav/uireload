# To do for 1.3.0

**All eight parts are built.** What is left is under [Before the release](#before-the-release).

The scope of the next minor release: what goes in, what stays out, and how to tell that each part is done. Nothing here breaks
code that works on 1.2.0. What would break it is in [`next-major.md`](./next-major.md).

Mark a part as done when it is in the [changelog](../CHANGELOG.md), and leave it in this file. "As built" under each part says where
the result is not what was planned, and what the plan had missed.

## At a glance

| #   | Part                                                                      | Kind                        | Priority | State |
| --- | ------------------------------------------------------------------------- | --------------------------- | -------- | ----- |
| 1   | [Shadow DOM and iframes](#1-shadow-dom-and-iframes)                       | New feature                 | Must     | Done  |
| 2   | [CSS for single components](#2-css-for-single-components)                 | New feature                 | Must     | Done  |
| 3   | [`npx uireload init`](#3-npx-uireload-init)                               | New feature                 | Must     | Done  |
| 4   | [Guides for frameworks](#4-guides-for-frameworks)                         | Documentation               | Should   | Done  |
| 5   | [The same options in every field](#5-the-same-options-in-every-field)     | Improvement                 | Should   | Done  |
| 6   | [The numbers of a chart as a table](#6-the-numbers-of-a-chart-as-a-table) | Improvement, accessibility  | Should   | Done  |
| 7   | [Dragging with a finger](#7-dragging-with-a-finger)                       | Improvement, phones         | Could    | Done  |
| 8   | [Smaller additions](#8-smaller-additions)                                 | New component, improvements | Could    | Done  |

Each part can be released without the others.

## Rules for this release

- Everything new is off until someone asks for it: an optional prop, a new file or a new command.
- No default, prop, class, `data-*` attribute, token, message key or keyboard behaviour changes. The full list is in
  [the rules](./roadmap.md#long-term-api-stability).
- `import "uireload/styles.css"` keeps every style it has now.
- An existing test is not changed to make a new feature pass, unless it is a list that the feature belongs in.
- The package still has no dependencies, and works with React 18.2 and 19.
- New words are in all seven languages, and a new component or prop is in the table of [`seo.md`](./seo.md), the accessibility report
  and the README.

## 1. Shadow DOM and iframes

**Why:** browser extensions, widgets on other people's sites and previews live in a shadow root or an iframe. UIReload does not
create one. It should work inside one that the app creates. Version 1.2.0 was tried in Chrome:

| What happens in 1.2.0                                                                         | Cause                                                                                         |
| --------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------- |
| With the stylesheet only in the shadow root, components have no colours, sizes or spacing     | The tokens are set on `:root`, which matches nothing in a shadow root                         |
| Dialogs and lists open in the main page, from a shadow root and from an iframe                | `Portal` renders in `document.body`, and only `Toaster` has a `container` prop to change that |
| After a dialog in a shadow root closes, the focus is lost instead of going back to the button | `document.activeElement` is the host of the shadow root, not the button in it                 |

### What to add

| Addition                                                 | What it does                                                                                                                                                                                                             |
| -------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `container` on `UIReloadConfigProvider`                  | Where every dialog, drawer, menu, list, tooltip and message opens: an element, a shadow root, or a function that returns one. The end of the page without it. An inner provider wins, and so does the prop of `Toaster`. |
| `uireload/shadow.css`                                    | The tokens for `:host`: light, dark, high contrast, reduced motion and forced colours. Load it in the shadow root after `styles.css`.                                                                                    |
| `createTheme().css(":host")`                             | A theme for a shadow root. Today `:host` gives `:host[data-uir-scheme="dark"]`, which is not valid. It has to be `:host([data-uir-scheme="dark"])`.                                                                      |
| `announce` and `useColorScheme` in the right place       | Both always use the main page. The `container` of the provider tells them where to read a message from, and which element gets `data-uir-scheme`.                                                                        |
| A guide, and a story for a shadow root and for an iframe | With the setup below, and what does not work.                                                                                                                                                                            |

```tsx
<UIReloadConfigProvider container={shadowRoot}>
  <App />
</UIReloadConfigProvider>
```

`shadow.css` is a file of its own because adding `:host` to `styles.css` would change pages that load the stylesheet in both
places today. Their own `--uir-primary` on `:root` reaches the shadow root now, and would be replaced by the default there. This
was tried, and it does happen. So a page that uses UIReload itself needs only `styles.css` in the shadow root, which inherits the theme.

### What to fix first

Opening the overlays in the shadow root is not enough. In a trial with only `Portal` and the tokens changed, Tab did not leave the
first field of a dialog, a press inside a `Popover` closed it, and an option of a `Select` could not be picked. A listener on
the document gets the host as the target of every event in a shadow root.

- **Focus:** one helper that finds the focused element in the node's own root, in place of `document.activeElement` and
  `ownerDocument.activeElement`. They are in 22 files, `src/internal/focus.ts` first.
- **Presses outside:** `useDismiss`, `layers.ts`, `Navbar` and `Snackbar` read the first entry of `event.composedPath()`, as
  `useClickAway` does, in place of `event.target`.
- **Form reset:** `reset` does not leave a shadow root, so `useFormReset` has to listen on the root of the form.
- **Looking up by `id` or selector:** `TableOfContents` and `Tour` search the root they are in, and not only the document.
- **Scroll lock:** a dialog in an iframe locks the page of the iframe, and not the one around it.

Found while building it:

- **Iframes:** an element in one is not an `instanceof` the `HTMLElement` of the page around it, listeners were on the window and document
  of that page, and `useMediaQuery` read its width.
- **Scrolling:** a scroll in a shadow root is not heard outside it, so an open list did not follow its field.
- **Direction:** the search for `dir` stopped at the edge of the shadow root. It goes on at the host.

Add a rule to section 5.6 of `AGENTS.md`, and a test in `tests/component-guards.test.ts` that finds new uses of
`document.activeElement` and `document.body`.

### Done when

- Every component that opens something is tried in a shadow root and in an iframe, in a real browser: open, Tab, Escape, a press
  inside, a press outside, and the focus afterwards.
- Light, dark and high contrast are right in a shadow root, with and without `styles.css` on the page.
- Without `container`, the HTML of every story is what it was in 1.2.0.

### What stays as it is

- Styles of the page, Tailwind included, do not reach into a shadow root. Load them in it too.
- The shadow root has to be `mode: "open"`. In a closed one the browser does not say where a press or the focus is.

### As built

`useColorScheme` and what the components announce follow the `container` by themselves. `announce`, which an app can call from
anywhere, has a `container` option for it. The guide is [`shadow-dom.md`](./shadow-dom.md), and both
places can be tried in Storybook under "Shadow DOM and iframes".

A review after the first version found these, and they are in:

- **Direction:** ten components asked for `[dir="rtl"]` around them, which cannot be seen from a shadow root. They use `:dir(rtl)`.
- **Chrome and Edge 111 to 119** do not know `:dir()`, so the ten would have stopped mirroring there. The build writes these rules a second
  time for them, which also mirrors the parts that did not before.
- **Links to a heading:** the browser does not look for an `id` in a shadow root, so `TableOfContents` goes to the heading itself.
- **High contrast:** the same for the rules of single components. The build writes them for the host as well.
- **A container that comes late, or from a function written in place:** the page was locked with no dialog on it, the focus was lost when a
  dialog closed, and `useColorScheme` set the scheme of the page around. Tests hold all of these.

## 2. CSS for single components

**Why:** `styles.css` has every component, so an app with one button loads 84 kB (gzipped). This
was put off until numbers showed a real cost. They do now. With one button and React, UIReload 1.2.0 is a larger download than
Chakra UI 3.38.0: 153 kB against 129 kB.

| The page uses                           | `styles.css` now | Estimate with single files |
| --------------------------------------- | ---------------- | -------------------------- |
| `Button`                                | 84 kB            | 6 kB                       |
| `Button`, `Textbox`, `Select`, `Dialog` | 84 kB            | 11 kB                      |
| `DataTable`                             | 84 kB            | 24 kB                      |

The estimate follows the imports of each component in the source. It is a little low, for the reason under "Watch for".

### What to add

```tsx
import "uireload/core.css"; // tokens, base and utilities, once
import "uireload/components/button/styles.css";
import "uireload/components/select/styles.css";
```

- `uireload/core.css` and a `styles.css` for each component, in the export map. `scripts/bundle-css.mjs` writes them.
- The file of a component has the styles of the components it is made of. `Select` brings `Popover`.
- A budget for `core.css` and for each file in `npm run size`.
- A table in the installation guide that says when to use which. `styles.css` stays the recommended start.

### Watch for

- **Styles that no import shows.** `src/internal/calendar-panel.tsx` uses the classes of `Calendar` without importing it. The
  build has to read class names too, and fail when a class has no rule in the file.
- **Order.** All components share one layer, so the order of the files can decide which rule wins. Any order of imports has to
  look the same.
- **Rules twice.** Two components that both bring `Button` repeat its rules. Check that this changes nothing but the size.

### Done when

- A test draws each component and fails when its own file misses a class that it uses.
- In Chrome, the computed styles of every story are those of 1.2.0, with `styles.css` and with single files in any order.

### As built

- It was planned that `styles.css` stays byte for byte the same. It does not: where two components of the same weight set the same
  property, the order of the files decided. Those rules weigh more now, and 36,000 elements looked the same as in 1.2.0 after it.
- All charts share the styles of `LineChart`, and the floating labels have theirs in `core.css`.
- The build fails when a component uses a class that is styled in the file of another one and its own file does not have it. It looks
  at what the bundler puts into the component, so a menu that opens later counts too.
- Sizes, compressed: 7 kB for `Button`, 12 kB for the four of the table and 27 kB for `DataTable`.

## 3. `npx uireload init`

**Why:** the package has docs for AI agents, but an agent finds them only when someone copies the text from the README into the
project. This is also why an MCP server is not needed: the docs are already on the disk, at the installed version.

- `npx uireload init` adds the text to `AGENTS.md`, between two markers, and makes the file when there is none. If the project
  has a `CLAUDE.md` that does not point to `AGENTS.md`, it is added there too.
- Running it again updates what is between the markers and nothing else.
- `--dry` prints what would change. `--check` fails when the text is missing or old, for CI.
- It prints the line for the stylesheet if no file imports it. It does not change the source of the app.
- `npx uireload` without a command lists `init` and `codemod`.
- The website gets `llms-full.txt`, all pages in one file, for tools that cannot read `node_modules`. This part is in the
  repository of the website.

**As built:** all of it but `llms-full.txt`, which waits for the repository of the website. It also says so when the package is not
installed in the project, and goes past folders that it cannot read.

**Done when** it is tested on an empty project, one with its own `AGENTS.md`, one with Windows line endings, and a second run that
changes nothing.

## 4. Guides for frameworks

**Why:** the docs cover Next.js in a few lines, and no other framework.

| Guide                                | What it has to answer                                                             |
| ------------------------------------ | --------------------------------------------------------------------------------- |
| Vite                                 | Where the stylesheet goes, and the theme before the first paint                   |
| Next.js, App Router and Pages Router | Server components, `colorSchemeScript`, `next/link` with `as` and `linkComponent` |
| React Router, for Remix users too    | Server rendering, and its `Link`                                                  |
| TanStack Start and Router            | The same                                                                          |
| Astro                                | Which components need `client:load`                                               |
| Storybook                            | The stylesheet, and a switch for light, dark and right-to-left                    |
| Tailwind                             | The order of the layers, which is in the theming guide now                        |
| Shadow DOM and iframes               | Part 1                                                                            |

**Done when** each guide was followed from an empty app, with a production build, and the commands in it are the ones that were
run. The guides are in Storybook and in `dist/docs/guides`.

**As built:** all but the last are one guide, [`frameworks.md`](./frameworks.md), because the answers are short and much of them is the same.

## 5. The same options in every field

**Why:** a form that mixes fields has to do without an option, because one of them does not have it. All of these are optional
props that other fields have already, so they get the same names and types.

| Component                                                                       | Add                                         |
| ------------------------------------------------------------------------------- | ------------------------------------------- |
| `Checkbox`, `ColorPicker`, `FileUpload`                                         | `status`                                    |
| `Switch`                                                                        | `status` and `invalid`                      |
| `DateRangeField`, `SearchField`, `NumberField`, `MultiCombobox`, `MentionField` | `floatingLabel`                             |
| `DateTimeField`                                                                 | `presets`, `renderDay`, `showWeekNumbers`   |
| `ColorPicker`                                                                   | `fullWidth`, `readOnly`, `slotProps`        |
| `Grid`                                                                          | `spacing` per breakpoint, as `Stack` has it |

`FileUpload` has a `status` for each file already. The new one is for the field.

**As built:** three more were missing and are in: `status` on `RadioGroup`, and `floatingLabel` on `TreeSelect` and `CascadeSelect`.
`Slider` and `PresetSlider` stay without `status` and `invalid`, because every value they can have is a valid one.

- **In a `FormField`,** the new `status` and `invalid` do not follow the ones of the `FormField`, because that would change forms that are there. That is in
  [`next-major.md`](./next-major.md#4-change-what-a-component-does).
- **Lined up:** with a floating label, all fields of one size are as tall as each other, to 2 px. A small one with chips is 4 px taller, or the
  chip would touch the label.
- **One place for each thing:** the label is in `src/internal/field-label.tsx`, its styles in `floating-notch.css`, and the colours of a `status` in
  `field-status.css`.

**Done when** `tests/shared-names.test.ts` and `tests/field-status.test.tsx` cover the new ones, and a form with all of them lines
up, with floating labels and without.

## 6. The numbers of a chart as a table

**Why:** a chart has a name, and its values can be reached with the arrow keys, but they are not in the HTML. A screen reader
cannot read them as a whole, and a search engine cannot see them.

- `dataTable` on `LineChart`, `BarChart`, `PieChart`, `ScatterChart`, `HeatmapChart`, `RadarChart` and `GaugeChart`. `"hidden"`
  puts a real table in the HTML that only screen readers and search engines get. `"visible"` shows it under the chart.
- Off by default, because a table that appears by itself changes what a screen reader says and what a test finds. On by default
  is in [`next-major.md`](./next-major.md#4-change-what-a-component-does).
- The numbers are written in the format of the chart, and the heading of the table is its `label`.

**As built:** as planned. With no numbers there is no table.

**Done when** the table is in the HTML from the server, has headings for rows and columns, and passes `axe`.

## 7. Dragging with a finger

**Why:** `TabBar` and `Tree` can be put in another order with a mouse or the keyboard. With a finger, the same movement scrolls.

- An optional handle, as in `List` and `DataTable`. It is off by default, because it takes room.
- **Done when** it is tried on a real phone, also in right-to-left.
- **As built:** `dragHandle` on both. It was tried with the touch screen that Chrome imitates, in both directions. A real phone is still to
  do, and is under [Before the release](#before-the-release).

## 8. Smaller additions

| Addition                     | What it is                                                                                                                                                                                         |
| ---------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Kbd`                        | A new component: a key or a shortcut in running text. `CommandPalette` and `SearchField` both draw their own today. They use it if their classes and looks stay. `mod` is shown as on `useHotkey`. |
| `prerender` on `ImageViewer` | The captions and the other pictures in the HTML while the viewer is closed, for a gallery that has to be found. The same name as on `Dialog`.                                                      |

**As built:** `CommandPalette` and `SearchField` take the names of their keys from the same place as `Kbd`, and look as they did.

## Found, and left out on purpose

| Left out                                                             | Why                                                                                                           |
| -------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| An MCP server                                                        | The docs in the package do its job. Look again when people use UIReload from tools that cannot read files.    |
| Style props, such as `p={4}`                                         | [Out of scope](./roadmap.md#explicitly-out-of-scope) for the library.                                         |
| Shadow DOM by default                                                | It would keep the styles of every app away from the components.                                               |
| Virtualised `List` and `Table`, pasting over cells in `DataTable`    | No app has asked for them. `DataTable` is virtualised already.                                                |
| Times in `DateRangeField`                                            | A large change to one field. It waits for an app that needs it.                                               |
| Language packs read by native speakers, and logos from exact sources | They need people and sources, not code. They can go into any release.                                         |
| A Figma kit                                                          | Worth having, but not part of the package.                                                                    |
| One list of messages per component                                   | It changes `BASE_MESSAGES`, which is exported. It is in [`next-major.md`](./next-major.md#5-clean-up-inside). |

## Order of work

1. The focus and press helpers of part 1. They change nothing to see, and the most files, so they go first.
2. The rest of part 1, then part 2. Both change the build of the stylesheets.
3. Part 3, which depends on nothing.
4. Parts 5 to 8, one component at a time.
5. Part 4 last, so that the guides describe what is there.

## Before the release

Done, on the code as it is now:

- `npm run verify` passes, on React 18 too, and the [definition of done](../AGENTS.md#6-definition-of-done) holds for each
  component that changed.
- The tests of 1.2.0 pass on the new code, but for ten that list everything there is, and so find the new things: two kinds of
  stylesheet in the export map, and the `table` part of each chart.
- The changelog has every part, and says that there is nothing to do when you update.

Still to do:

- Try `dragHandle` on a real phone: `TabBar` and `Tree`, left-to-right and right-to-left.
- Build the two apps that use UIReload with it, with no change to their code.
- Publish 1.3.0 to npm and push its tag. The version and the changelog are set.
- Update the website: the documentation, the number of components and `llms-full.txt`.
