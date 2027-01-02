# Using UIReload in a framework

Three things differ from one framework to the next: where the stylesheet goes, how a saved colour scheme is there before the
first paint, and how your router's link gets into a component. Everything else is the same everywhere, and there is no
provider to add.

Each part below was followed in a new app with a production build, in January 2027: Vite 8, Next.js 16, React Router 8,
TanStack Start and Router 1, Astro 7, Storybook 11 and Tailwind 4.

Run `npx uireload init` once as well. It tells the coding agents in your project where the documentation is. It does not change
your code.

## Vite

Import the stylesheets in `src/main.tsx`, before your own.

```tsx
import "uireload/styles.css";
import "uireload/baseline.css";
import "./index.css";
import App from "./App.tsx";
```

`baseline.css` gives the page itself the background, text colour and font of the theme. Leave it out if your app has those.
The template of Vite has an `index.css` with styles for buttons and headings. Remove what you do not want to keep: rules that
are in no layer win over every component.

Without a server, the script for a saved colour scheme goes into `index.html` from `vite.config.ts`:

```ts
import react from "@vitejs/plugin-react";
import { colorSchemeScript } from "uireload/color-scheme-script";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [
    react(),
    {
      name: "color-scheme",
      transformIndexHtml: () => [
        { tag: "script", children: colorSchemeScript(), injectTo: "head-prepend" },
      ],
    },
  ],
});
```

You only need it if people can choose a scheme, such as with `ThemeSwitch` or `useColorScheme`.

## Next.js

### App Router

`src/app/layout.tsx` loads the styles and the script. `suppressHydrationWarning` is for the attribute that the script adds to
`<html>` before React starts.

```tsx
import "./globals.css";
import "uireload/styles.css";
import "uireload/baseline.css";
import { colorSchemeScript } from "uireload/color-scheme-script";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: colorSchemeScript() }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
```

**Put the reset of the template in a layer.** The `globals.css` of a new app has `* { padding: 0; margin: 0 }` and a rule for
links. In no layer, they take the padding away from every button. In a layer that comes first, they do what they are for:

```css
@layer reset, uireload;

@layer reset {
  * {
    box-sizing: border-box;
    padding: 0;
    margin: 0;
  }
}
```

**Server components.** Import from `uireload/components/<name>` and `uireload/icons/<Name>`, which work in a server
component as they are. `uireload` itself needs a file that starts with `"use client"`, because a server calls its plain
functions, such as `createTheme`.

**`next/link`.** A server component cannot hand a function to a client component, and in a server component `next/link` is
one. Export it from a client file once:

```tsx
// src/app/link.tsx
"use client";

import Link from "next/link";

export { Link };
```

Then it goes into `as`, and into the `linkComponent` of `Navbar`, `SideNav` and `Breadcrumbs`, from any page:

```tsx
import { Breadcrumbs } from "uireload/components/breadcrumbs";
import { Button } from "uireload/components/button";
import { Link } from "./link";

export default function Home() {
  return (
    <main>
      <Breadcrumbs
        linkComponent={Link}
        items={[
          { id: "home", label: "Home", href: "/" },
          { id: "now", label: "Reports" },
        ]}
      />
      <Button as={Link} href="/about" variant="solid">
        About
      </Button>
    </main>
  );
}
```

### Pages Router

The stylesheets go into `pages/_app.tsx`, and the script into `pages/_document.tsx`:

```tsx
import { Head, Html, Main, NextScript } from "next/document";
import { colorSchemeScript } from "uireload/color-scheme-script";

export default function Document() {
  return (
    <Html lang="en" suppressHydrationWarning>
      <Head>
        <script dangerouslySetInnerHTML={{ __html: colorSchemeScript() }} />
      </Head>
      <body>
        <Main />
        <NextScript />
      </body>
    </Html>
  );
}
```

There are no server components here, so `next/link` goes into `as` and `linkComponent` as it is.

## React Router

This is for framework mode, which is what Remix became. In `app/root.tsx`, import the stylesheet and put the script in the
head of `Layout`:

```tsx
import "uireload/styles.css";
import "uireload/baseline.css";
import { colorSchemeScript } from "uireload/color-scheme-script";

export function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: colorSchemeScript() }} />
        <Meta />
        <Links />
      </head>
      <body>
        {children}
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
}
```

