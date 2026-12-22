# Customizing components

How to restyle one component, set default props for a subtree, use the media-query hooks and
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
wins, whatever its specificity.

## Defaults, hooks and polymorphism

**Default props.** `UIReloadConfigProvider` sets default props per component for a subtree.
It is optional: nothing about styling depends on it.

```tsx
import { UIReloadConfigProvider } from "uireload";

<UIReloadConfigProvider defaults={{ Button: { variant: "solid" }, Tile: { padding: "lg" } }}>
  <App />
</UIReloadConfigProvider>;
```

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

**`as`.** Layout and text components (`Box`, `Container`, `Stack`, `Grid`, `Text`, `Tile`, `List`, `Table`)
and `Button`, `IconButton` and `Link` take an `as` prop to render a different element or
component, such as a router link. `Navbar`, `SideNav` and `Breadcrumbs` draw their own links, so they take a
`linkComponent` instead.
