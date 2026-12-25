import { GROUPS } from "./groups";

/** The sections, by the first part of a story's title. The ids are in the address of every page, so they stay. */
const SECTIONS: Record<string, { title: string; id: string }> = {
  Components: { title: "Components", id: "components" },
  Charts: { title: "Charts", id: "charts" },
  "Secondary components": { title: "Ready-made blocks", id: "secondary-components" },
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
  const id = `${section.id}-${name.toLowerCase()}`;
  // Few enough for one list.
  if (section.id === "charts") return { title: `${section.title}/${name}`, id };
  const group = GROUPS.find((item) => item.section === section.id && item.names.includes(name));
  return {
    title: `${section.title}/${group?.title ?? "Other"}/${name}`,
    id,
  };
}
