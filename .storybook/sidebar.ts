import { GROUPS } from "./groups";

const SECTIONS: Record<string, string> = {
  Components: "components",
  "Secondary components": "secondary-components",
};

export interface Place {
  title: string;
  /** The id the page had under its own title. Keeping it keeps every link to the page working. */
  id?: string;
}

/**
 * Where a page of the library goes in the sidebar. "Components/Button" becomes "Components/Actions/Button",
 * and a component that is not in `GROUPS` yet goes under "Other". Gives nothing for a page that stays put.
 */
export function placeOf(title: string | undefined): Place | undefined {
  // A page outside a section is listed above all sections. This one has an id of its own already.
  if (title === "Icons") return { title: "Icons/All icons" };
  // Opens the sections, and keeps its address.
  if (title === "Overview") return { title: "Components/Overview", id: "overview" };
  const [root = "", name, ...rest] = (title ?? "").split("/");
  const section = SECTIONS[root];
  if (section === undefined || name === undefined || rest.length > 0) return undefined;
  const group = GROUPS.find((item) => item.section === section && item.names.includes(name));
  return {
    title: `${root}/${group?.title ?? "Other"}/${name}`,
    id: `${section}-${name.toLowerCase()}`,
  };
}
