/// <reference types="vite/client" />

/** The library inside a shadow root and inside an iframe. Open the dialog and the list: both stay in there. */

import { useEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { createRoot } from "react-dom/client";
import type { Meta, StoryObj } from "@storybook/react";

import { Button, Dialog, Select, Stack, Textbox, UIReloadConfigProvider } from "uireload";
import styles from "../../dist/index.css?inline";

const meta = {
  title: "Examples/Isolated",
} satisfies Meta;

export default meta;
type Story = StoryObj;

function Settings() {
  const [open, setOpen] = useState(false);
  return (
    <Stack direction="row" spacing={1} alignItems="end">
      <Select
        label="Plan"
        defaultValue="team"
        options={[
          { value: "solo", label: "Solo" },
          { value: "team", label: "Team" },
        ]}
      />
      <Button variant="solid" onClick={() => setOpen(true)}>
        Rename
      </Button>
      <Dialog open={open} onOpenChange={setOpen} title="Rename the project">
        <Textbox label="Name" defaultValue="Aurora" />
      </Dialog>
    </Stack>
  );
}

function Shadow({ children }: { children: ReactNode }) {
  const host = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (host.current === null) return;
    const shadow = host.current.shadowRoot ?? host.current.attachShadow({ mode: "open" });
    const sheet = new CSSStyleSheet();
    sheet.replaceSync(styles);
    shadow.adoptedStyleSheets = [sheet];
    const root = createRoot(shadow);
    root.render(<UIReloadConfigProvider container={shadow}>{children}</UIReloadConfigProvider>);
    // React must not take a root away while it is drawing another one.
    return () => void setTimeout(() => root.unmount());
  }, [children]);

  return <div ref={host} />;
}

const settings = <Settings />;

/**
 * The page has the theme, so the shadow root needs only `styles.css`. On a page without UIReload, add `shadow.css`.
 */
export const InAShadowRoot: Story = { render: () => <Shadow>{settings}</Shadow> };

function Frame({ scheme, dir, children }: { scheme: string; dir: string; children: ReactNode }) {
  const [body, setBody] = useState<HTMLElement | null>(null);

  return (
    <iframe
      title="Preview"
      srcDoc={`<!doctype html><html lang="en" dir="${dir}" data-uir-scheme="${scheme}"><style>${styles} body { background: var(--uir-background); }</style><body></body></html>`}
      onLoad={(event) => setBody(event.currentTarget.contentDocument?.body ?? null)}
      style={{ border: "1px solid var(--uir-border)", inlineSize: "100%", blockSize: "20rem" }}
    >
      {body !== null &&
        createPortal(
          <UIReloadConfigProvider container={body}>{children}</UIReloadConfigProvider>,
          body
        )}
    </iframe>
  );
}

/** The dialog covers the iframe, and not the page around it. */
export const InAnIframe: Story = {
  render: (_, { globals }) => (
    <Frame
      key={`${String(globals["scheme"])} ${String(globals["direction"])}`}
      scheme={String(globals["scheme"] ?? "light")}
      dir={String(globals["direction"] ?? "ltr")}
    >
      {settings}
    </Frame>
  ),
};
