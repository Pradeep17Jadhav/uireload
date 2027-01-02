# Testing

Vitest + Testing Library. Tests are colocated with the code they cover.

```bash
npm test              # run
npm run test:watch    # watch
npm run test:coverage # with thresholds
```

## Kinds of test

### 1. Component tests

Colocated as `<name>.test.tsx` next to the component. They assert behaviour through
the DOM, using role- and name-based queries.

Required coverage for every component:

1. Rendering, including the accessible name.
2. The full keyboard path, per the WAI-ARIA APG pattern.
3. Controlled and uncontrolled state.
4. `dir="rtl"`.
5. Consumer `preventDefault()` opting out of internal behaviour.

Copy the shape from `src/components/_template/example.test.tsx`.

### 2. Architecture tests

`tests/conventions.test.ts` and `tests/package-structure.test.ts`. These encode
rules that are easy to violate and expensive to notice late:

| Assertion                                      | Requirement it protects         |
| ---------------------------------------------- | ------------------------------- |
| No runtime dependencies                        | "Lightweight"                   |
| `sideEffects: ["*.css"]`                       | Tree shaking                    |
| One export entry per component                 | Independent consumption         |
| `types` before `default`, dual ESM/CJS         | Correct types for CJS consumers |
| CSS classes prefixed `uir-`                    | CSS isolation                   |
| Logical properties only                        | RTL                             |
| No `!important` (one exception)                | Consumer CSS can always win     |
| No CSS imported from JavaScript                | Tree shaking                    |
| Component CSS in the component layer           | Predictable cascade             |
| Every token in `TOKENS` defined in CSS         | Theming contract stability      |
| No runtime style injection                     | CSP and SSR                     |
| Imports between components only as `../<name>` | Architectural boundaries        |
| `src/internal` not publicly exported           | Internal API can change freely  |
| No DOM access during render                    | SSR safety                      |

These are not meta-tests to be pruned. Each corresponds to a requirement in the
project brief, and several caught real defects during setup.

The CSS rules are additionally enforced by `scripts/check-css.mjs`, which runs inside
`npm run build` rather than only in `verify`. A test-only check would let an `uir-`-prefix leak reach `dist/index.css` first. `scripts/css-rules.test.ts` tests the rules themselves,
since the build gate is only as trustworthy as they are.

### 3. Checks that cover every component

These read the component folders and their stories, so a new component is covered with nothing to register:

| File                                | What it does                                                                                    |
| ----------------------------------- | ----------------------------------------------------------------------------------------------- |
| `tests/stories-server.test.ts`      | Renders every story in Node, with no `window`, `document` or `CSS`.                             |
| `tests/stories-browser.test.tsx`    | Hydrates every story over its server markup, fails on anything React logs, and runs axe.        |
| `tests/seo.test.ts`                 | Reads the server's HTML of every story as a search engine does. The rules are in `docs/seo.md`. |
| `tests/component-guards.test.ts`    | Looks in the source for mistakes made before. The full list is in section 5.6 of `AGENTS.md`.   |
| `tests/keyboard-modifiers.test.tsx` | Presses arrow keys with Alt, Ctrl and Command, which belong to the browser.                     |

An exception is listed by name in the file with its reason, and fails once it is no longer needed.
`tests/narrow-layout.test.ts` holds layout rules found in a browser, one declaration each.

### 4. Published-package tests

`tests/published-package.test.ts` creates a scratch consumer project whose
`node_modules/uireload` points at the repository, then resolves imports through
Node's and TypeScript's real resolvers against the built artefacts: ESM, CommonJS,
`moduleResolution: node16`, and `bundler`. It also asserts that deep imports are
blocked and that internal utilities do not leak from the barrel.

These tests require a build. `npm run verify` builds before testing so they never see
a stale `dist/`.

An `npm install` of a packed tarball was the first approach and was rejected: it
resolves peer dependencies over the network, which makes the test slow and dependent
on registry availability for something that is purely about module resolution.

## Querying

Use role- and name-based queries. They assert what a user can perceive and fail
when the ARIA contract breaks.

```tsx
screen.getByRole("button", { name: "Save" });
screen.queryByRole("alert");
```

Avoid `getByTestId` except for cases with no accessible representation, and never
assert on class names for behaviour. Assert on `data-*` for state and on roles and
names for semantics.

## Direction

```tsx
renderWithProviders(<Button />, { dir: "rtl", scheme: "high-contrast" });
```

Imported as `import { renderWithProviders } from "uireload-test";`.

