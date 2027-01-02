# Customizing components

How to restyle one component, set default props for a subtree, use the hooks and
render a component as another element. For colours, sizes and every other design token, see
[theming](./theming.md).

## Styling a component

Three hooks, from the lightest touch to the most specific:

1. **Component variables.** Each component reads its own `--uir-<component>-*` variables,
   listed in its README:

   ```css
   .settings .uir-switch {
     --uir-switch-duration: 100ms;
   }
   ```

2. **Part classes and state attributes.** Every part has a stable class and every state a
   `data-*` attribute, so CSS can target exactly what it means:

   ```css
   .uir-select__option[data-active] {
     background: var(--uir-primary-soft);
   }
   ```

3. **`classNames`.** Add your own class to any named part:

   ```tsx
   <Slider classNames={{ root: "price", track: "price-track", thumb: "price-thumb" }} />
   ```

Library rules live in `@layer uireload.components`, so an unlayered rule of yours always
wins, whatever its specificity. A reset of yours wins too, so put it in a layer that comes first:
[layer order](theming.md#layer-order).

## A component of yours around ours

Take the props from the component, and leave out the ones you decide. `OmitProps` does that for a union such as
`SelectProps` too, where `Omit` would lose the difference between one value and several:

```tsx
import { Button, Select, type ButtonProps, type OmitProps, type SelectProps } from "uireload";

export const CompactSelect = (props: OmitProps<SelectProps, "size">) => (
  <Select {...props} size="sm" />
);

/* Without `as`, no type parameter is needed. A link is `href`, and a router's link is `as` at the call. */
export const MainAction = (props: ButtonProps) => <Button {...props} variant="solid" />;
```

## Next.js

`uireload/components/<name>` and the icons can be imported straight into a server component. The main entry,
`uireload`, cannot be marked as client code, because a server calls its plain functions, such as `createTheme`.
Import components from it in a file that starts with `"use client"`.

`next/link`, the layout file and the other frameworks are in [the guide for frameworks](./frameworks.md).

## Defaults, hooks and polymorphism

**Default props.** `UIReloadConfigProvider` sets default props per component for a subtree.
It is optional: nothing about styling depends on it.

```tsx
import { UIReloadConfigProvider } from "uireload";

<UIReloadConfigProvider defaults={{ Button: { variant: "solid" }, Tile: { padding: "lg" } }}>
  <App />
</UIReloadConfigProvider>;
```

Its `container` is where dialogs, menus and messages open. You need it in [a shadow root or an iframe](./shadow-dom.md).

**Hooks.** SSR-safe media queries:

```ts
import {
  useBreakpoint,
  useMediaQuery,
  usePrefersDark,
  usePrefersReducedMotion,
  up,
  BREAKPOINTS,
} from "uireload";

const breakpoint = useBreakpoint(); // "xs" | "sm" | "md" | "lg" | "xl"
const wide = useMediaQuery(up("md")); // BREAKPOINTS: xs 0, sm 600, md 900, lg 1200, xl 1536
```

And the small things that every application writes again:

| Hook                              | What it does                                                                                                |
| --------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| `useClipboard({ timeout })`       | `copy(text)`, and `copied` for a moment after it.                                                           |
| `useCountdown({ to })`            | The time left until a moment, or of a number of `seconds`. `running` holds it.                              |
| `useInterval(callback, delay)`    | Calls the latest `callback` again and again. `null` stops it.                                               |
| `useDebouncedValue(value, delay)` | The value once it has stopped changing, such as for a search.                                               |
| `useClickAway(ref, callback)`     | A press outside an element.                                                                                 |
| `useElementSize(ref)`             | The width and height of an element, kept up to date.                                                        |
| `useInView(ref)`                  | Whether an element is on the screen, such as to load more or to play a `Transition`.                        |
| `useHotkey("mod+k", callback)`    | A shortcut, from `mod`, `ctrl`, `meta`, `shift`, `alt` and a key. `mod` is Cmd on a Mac and Ctrl elsewhere. |
| `useStoredState(key, initial)`    | State that is still there after a reload, and the same in every tab. A new `key` reads its own value.       |
| `useThrowError()`                 | Hands an error of an event or a request to the nearest `ErrorBoundary`.                                     |

**`as`.** Layout and text components (`Box`, `Container`, `Stack`, `Grid`, `Text`, `Tile`, `List`, `Table`)
and `Button`, `IconButton` and `Link` take an `as` prop to render a different element or
component, such as a router link. `Navbar`, `SideNav` and `Breadcrumbs` draw their own links, so they take a
`linkComponent` instead.
