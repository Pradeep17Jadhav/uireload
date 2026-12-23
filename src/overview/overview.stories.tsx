/**
 * Every component on one page, with a small picture of each.
 *
 * The pictures are the components themselves (`previews.tsx`), so they follow the theme, color scheme,
 * density and direction chosen in the toolbar, and cannot go out of date the way an image would.
 *
 * `overview.test.tsx` fails when a component is missing here.
 */

import { useState, type CSSProperties, type MouseEvent } from "react";
import type { Meta, StoryObj } from "@storybook/react";

import { Badge } from "uireload/components/badge";
import { Button } from "uireload/components/button";
import { EmptyState } from "uireload/components/empty-state";
import { SearchField } from "uireload/components/search-field";
import { Text } from "uireload/components/text";
import { Tile } from "uireload/components/tile";

import { docsPath, GROUPS, type OverviewItem } from "./previews";

const meta = {
  title: "Overview",
} satisfies Meta;

export default meta;

type Story = StoryObj<typeof meta>;

const TOTAL = GROUPS.reduce((sum, group) => sum + group.items.length, 0);

/** Height of the picture on a card. */
const STAGE_SIZE = "10rem";

const styles = {
  page: { display: "grid", gap: "var(--uir-space-2xl)" },
  grid: {
    display: "grid",
    gap: "var(--uir-space)",
    gridTemplateColumns: "repeat(auto-fill, minmax(min(100%, 15rem), 1fr))",
  },
  card: { display: "grid", position: "relative" },
  // Drawn over the top of the link and not in it, because a link cannot hold buttons and fields.
  stage: {
    alignItems: "center",
    background: "var(--uir-surface-sunken)",
    blockSize: STAGE_SIZE,
    borderRadius: "var(--uir-radius-sm)",
    // Holds anything a component places against the window, such as a fixed bar.
    contain: "strict",
    display: "flex",
    inset: "var(--uir-space-8)",
    insetBlockEnd: "auto",
    justifyContent: "center",
    position: "absolute",
    zIndex: 1,
  },
  copy: {
    display: "grid",
    gap: "var(--uir-space-4)",
    padding: "var(--uir-space)",
    paddingBlockStart: `calc(${STAGE_SIZE} + var(--uir-space) + var(--uir-space-4))`,
  },
  note: { color: "var(--uir-text-muted)", fontSize: "var(--uir-font-size-sm)" },
} satisfies Record<string, CSSProperties>;

interface StorybookWindow {
  __STORYBOOK_ADDONS_CHANNEL__?: { emit: (event: string, value: string) => void };
}

/**
 * Opens a page inside Storybook without loading it again. The link works without this too, and a click
 * that asks for a new tab is left to the browser.
 */
function openDocs(event: MouseEvent, path: string): void {
  const channel = (window as StorybookWindow).__STORYBOOK_ADDONS_CHANNEL__;
  if (channel === undefined || event.button !== 0) return;
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  channel.emit("navigateUrl", path);
}

function Card({ item }: { item: OverviewItem }) {
  const path = docsPath(item);

  return (
    <div style={styles.card}>
      <div style={styles.stage} aria-hidden="true" inert>
        <div style={{ inlineSize: item.width ?? "auto", zoom: item.zoom ?? 0.8 }}>
          {item.preview}
        </div>
      </div>
      <Tile
        interactive
        fullHeight
        padding="none"
        // The docs page around it underlines every link.
        style={{ textDecoration: "none" }}
        // The story is in a frame, so the link opens in the window around it.
        href={`./${path}`}
        target="_top"
        onClick={(event: MouseEvent) => openDocs(event, path)}
      >
        <div style={styles.copy}>
          <Text as="h3" variant="h5">
            {item.name}
          </Text>
          <Text as="p" style={styles.note}>
            {item.description}
          </Text>
        </div>
      </Tile>
    </div>
  );
}

function Overview() {
  const [query, setQuery] = useState("");
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);

  const groups = GROUPS.map((group) => ({
    ...group,
    items: group.items.filter((item) => {
      const text = `${item.name} ${item.description} ${item.keywords ?? ""}`.toLowerCase();
      return words.every((word) => text.includes(word));
    }),
  })).filter((group) => group.items.length > 0);
  const found = groups.reduce((sum, group) => sum + group.items.length, 0);

  return (
    <div style={styles.page}>
      <div style={{ display: "grid", gap: "var(--uir-space-sm)" }}>
        <SearchField
          fullWidth
          label="Search components"
          placeholder="Button, autocomplete, modal"
          value={query}
          onValueChange={setQuery}
        />
        <Text as="p" style={styles.note} role="status">
          {words.length === 0 ? `${TOTAL} components` : `${found} of ${TOTAL} components`}
        </Text>
      </div>
      {found === 0 && (
        <EmptyState
          title={`Nothing matches “${query.trim()}”`}
          description="Try a shorter word, or what the component does."
          actions={<Button onClick={() => setQuery("")}>Show all</Button>}
        />
      )}
      {groups.map((group) => (
        <section key={group.title} aria-label={group.title}>
          <div
            style={{
              alignItems: "center",
              display: "flex",
              gap: "var(--uir-space-sm)",
              marginBlockEnd: "var(--uir-space)",
            }}
          >
            <Text as="h2" variant="h3">
              {group.title}
            </Text>
            <Badge content={group.items.length} tone="neutral" variant="soft" />
          </div>
          <div style={styles.grid}>
            {group.items.map((item) => (
              <Card key={item.name} item={item} />
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}

/** Every component, with search. */
export const AllComponents: Story = { name: "All components", render: () => <Overview /> };
