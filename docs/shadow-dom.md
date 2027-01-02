# Shadow DOM and iframes

UIReload does not use shadow DOM. Its styles are in the page, in cascade layers, which is what lets you theme a component with a
variable and change it with a class. It does work inside a shadow root or an iframe of yours, such as for a widget on somebody
else's page, or a preview.

Two things are needed there: the styles, because those of the page do not reach inside, and a `container`, because dialogs,
menus and messages would open at the end of the page outside.

## A custom element with a shadow root

```tsx
import { createRoot, type Root } from "react-dom/client";
import { UIReloadConfigProvider } from "uireload";
import shadowTokens from "uireload/shadow.css?inline";
import styles from "uireload/styles.css?inline";
import { App } from "./App";

const sheet = new CSSStyleSheet();
sheet.replaceSync(styles);
const tokens = new CSSStyleSheet();
tokens.replaceSync(shadowTokens);

class MyWidget extends HTMLElement {
  #root: Root | undefined;

  connectedCallback() {
    const shadow = this.shadowRoot ?? this.attachShadow({ mode: "open" });
    shadow.adoptedStyleSheets = [sheet, tokens];
    this.#root = createRoot(shadow);
    this.#root.render(
      <UIReloadConfigProvider container={shadow}>
        <App />
      </UIReloadConfigProvider>
    );
  }

  disconnectedCallback() {
    this.#root?.unmount();
  }
}

customElements.define("my-widget", MyWidget);
```

- **`uireload/shadow.css` is needed as well.** The variables of the theme are set on `:root`, which matches nothing in a shadow root.
  This file sets them on the element around it. If UIReload is on the page too, they come from there and you can leave it out.
- **`?inline`** gives the stylesheet as text, in Vite. Another bundler has its own way, or put a `<link>` in the shadow root.
- **`mode: "open"`.** In a closed one the browser does not tell where a press or the focus is, so a menu cannot know when to close.
- **Only some components?** Use `uireload/core.css` with `uireload/components/<name>/styles.css` for each, in place of `styles.css`.
- **Themes:** `theme.css(":host")` writes a theme of `createTheme` for the shadow root.
- **Schemes and direction:** set them on the element itself: `<my-widget data-uir-scheme="dark" dir="rtl">`. A `dir` on the page is
  followed as well.

## An iframe

```tsx
import { useState } from "react";
import { createPortal } from "react-dom";
import { UIReloadConfigProvider } from "uireload";
import styles from "uireload/styles.css?inline";

function Preview({ children }: { children: React.ReactNode }) {
  const [body, setBody] = useState<HTMLElement | null>(null);

  return (
    <iframe
      title="Preview"
      srcDoc={`<!doctype html><html lang="en"><style>${styles}</style><body></body></html>`}
      onLoad={(event) => setBody(event.currentTarget.contentDocument!.body)}
    >
      {body &&
        createPortal(
          <UIReloadConfigProvider container={body}>{children}</UIReloadConfigProvider>,
          body
        )}
    </iframe>
  );
}
```

The document in the iframe has a `:root` of its own, so `shadow.css` is not needed. Media queries in CSS and
`useMediaQuery` both follow the size of the iframe.

## What `container` does

It is an element, a shadow root, or a function that returns one. Every surface inside the provider opens in it: `Dialog`, `Drawer`,
`Popover`, `Menu`, `Select` and the other lists, `Tooltip`, `Snackbar`, `Toaster`, `Tour`, `CommandPalette` and `ImageViewer`.
Keys, presses and focus are followed there too, components speak to screen readers from there, and `useColorScheme` sets the scheme
on the element with the shadow root. While it is `null`, surfaces wait until it is there, and nothing outside is touched.

A function can be written in place, such as `container={() => ref.current}`. It is asked again after each render of the provider.

`announce` is a function and not a component, so it does not know the provider. Say where: `announce("Saved", { container })`.

Without a provider, everything opens at the end of the page, as before.

## Limits

- A label, a description or an `id` outside the shadow root cannot be joined to a control inside it. That is a rule of the browser.
- A link to `#id` does not find an element in a shadow root. `TableOfContents` and the skip link of `AppShell` go there by themselves. For a
  link of your own, call `scrollIntoView()` on the element.
- The page outside is not blocked while a modal dialog is open in an iframe. It covers the iframe and not the page.
- `colorSchemeScript()` sets the scheme on the `<html>` of its own document.