`dir` is applied to a real DOM node, not mocked in JavaScript. A mocked direction
would let a component pass RTL tests while still being broken for real RTL pages.

A published component's test imports the component through the package specifier
(`uireload/components/button`), which `vitest.config.ts` aliases back to source.
`_template` is the exception, since it is deliberately not in the export map.

## SSR and hydration

`tests/ssr.test.tsx` renders with `react-dom/server` and hydrates with
`react-dom/client`. React logs a warning on mismatch rather than throwing, so those
tests spy on `console.error` and assert on it. Without that spy the assertion is
vacuous.

`renderHook` flushes effects inside `act`, so it only observes the post-effect
value. To assert "first render returns the default", capture the value from inside
the hook callback:

```ts
const duringRender: boolean[] = [];
renderHook(() => {
  const matches = useMediaQuery(query, false);
  duringRender.push(matches);
  return matches;
});

expect(duringRender[0]).toBe(false);
```

This is not a workaround. It is the only way to observe the render-phase value, and
it is exactly the value a server render produces.

## Setup

`tests/setup.ts` provides:

- `expect.extend(jest-dom matchers)`. Called explicitly rather than via a bare
  `@testing-library/jest-dom` import, because that import only registers itself
  when a global `expect` exists, which is not the case under Vitest's module-scoped
  runner.
- `ResizeObserver`, `DOMRect` and `matchMedia` polyfills. jsdom's `matchMedia`
  returns `matches: false` for everything, which silently hides SSR and hydration
  bugs, so tests that need a specific value install their own stub via
  `stubMatchMedia`.
- A `requestAnimationFrame` shim.
- A `document.body` reset after each test, because leaked nodes cause false
  positives in role queries.

## Fixtures

Do not reach into `node_modules` for test fixtures, and do not pull in a fixture
library for one component. Put fixtures in the component's folder.

## Coverage

Thresholds are 85% for lines, branches and statements and 90% for functions, a few points under what the suite
reaches. Raise them as coverage rises; never lower them to land a change.

`src/index.ts` and the `_template` folder are excluded: the barrel is re-exports
only, and the template is covered by its own file-level tests.

## The browser check

jsdom has no layout, so an overlap, a clipped label or a page that scrolls sideways passes every test. Start
Storybook, open `http://localhost:8999/iframe.html` and paste this into the console. It opens every story at
375px and lists the ones that fail to render or are wider than the screen. Set `only` to one component to
check just that. A full run takes about two minutes. The icon gallery is left out, because it loads every icon.

```js
const only = ""; // "stepper"
const { entries } = await (await fetch("/index.json")).json();
const ids = Object.values(entries)
  .filter(({ type, id }) => type === "story" && !id.startsWith("icons-") && id.includes(only))
  .map((entry) => entry.id);
const wait = (ms) => new Promise((done) => setTimeout(done, ms));
const failed = [];
const wide = [];

const worker = async () => {
  for (let id = ids.shift(); id !== undefined; id = ids.shift()) {
    // A new frame each time. One frame kept for hundreds of stories runs out of memory.
    const frame = document.createElement("iframe");
    frame.style.cssText = "width:375px;height:700px;position:absolute;inset:0;opacity:0.01";
    frame.src = `/iframe.html?viewMode=story&id=${id}`;
    document.body.append(frame);
    let ready = false;
    for (let tries = 0; tries < 100 && !ready; tries += 1) {
      await wait(120);
      const page = frame.contentDocument;
      if (/errordisplay|nopreview/.test(page?.body?.className)) break;
      ready = Boolean(page?.querySelector("#storybook-root")?.childElementCount);
    }
    await wait(120);
    if (!ready) failed.push(id);
    else if (frame.contentDocument.documentElement.scrollWidth > 376) wide.push(id);
    frame.remove();
  }
};

await Promise.all([1, 2, 3, 4].map(worker));
console.log({ failed, wide });
```

Find what is wide and fix it. A story is documentation too, and is read on a phone, so a row of examples has to
wrap. A frame has no touch screen. Turn on the device mode of the browser to see the larger controls.
Do not run a build at the same time: it replaces the stylesheet Storybook is serving, and stories fail.

## What is not automated

- Screen reader output (NVDA, JAWS, VoiceOver).
- A real phone: the zoom of Safari, the safe areas, and lists above the keyboard.
- Windows High Contrast Mode.
- Visual regression.

These are manual checks listed in [`accessibility.md`](./accessibility.md). Visual
regression was considered and deferred: snapshots of a design system produce churn
without catching the bugs that matter, and the Storybook toolbar plus
high-contrast tokens cover the cases snapshots are usually added for.
