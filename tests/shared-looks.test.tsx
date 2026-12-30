/** The words for a look that components share, beside the older words that some of them began with. */

import { render } from "@testing-library/react";
import { type ReactElement } from "react";
import { describe, expect, it } from "vitest";

import {
  Accordion,
  Alert,
  CascadeSelect,
  Chip,
  MentionField,
  OneTimeCodeField,
  SearchField,
  TreeSelect,
} from "uireload";

const html = (view: ReactElement) => {
  const { container, unmount } = render(view);
  const markup = container.innerHTML.replace(/(id|for|name|aria-\w+)="[^"]*"/g, "");
  unmount();
  return markup;
};

const SOFT: Record<string, (variant: "soft" | "filled" | undefined) => ReactElement> = {
  Accordion: (variant) => (
    <Accordion variant={variant} items={[{ id: "a", title: "A", children: "x" }]} />
  ),
  CascadeSelect: (variant) => <CascadeSelect label="City" variant={variant} options={[]} />,
  Chip: (variant) => <Chip variant={variant}>New</Chip>,
  MentionField: (variant) => <MentionField label="Comment" variant={variant} />,
  OneTimeCodeField: (variant) => <OneTimeCodeField label="Code" variant={variant} />,
  SearchField: (variant) => <SearchField label="Search" variant={variant} />,
  TreeSelect: (variant) => <TreeSelect label="Place" variant={variant} items={[]} />,
};

describe("shared words for a look", () => {
  it.each(Object.entries(SOFT))("%s draws `soft` as it draws `filled`", (name, view) => {
    expect(html(view("soft"))).toBe(html(view("filled")));
    if (name !== "Chip") expect(html(view("soft"))).not.toBe(html(view(undefined)));
  });

  it("Alert draws `line` as it draws `accent`", () => {
    expect(html(<Alert variant="line">x</Alert>)).toBe(html(<Alert variant="accent">x</Alert>));
  });
});
