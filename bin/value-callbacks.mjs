/** Renames `onChange` to `onValueChange` on the components that took a value in it. */

import { localNames, replaceAll, tagsOf } from "./jsx.mjs";

const RENAMED = ["Select", "Combobox", "DateField", "MonthPicker", "Calendar"];

/**
 * @param {string} source
 * @param {Iterable<string>} [names] The components to look for, instead of those that the file imports.
 * @returns {{ code: string, count: number, notes: { line: number, text: string }[] }}
 */
export function valueCallbacks(source, names = localNames(source, RENAMED).keys()) {
  const edits = [];
  for (const name of names) {
    for (const props of tagsOf(source, name)) {
      if (props.some((prop) => prop.name === "onValueChange")) continue;
      for (const prop of props) {
        if (prop.name !== "onChange") continue;
        edits.push({ from: prop.at, to: prop.at + prop.name.length, text: "onValueChange" });
      }
    }
  }
  return { code: replaceAll(source, edits), count: edits.length, notes: [] };
}
