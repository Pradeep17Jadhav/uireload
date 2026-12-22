# Container

Centres page content, caps its width and keeps it off the edges of a narrow screen.

```tsx
<Container as="main" maxWidth="md">
  <Text variant="h1">Settings</Text>
</Container>
```

## Props

| Prop             | Type                                             | Default | Notes                                             |
| ---------------- | ------------------------------------------------ | ------- | ------------------------------------------------- |
| `maxWidth`       | `"xs" \| "sm" \| "md" \| "lg" \| "xl" \| "none"` | `"lg"`  | 444, 600, 900, 1200 or 1536px, or the full width. |
| `disableGutters` | `boolean`                                        | `false` | No inline padding.                                |
| `as`             | `ElementType`                                    | `"div"` | Such as `main` or `section`.                      |

## Design notes

The widths are the `--uir-container-*` tokens, so a theme moves every container at once.
Provenance is in `docs/references.md`.

## CSS contract

```
.uir-container   data-max-width, data-disable-gutters
```

Token (read, never declared): `--uir-container-gutter`, the padding at each inline edge, 20px by
default.

## Accessibility

Layout only; no roles. Use `as="main"` where it holds the page's main content.
