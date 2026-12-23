/**
 * Renames `onChange` to `onValueChange` on the components that took a value in it.
 *
 * It reads JSX by hand, because a parser would be a dependency of everyone who installs the package. It only
 * looks inside the opening tags of components that the file imports from `uireload`, and there only at the
 * props of that tag, so an `onChange` in a nested element or a handler is left alone.
 */

const RENAMED = ["Select", "Combobox", "DateField", "MonthPicker", "Calendar"];

/** The names that a file has for the renamed components, such as `Select`, `Picker` or `UI.Select`. */
function localNames(source) {
  const names = new Set();
  const imports =
    /import\s+(?:type\s+)?(\{[^}]*\}|\*\s*as\s+[\w$]+)\s*from\s*["']uireload(?:\/components\/[\w-]+)?["']/g;
  for (const [, clause] of source.matchAll(imports)) {
    const space = /^\*\s*as\s+([\w$]+)$/.exec(clause);
    if (space !== null) {
      for (const name of RENAMED) names.add(`${space[1]}.${name}`);
      continue;
    }
    for (const part of clause.slice(1, -1).split(",")) {
      const [imported, local = imported] = part.trim().split(/\s+as\s+/);
      if (RENAMED.includes(imported)) names.add(local);
    }
  }
  return names;
}

/** The index after a quoted string that starts at `at`. A template can hold code in `${}`. */
function afterString(source, at) {
  const quote = source[at];
  for (let index = at + 1; index < source.length; index += 1) {
    if (source[index] === "\\") index += 1;
    else if (source[index] === quote) return index + 1;
    else if (quote === "`" && source.startsWith("${", index)) {
      index = afterBrackets(source, index + 1) - 1;
    }
  }
  return source.length;
}

/** The index after a comment that starts at `at`, or `at` when none does. */
function afterComment(source, at) {
  const end = source.startsWith("//", at) ? "\n" : source.startsWith("/*", at) ? "*/" : null;
  if (end === null) return at;
  const found = source.indexOf(end, at + 2);
  return found === -1 ? source.length : found + end.length;
}

const PAIRS = { "{": "}", "(": ")", "[": "]", "<": ">" };

/** The index after the bracket that closes the one at `at`. */
function afterBrackets(source, at) {
  const open = source[at];
  const close = PAIRS[open];
  let depth = 0;
  for (let index = at; index < source.length;) {
    const char = source[index];
    const next = afterComment(source, index);
    if (next !== index) {
      index = next;
      continue;
    }
    /* An apostrophe in the text of an element, as in `<p>It's</p>`, does not start a string. */
    if (char === '"' || char === "`" || (char === "'" && !/[\w>]/.test(source[index - 1] ?? ""))) {
      index = afterString(source, index);
      continue;
    }
    if (char === open) depth += 1;
    else if (char === close && source[index - 1] !== "=") depth -= 1;
    index += 1;
    if (depth === 0) return index;
  }
  return source.length;
}

/** The names of the props in the opening tag whose first prop is at or after `at`, with their places. */
function propsOf(source, at) {
  const props = [];
  let index = at;
  while (index < source.length) {
    const char = source[index];
    const next = afterComment(source, index);
    if (next !== index) index = next;
    else if (/\s/.test(char)) index += 1;
    else if (char === "{") index = afterBrackets(source, index);
    else {
      const name = /^[\w$:-]+/.exec(source.slice(index, index + 100))?.[0];
      /* `>` or `/>`, or something that is not JSX after all. */
      if (name === undefined) break;
      props.push({ name, at: index });
      index += name.length;
      const equals = /^\s*=\s*/.exec(source.slice(index, index + 100));
      if (equals === null) continue;
      index += equals[0].length;
      const value = source[index];
      if (value === "{") index = afterBrackets(source, index);
      else if (value === '"' || value === "'") {
        /* A JSX string has no escapes. */
        const end = source.indexOf(value, index + 1);
        index = end === -1 ? source.length : end + 1;
      } else break;
    }
  }
  return props;
}

/**
 * @param {string} source
 * @param {Iterable<string>} [names] The components to look for, instead of those that the file imports.
 * @returns {{ code: string, count: number }}
 */
export function valueCallbacks(source, names = localNames(source)) {
  const places = [];
  for (const name of names) {
    const tag = new RegExp(`<${name.replace(/[.$]/g, "\\$&")}(?=[\\s<{/>])`, "g");
    for (const match of source.matchAll(tag)) {
      let start = match.index + match[0].length;
      /* `<Combobox<Country> ...>` */
      if (source[start] === "<") start = afterBrackets(source, start);
      const props = propsOf(source, start);
      if (props.some((prop) => prop.name === "onValueChange")) continue;
      for (const prop of props) if (prop.name === "onChange") places.push(prop.at);
    }
  }
  let code = source;
  for (const at of places.sort((a, b) => b - a)) {
    code = `${code.slice(0, at)}onValueChange${code.slice(at + "onChange".length)}`;
  }
  return { code, count: places.length };
}