The template comes with Tailwind. Keep it, and load the styles as the [Tailwind](#tailwind) part says instead.

Its `Link` takes `to`. In `as` you write `to` yourself. `linkComponent` is given `href`, so it needs a line between the two:

```tsx
import { Link } from "react-router";

const RouterLink = ({ href, ...rest }: { href?: string }) => <Link to={href ?? "/"} {...rest} />;

<Button as={Link} to="/about">
  About
</Button>;
<Breadcrumbs linkComponent={RouterLink} items={items} />;
```

## TanStack Start and Router

**Start.** The template loads `src/styles.css` with `?url` in `src/routes/__root.tsx`. Load UIReload in that file, as the
[Tailwind](#tailwind) part says, and replace the theme script of the template with ours:

```tsx
import { HeadContent, ScriptOnce, Scripts } from "@tanstack/react-router";
import { colorSchemeScript } from "uireload/color-scheme-script";

function RootDocument({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <ScriptOnce>{colorSchemeScript()}</ScriptOnce>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}
```

**Router, without a server.** Load the styles the same way, and take the script from the [Vite](#vite) part.

The `Link` of both takes `to`, so `as` and `linkComponent` are used as in the [React Router](#react-router) part, with `Link`
from `@tanstack/react-router`.

## Astro

Add React with `npx astro add react`. Then load the styles in your layout or page:

```astro
---
import "uireload/styles.css";
import "uireload/baseline.css";
import { colorSchemeScript } from "uireload/color-scheme-script";
import { Breadcrumbs } from "uireload/components/breadcrumbs";
import { Button } from "uireload/components/button";
import { ThemeSwitch } from "uireload/components/theme-switch";
---

<html lang="en">
  <head>
    <script is:inline set:html={colorSchemeScript()} />
  </head>
  <body>
    <Breadcrumbs items={[{ id: "home", label: "Home", href: "/" }, { id: "now", label: "Reports" }]} />
    <ThemeSwitch client:load />
    <Button href="/about" variant="solid">About</Button>
  </body>
</html>
```

- **Without `client:load`** a component is HTML and CSS, with no JavaScript. That is enough for what only shows something or is a
  link: `Text`, `Badge`, `Alert`, `Table`, `Breadcrumbs`, `Button` with an `href`, `Callout`, `KeyValueList`, and the
  layout components.
- **With `client:load`** it reacts. Everything that opens, changes or is typed into needs it.
- **Each one is an app of its own.** `UIReloadConfigProvider` does not reach from one to the next, and neither does state. Put
  parts that belong together in one React component, and give that one `client:load`.

## Storybook

Load the styles in `.storybook/preview.tsx`, and add a switch for the scheme and the direction:

```tsx
import { definePreview } from "@storybook/react-vite";
import { useEffect } from "react";
import "uireload/styles.css";
import "uireload/baseline.css";

export default definePreview({
  addons: [],
  globalTypes: {
    scheme: {
      toolbar: {
        title: "Scheme",
        icon: "mirror",
        items: ["light", "dark", "high-contrast"],
        dynamicTitle: true,
      },
    },
    direction: {
      toolbar: {
        title: "Direction",
        icon: "transfer",
        items: ["ltr", "rtl"],
        dynamicTitle: true,
      },
    },
  },
  initialGlobals: { scheme: "light", direction: "ltr" },
  decorators: [
    (Story, { globals }) => {
      useEffect(() => {
        document.documentElement.dataset.uirScheme = globals.scheme;
        document.documentElement.dir = globals.direction;
      }, [globals.scheme, globals.direction]);
      return <Story />;
    },
  ],
});
```

Keep the addons that your `preview` has already. The scheme and the direction are set on `<html>`, and not around the story, so
that dialogs and menus have them too.

## Tailwind

Load both from one stylesheet, and name the order of the layers in its first line:

```css
@layer theme, base, uireload, components, utilities;
@import "tailwindcss";
@import "uireload/styles.css";
@import "uireload/baseline.css";
```

- The reset of Tailwind is in `base`, before UIReload, so it does not take the borders and padding of the components.
- The utilities come after UIReload, so `<Button className="mt-8">` and `<Tile className="p-2">` do what they say.
- Do not import `uireload/styles.css` from JavaScript as well. Its layer would be named first, and the reset would win.

To use the colours of the theme in utilities, name them for Tailwind:

```css
@theme inline {
  --color-primary: var(--uir-primary);
  --color-surface: var(--uir-surface);
  --color-muted: var(--uir-text-muted);
}
```

Then `text-muted` and `bg-surface` follow the scheme, with no `dark:`.

## In a shadow root or an iframe

See [Shadow DOM and iframes](./shadow-dom.md).
