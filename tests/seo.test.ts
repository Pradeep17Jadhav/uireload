// @vitest-environment node

/**
 * What a search engine gets from every story.
 *
 * It reads the HTML that a server sends. It follows `<a href>` and nothing else, names a link by its text,
 * reads a picture by its `alt`, and never presses a button. Each rule here is one way for a component to be
 * drawn correctly and still not be read. `docs/seo.md` says where the rules come from.
 */

import { readFileSync } from "node:fs";

import { JSDOM } from "jsdom";
import { createElement as h, type ReactElement } from "react";
import { renderToString } from "react-dom/server";
import { beforeAll, describe, expect, it, vi } from "vitest";

import { Accordion } from "uireload/components/accordion";
import { Breadcrumbs } from "uireload/components/breadcrumbs";
import { Dialog } from "uireload/components/dialog";
import { Drawer } from "uireload/components/drawer";
import { Navbar } from "uireload/components/navbar";
import { Popover } from "uireload/components/popover";
import { SideNav } from "uireload/components/side-nav";
import { TabBar } from "uireload/components/tab-bar";

import { STORIES } from "./story-list";

const read = (element: ReactElement): DocumentFragment =>
  JSDOM.fragment(renderToString(element).replace(/<!-- -->/g, ""));

const show = (element: Element): string => element.outerHTML.slice(0, 160);

/** A link with no address is what this one story is about. */
const NO_ADDRESS = new Set(["link"]);

function problems(component: string, page: DocumentFragment): string[] {
  const found: string[] = [];
  const say = (rule: string, element: Element): void =>
    void found.push(`${rule}: ${show(element)}`);

  for (const link of page.querySelectorAll("a")) {
    const href = link.getAttribute("href");
    if (href === null) {
      if (!NO_ADDRESS.has(component)) say("a link without an address", link);
      continue;
    }
    if (href === "" || href === "#" || /^javascript:/i.test(href)) {
      say("an address that leads nowhere", link);
    }
    const named =
      (link.textContent ?? "").trim() !== "" ||
      link.hasAttribute("title") ||
      [...link.querySelectorAll("img")].some((image) => image.alt !== "");
    if (!named) say("a link with no text, `alt` or `title` in it", link);
    if (link.target === "_blank" && !link.hasAttribute("rel")) say("`_blank` without `rel`", link);
  }

  for (const image of page.querySelectorAll("img")) {
    if (!image.hasAttribute("alt")) say("a picture without `alt`", image);
    if (image.getAttribute("src") === null) say("a picture without `src`", image);
  }

  for (const drawing of page.querySelectorAll("svg")) {
    const named =
      drawing.hasAttribute("aria-label") ||
      drawing.hasAttribute("aria-labelledby") ||
      drawing.querySelector("title") !== null;
    if (!named && drawing.closest("[aria-hidden='true']") === null) {
      say("a drawing that is neither named nor hidden", drawing);
    }
  }

  for (const element of page.querySelectorAll("[style*='url(']")) {
    if (element.closest("svg") === null) say("a picture in CSS, which is not indexed", element);
  }

  for (const second of [...page.querySelectorAll("h1")].slice(1)) say("a second `h1`", second);

  for (const data of page.querySelectorAll("script")) {
    if (data.type !== "application/ld+json") say("a script", data);
    else expect(() => JSON.parse(data.textContent ?? "") as unknown).not.toThrow();
  }
  return found;
}

beforeAll(() => void vi.stubGlobal("CSS", undefined));

describe("every story, as a search engine reads it", () => {
  it.each(STORIES.map((story) => [story.component, story.name, story] as const))(
    "%s %s",
    (component, _name, story) => {
      expect(problems(component, read(story.element()))).toEqual([]);
    }
  );
});

describe("what is closed is in the HTML", () => {
  const addresses = (element: ReactElement): (string | null)[] =>
    [...read(element).querySelectorAll("a")].map((link) => link.getAttribute("href"));
  const nested = [
    {
      id: "docs",
      label: "Docs",
      items: [
        { id: "start", label: "Start", href: "/docs/start" },
        { id: "api", label: "API", href: "/docs/api" },
      ],
    },
  ];

  it("links inside a closed item of a Navbar", () => {
    expect(addresses(h(Navbar, { items: nested }))).toEqual(["/docs/start", "/docs/api"]);
  });

  it("links inside a closed item and a closed group of a SideNav", () => {
    expect(addresses(h(SideNav, { items: nested }))).toEqual(["/docs/start", "/docs/api"]);
    const grouped = [
      { type: "group" as const, id: "g", label: "More", collapsible: true, items: nested },
    ];
    expect(addresses(h(SideNav, { items: grouped, defaultExpanded: [] }))).toEqual([
      "/docs/start",
      "/docs/api",
    ]);
  });

  it("links of a SideNav that only shows icons, with the parent's own page", () => {
    const items = [{ ...nested[0]!, href: "/docs" }];
    expect(addresses(h(SideNav, { items, collapsed: true }))).toEqual([
      "/docs",
      "/docs/start",
      "/docs/api",
    ]);
  });

  it("collapsed steps of Breadcrumbs, in their order", () => {
    const items = ["a", "b", "c", "d", "e"].map((id) => ({ id, label: id, href: `/${id}` }));
    expect(addresses(h(Breadcrumbs, { items, maxItems: 3 }))).toEqual(["/a", "/b", "/c", "/d"]);
  });

  it("closed panels of an Accordion and a TabBar, unless they are lazy", () => {
    const text = (element: ReactElement): string => read(element).textContent ?? "";
    const items = [{ id: "a", title: "Shipping", children: "Two days" }];
    expect(text(h(Accordion, { items }))).toContain("Two days");
    expect(text(h(Accordion, { items, lazy: true }))).not.toContain("Two days");
    const tabs = [
      { value: "a", label: "Overview", panel: "First" },
      { value: "b", label: "Details", panel: "Second" },
    ];
    expect(text(h(TabBar, { label: "Product", items: tabs }))).toContain("Second");
  });

  it("the content of a closed Dialog, Drawer and Popover, when `prerender` asks for it", () => {
    const link = h("a", { href: "/terms" }, "Terms");
    for (const surface of [Dialog, Drawer, Popover] as const) {
      const element = (prerender: boolean): ReactElement =>
        h(surface as typeof Dialog, { title: "Legal", "aria-label": "Legal", prerender }, link);
      expect(addresses(element(false))).toEqual([]);
      expect(addresses(element(true))).toEqual(["/terms"]);
      expect(read(element(true)).querySelector("a")?.closest("[hidden]")).not.toBeNull();
    }
  });
});

describe("docs/seo.md", () => {
  it("says what every component is for a search engine", () => {
    const page = readFileSync("docs/seo.md", "utf8").split("## Every component")[1] ?? "";
    const folders = [...new Set(STORIES.map((story) => story.component))];
    expect(folders.filter((folder) => !page.includes(`\`${folder}\``))).toEqual([]);
  });
});
