/**
 * Links in the Markdown files of the library, for the documentation.
 *
 * A guide that has a page here is linked to that page. Only files without one are linked to on GitHub.
 */

import { GROUPS } from "./groups";

const LIBRARY = "https://github.com/Pradeep17Jadhav/uireload/blob/main/";

const page = (name: string): string => `?path=/docs/getting-started-${name}--docs`;

const PAGES: Record<string, string> = {
  "docs/frameworks.md": page("frameworks"),
  "docs/shadow-dom.md": page("shadow-dom-and-iframes"),
  "docs/theming.md": page("theming"),
  "docs/theming.md#token-reference": page("theme-variables"),
  "docs/theming.md#color-schemes": page("color-schemes"),
  "docs/customizing.md": page("customizing"),
  "docs/accessibility.md": page("accessibility"),
  "docs/accessibility-report.md": page("accessibility-report"),
  "docs/seo.md": page("search-engines"),
  "docs/i18n.md": page("translations"),
  "docs/rtl.md": page("right-to-left"),
  "CHANGELOG.md": page("changelog"),
  "src/icons/README.md": "?path=/docs/icons-gallery--docs",
};

/** The page of a component, from the path of its README. */
const componentPage = (file: string): string | undefined => {
  const folder = /^src\/components\/([^/]+)\/README\.md$/.exec(file)?.[1]?.replace(/-/g, "");
  const group = GROUPS.find(({ names }) => names.some((name) => name.toLowerCase() === folder));
  return group && `?path=/docs/${group.section}-${folder}--docs`;
};

/** Turns the relative links of a file in `folder` into links that work in the documentation. */
export const ownLinks = (markdown: string, folder = "docs/"): string =>
  markdown.replace(/\]\((\.\.?\/[^)\s]+)\)/g, (_, target: string) => {
    const { pathname, hash } = new URL(target, `file:///${folder}`);
    const file = pathname.slice(1);
    return `](${PAGES[file + hash] ?? PAGES[file] ?? componentPage(file) ?? LIBRARY + file + hash})`;
  });
