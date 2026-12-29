/**
 * Changes code for 0.11.0 or older into code for 1.0.0: everything that `value-callbacks` does, and the names that
 * 1.0.0 made the same in every component.
 *
 * Running it again changes nothing more.
 */

import { localNames, replaceAll, tagsOf } from "./jsx.mjs";
import { valueCallbacks } from "./value-callbacks.mjs";

const OUTLINE = { values: { variant: { outlined: "outline" } } };
const ICONS = { keys: { startIcon: "start-icon", endIcon: "end-icon" } };
const ADORNMENTS = {
  keys: { startAdornment: "start-adornment", endAdornment: "end-adornment" },
};
const CLOSE = { props: { onDismiss: "onClose" } };

/**
 * For each component: `props` that have a new name, `values` of a prop that have a new name, and `keys` of
 * `classNames` and `slotProps` that have a new name.
 */
const CHANGES = {
  Accordion: OUTLINE,
  Alert: { ...OUTLINE, props: { titleLevel: "titleAs" } },
  Button: ICONS,
  Chip: OUTLINE,
  Drawer: CLOSE,
  MultiCombobox: { props: { onInputValueChange: "onInputChange" } },
  NumberField: ADORNMENTS,
  Pagination: OUTLINE,
  PasswordField: OUTLINE,
  SearchField: OUTLINE,
  Snackbar: CLOSE,
  Spinner: { values: { thickness: { md: "regular" } } },
  Stepper: { values: { navigation: { "non-linear": "free" } } },
  TabBar: { values: { activation: { "automatic-activation": "automatic" } } },
  Textbox: { ...OUTLINE, ...ADORNMENTS },
  Tooltip: { values: { placement: { "inline-start": "start", "inline-end": "end" } } },
};

/** Every old name that can stand in the defaults of `UIReloadConfigProvider`. */
const OLD =
  /["'`](?:outlined|automatic-activation|inline-start|inline-end|non-linear)["'`]|\b(?:titleLevel|onDismiss|onInputValueChange|startIcon|endIcon|startAdornment|endAdornment|thickness)\b/;

/** The edits that give the quoted words in a value their new names. What a value is compared with is left alone. */
function* quoted(source, { from, to }, names) {
  for (const match of source.slice(from, to).matchAll(/(?<![=!]=\s*)(["'`])([\w-]+)\1/g)) {
    if (!Object.hasOwn(names, match[2])) continue;
    const start = from + match.index + 1;
    yield { from: start, to: start + match[2].length, text: names[match[2]] };
  }
}

/** The edits that give the keys of an object their new names. */
function* renamedKeys(source, { from, to }, names) {
  for (const match of source.slice(from, to).matchAll(/(?<![\w$.-])(["']?)([\w]+)\1(?=\s*:)/g)) {
    if (!Object.hasOwn(names, match[2])) continue;
    const start = from + match.index;
    yield { from: start, to: start + match[0].length, text: `"${names[match[2]]}"` };
  }
}

/**
 * @param {string} source
 * @returns {{ code: string, count: number, notes: { line: number, text: string }[] }} `notes` are the places to
 *   look at by hand.
 */
export function v1(source) {
  const before = valueCallbacks(source);
  const { code } = before;
  const edits = [];
  const notes = [];
  const note = (at, text) => notes.push({ line: code.slice(0, at).split("\n").length, text });

  const wanted = [...Object.keys(CHANGES), "UIReloadConfigProvider"];
  for (const [name, component] of localNames(code, wanted)) {
    const { props: renamed = {}, values = {}, keys = {} } = CHANGES[component] ?? {};
    for (const props of tagsOf(code, name)) {
      for (const prop of props) {
        const to = Object.hasOwn(renamed, prop.name) ? renamed[prop.name] : undefined;
        if (to !== undefined && props.some((other) => other.name === to)) {
          note(
            prop.at,
            `${component} has no \`${prop.name}\` any more. Move what it does into \`${to}\`.`
          );
        } else if (to !== undefined) {
          edits.push({ from: prop.at, to: prop.at + prop.name.length, text: to });
        }
        if (Object.hasOwn(values, prop.name)) {
          edits.push(...quoted(code, prop, values[prop.name]));
        }
        if (prop.name === "classNames" || prop.name === "slotProps") {
          edits.push(...renamedKeys(code, prop, keys));
        }
        const value = code.slice(prop.from, prop.to);
        if (
          component === "TabBar" &&
          prop.name === "activation" &&
          /["'`]automatic["'`]/.test(value)
        ) {
          note(
            prop.at,
            '`activation="automatic"` now always selects the tab that gets focus. For what it did before, use "auto" or leave it out.'
          );
        }
        if (component === "UIReloadConfigProvider" && prop.name === "defaults" && OLD.test(value)) {
          note(
            prop.at,
            "The defaults of `UIReloadConfigProvider` may have old names. TypeScript shows which."
          );
        }
      }
    }
  }
  return { code: replaceAll(code, edits), count: before.count + edits.length, notes };
}
