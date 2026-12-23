import { DocsContext, Markdown } from "@storybook/blocks";
import { useContext, type MouseEvent } from "react";
import text from "../CHANGELOG.md?raw";
import { Chip } from "uireload/components/chip";
import { TableOfContents } from "uireload/components/table-of-contents";
import { savedScheme } from "./theme";
import "./changelog.css";

const LIBRARY = "https://github.com/Pradeep17Jadhav/uireload/blob/main/";

/** In the library's changelog, but never published to npm. */
const NOT_PUBLISHED = ["0.1.0", "0.3.0"];

interface Version {
  version: string;
  id: string;
  date: string;
  body: string;
}

const slug = (heading: string): string =>
  heading
    .toLowerCase()
    .replace(/[^\w\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-");

/** The changelog of the library this documentation is built from, newest first. */
const VERSIONS: Version[] = text
  .replace(/\r\n/g, "\n")
  .split(/^## /m)
  .flatMap((part) => {
    const [, version, date] = /^\[(\d+\.\d+\.\d+)\] - (\S+)/.exec(part) ?? [];
    if (version === undefined || date === undefined || NOT_PUBLISHED.includes(version)) return [];
    const id = `v${version.replace(/\./g, "-")}`;
    const body = part
      .slice(part.indexOf("\n"))
      // Every version has headings such as "Fixed", so their ids and the links to them name the version.
      .replace(/\]\(#/g, `](#${id}-`)
      .replace(/\]\(\.\//g, `](${LIBRARY}`);
    return [{ version, id, date, body }];
  });

const ITEMS = VERSIONS.map(({ id, version }) => ({ id, label: version }));

export function Changelog() {
  const { channel } = useContext(DocsContext);

  /* The page is in a frame whose links open in the window around it, so a plain jump would leave the page. */
  const jump = (event: MouseEvent<HTMLElement>): void => {
    const link = (event.target as HTMLElement).closest("a");
    const id = link?.getAttribute("href")?.slice(1);
    const heading = id === undefined ? null : document.getElementById(id);
    if (heading === null || event.metaKey || event.ctrlKey || event.shiftKey) return;
    event.preventDefault();
    heading.scrollIntoView();
    heading.focus({ preventScroll: true });
    channel.emit("navigateUrl", `#${id}`);
  };

  return (
    <div className="changelog" data-uir-scheme={savedScheme()}>
      <div className="changelog__versions">
        {VERSIONS.map(({ version, id, date, body }) => (
          <section key={id} aria-labelledby={id}>
            <h2 id={id} tabIndex={-1} className="changelog__version">
              {version}
            </h2>
            <Chip size="sm" variant="outlined" className="sb-unstyled">
              <time dateTime={date}>{date}</time>
            </Chip>
            <Markdown options={{ slugify: (heading: string) => `${id}-${slug(heading)}` }}>
              {body}
            </Markdown>
          </section>
        ))}
      </div>
      <TableOfContents
        items={ITEMS}
        title="Versions"
        sticky
        className="changelog__contents sb-unstyled"
        onClick={jump}
      />
    </div>
  );
}
