import type { CSSProperties, ElementType, HTMLAttributes, ReactNode, Ref } from "react";
import type { Messages } from "../../i18n";
import type { Size } from "../../foundations";
import type { PartClassNames, PartSlotProps } from "../../types";

/** `true`, or the site that the addresses belong to: `{ baseUrl: "https://example.com" }`. */
export type BreadcrumbsStructuredData = boolean | { baseUrl?: string | undefined };

/** One step of the path. */
export interface BreadcrumbItem {
  /** Stable identity, reported to `onNavigate`. Also the React key. */
  id: string;
  /** The text of the step. */
  label: ReactNode;
  /** The label as plain text, for `structuredData`. Needed when `label` is not text. */
  textValue?: string | undefined;
  /** Where the step goes. Without it, the step is a button when it has `onSelect`, or plain text. */
  href?: string | undefined;
  /** Runs when a step without an `href` is chosen. */
  onSelect?: (() => void) | undefined;
  /** Decorative icon before the label. */
  icon?: ReactNode | undefined;
  /** Marks this step as the current page. The last one is, when none says so. */
  current?: boolean | undefined;
}

/** Inner parts of breadcrumbs, for `classNames` and `slotProps`. */
export type BreadcrumbsPart =
  "root" | "list" | "item" | "link" | "icon" | "label" | "separator" | "more" | "popup" | "menu";

export interface BreadcrumbsOwnProps {
  /** The path, from the top of the site down to the current page. */
  items: readonly BreadcrumbItem[];
  /** Mark between the steps: any text or icon. A chevron by default. */
  separator?: ReactNode | undefined;
  /**
   * Most steps to show before the middle ones collapse. `"auto"` collapses as many as it takes to
   * stay on one line. Leave it out to always show them all. The hidden ones stay in the HTML.
   */
  maxItems?: number | "auto" | undefined;
  /** Steps kept at the start when collapsed. @default 1 */
  itemsBeforeCollapse?: number | undefined;
  /** Steps kept at the end when collapsed. @default 1 */
  itemsAfterCollapse?: number | undefined;
  /** What the collapsed steps do when pressed: open in a `menu`, or `expand` in place. @default "menu" */
  collapseTo?: "menu" | "expand" | undefined;
  /**
   * Adds the path as structured data (`BreadcrumbList`), which a search engine can show in its results in
   * place of the address. Give `baseUrl` when each `href` is a path, because it wants whole addresses. Use
   * it once on a page.
   *
   * @default false
   */
  structuredData?: BreadcrumbsStructuredData | undefined;
  /** Lets the path run on to a second line. Has no effect with `maxItems="auto"`. @default true */
  wrap?: boolean | undefined;
  /** When links are underlined. @default "hover" */
  underline?: "always" | "hover" | "none" | undefined;
  /** Size of the text. @default "md" */
  size?: Size | undefined;
  /** Accessible name of the landmark. @default "Breadcrumb" */
  label?: string | undefined;
  /** Component to render links with, such as a router's `Link`. @default "a" */
  linkComponent?: ElementType | undefined;
  /** Called with the id of any step that was followed, links included. */
  onNavigate?: ((id: string) => void) | undefined;
  /** Replaces the built-in strings, by key. */
  messages?: Messages | undefined;
  /** Extra class names per inner part. */
  classNames?: PartClassNames<BreadcrumbsPart> | undefined;
  /** Extra props per inner part. */
  slotProps?: PartSlotProps<BreadcrumbsPart> | undefined;
  /** Extra class name for the root element. */
  className?: string | undefined;
  /** Extra styles for the root element. */
  style?: CSSProperties | undefined;
  /** Forwarded to the root element. */
  ref?: Ref<HTMLElement> | undefined;
}

export type BreadcrumbsProps = BreadcrumbsOwnProps &
  Omit<HTMLAttributes<HTMLElement>, keyof BreadcrumbsOwnProps | "children">;
