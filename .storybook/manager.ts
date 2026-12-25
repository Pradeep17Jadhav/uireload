import { addons, type API } from "@storybook/manager-api";
import { GLOBALS_UPDATED, SET_GLOBALS } from "storybook/internal/core-events";
import { create } from "@storybook/theming/create";
import { dark, light, savedScheme } from "./theme";

let isDark = savedScheme() === "dark";

addons.setConfig({
  theme: create(isDark ? dark : light),
  enableShortcuts: true,
  sidebar: { showRoots: true },
});

interface Globals {
  globals?: { scheme?: string };
  /** The toolbar's own choices, without what the story on screen sets for itself. */
  userGlobals?: { scheme?: string };
}

/** The sidebar and toolbar follow the scheme chosen in the toolbar, as the pages do. */
const follow = ({ globals, userGlobals }: Globals): void => {
  const scheme = (userGlobals ?? globals)?.scheme;
  if (scheme === undefined || (scheme === "dark") === isDark) return;
  isDark = scheme === "dark";
  addons.setConfig({ theme: create(isDark ? dark : light) });
};
let storybook: API | undefined;
addons.register("uireload/scheme", (api) => {
  storybook = api;
  api.on(SET_GLOBALS, follow);
  api.on(GLOBALS_UPDATED, follow);
});

/**
 * Opens the groups of the sidebar, such as "Actions", and the overview of the components, which Storybook has no
 * setting for. Each list is opened once, when it appears, so a group that a reader closes stays closed.
 */
const opened = new WeakSet<Element>();
new MutationObserver(() => {
  const tree = document.getElementById("storybook-explorer-tree");
  const groups = tree?.querySelectorAll<HTMLElement>(
    '[data-nodetype="group"], [data-nodetype="component"][data-item-id="components-overview"]'
  );
  if (!storybook || !tree || !groups?.length || opened.has(tree)) return;
  opened.add(tree);
  // A click on a component also goes to its page, which would take the reader away from the one in the address.
  const go = storybook.selectStory;
  storybook.selectStory = () => undefined;
  for (const group of groups) {
    const button = group.matches("button") ? group : group.querySelector("button");
    if (button?.getAttribute("aria-expanded") !== "false") continue;
    // A click also marks the group and scrolls to it, unless Storybook does not find it.
    const ref = group.getAttribute("data-ref-id");
    group.removeAttribute("data-ref-id");
    button.click();
    if (ref !== null) group.setAttribute("data-ref-id", ref);
  }
  storybook.selectStory = go;
}).observe(document.documentElement, { childList: true, subtree: true });

// The introduction was one page before it became "Getting started". Links to it still work.
const address = new URL(location.href);
if (address.searchParams.get("path") === "/docs/introduction--docs") {
  address.searchParams.set("path", "/docs/getting-started-overview--docs");
  history.replaceState(null, "", address);
}
