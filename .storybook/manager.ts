import { addons } from "@storybook/manager-api";
import { create } from "@storybook/theming/create";
import { dark, light, savedScheme } from "./theme";

addons.setConfig({
  theme: create(savedScheme() === "dark" ? dark : light),
  enableShortcuts: true,
  sidebar: { showRoots: true },
});

// The introduction was one page before it became "Getting started". Links to it still work.
const address = new URL(location.href);
if (address.searchParams.get("path") === "/docs/introduction--docs") {
  address.searchParams.set("path", "/docs/getting-started-overview--docs");
  history.replaceState(null, "", address);
}
