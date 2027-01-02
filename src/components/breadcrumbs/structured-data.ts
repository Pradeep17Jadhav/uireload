/** The path as structured data, for the trail that a search engine shows in place of the address. */

import type { BreadcrumbItem, BreadcrumbsStructuredData } from "./breadcrumbs.types";

const nameOf = ({ label, textValue }: BreadcrumbItem): string => {
  if (textValue !== undefined) return textValue.trim();
  return typeof label === "string" || typeof label === "number" ? String(label).trim() : "";
};

/** An address with its site in front, when that was given. One that cannot be read is left as it is. */
function addressOf(href: string, baseUrl: string | undefined): string {
  if (baseUrl === undefined) return href;
  try {
    return new URL(href, baseUrl).href;
  } catch {
    return href;
  }
}

/**
 * A `BreadcrumbList` as JSON, or `null` when there is no path to describe: it takes two steps.
 *
 * Every step but the last needs an address, so one without is left out, as is one without a name in text.
 */
export function breadcrumbList(
  items: readonly BreadcrumbItem[],
  currentIndex: number,
  data: BreadcrumbsStructuredData
): string | null {
  const baseUrl = typeof data === "object" ? data.baseUrl : undefined;
  const steps = items
    .slice(0, currentIndex + 1)
    .filter((item, at) => nameOf(item) !== "" && (item.href !== undefined || at === currentIndex));
  if (steps.length < 2) return null;
  const list = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: steps.map((item, at) => ({
      "@type": "ListItem",
      position: at + 1,
      name: nameOf(item),
      item: item.href === undefined ? undefined : addressOf(item.href, baseUrl),
    })),
  };
  /* A label with `</script>` in it would end the element. */
  return JSON.stringify(list).replace(/</g, "\\u003c");
}
