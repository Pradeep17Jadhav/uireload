# Example

One sentence that says what it is, and one on when to use it.

<!-- Copy this file with the folder, and fill in every section. -->

```tsx
import { Example } from "uireload/components/example";

<Example>Content</Example>;
```

## Props

| Prop           | Type                      | Default | Notes                                      |
| -------------- | ------------------------- | ------- | ------------------------------------------ |
| `size`         | `"sm" \| "md" \| "lg"`    | `"md"`  |                                            |
| `open`         | `boolean`                 |         | Controlled. Leave it out for uncontrolled. |
| `defaultOpen`  | `boolean`                 | `false` |                                            |
| `onOpenChange` | `(open: boolean) => void` |         | Called once for each change.               |
| `disabled`     | `boolean`                 | `false` |                                            |

## Styling

| Hook         | Values           | On   |
| ------------ | ---------------- | ---- |
| `data-size`  | `sm`, `md`, `lg` | root |
| `data-state` | `open`, `closed` | root |

List the parts, which are the `classNames` keys, and the component variables with their fallbacks.

## Keyboard

One row for each key: what it does, and which keys are left to the page.

## On phones and tablets

What changes on a touch screen or under 600px. Leave the section out when nothing does.

## Accessibility

- The role, and where the name comes from: `label`, `aria-label`, or the `FormField` around it.
- What is announced for each state that is shown by colour or an icon.
- For a surface: where focus goes when it opens, and where it returns when it closes.

## Behaviour at the edges

What happens with no items, long content, a narrow space, and right-to-left.

## Gaps

What it does not do yet, and why.
