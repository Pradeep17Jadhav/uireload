/**
 * Finds the props of components in source code, for the codemods.
 *
 * It reads JSX by hand, because a parser would be a dependency of everyone who installs the package. It only
 * looks inside the opening tags of components that the file imports from `uireload`, and there only at the
 * props of that tag, so a prop of a nested element or something in a handler is left alone.
 */

/**
 * The names that a file has for the components in `wanted`, such as `Select`, `Picker` or `UI.Select`, each with the
 * component it stands for.
 */
export function localNames(source, wanted) {
  const names = new Map();
  const imports =
    /import\s+(?:type\s+)?(\{[^}]*\}|\*\s*as\s+[\w$]+)\s*from\s*["']uireload(?:\/components\/[\w-]+)?["']/g;
  for (const [, clause] of source.matchAll(imports)) {
    const space = /^\*\s*as\s+([\w$]+)$/.exec(clause);
    if (space !== null) {
      for (const name of wanted) names.set(`${space[1]}.${name}`, name);
      continue;
    }
    for (const part of clause.slice(1, -1).split(",")) {
      const [imported, local = imported] = part.trim().split(/\s+as\s+/);
      if (wanted.includes(imported)) names.set(local, imported);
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

/**
 * The props in the opening tag whose first prop is at or after `at`: the name, its place, and where its value
 * starts and ends.
 */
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
      const prop = { name, at: index, from: 0, to: 0 };
      props.push(prop);
      index += name.length;
      const equals = /^\s*=\s*/.exec(source.slice(index, index + 100));
      if (equals === null) continue;
      index += equals[0].length;
      const value = source[index];
      prop.from = index;
      if (value === "{") index = afterBrackets(source, index);
      else if (value === '"' || value === "'") {
        /* A JSX string has no escapes. */
        const end = source.indexOf(value, index + 1);
        index = end === -1 ? source.length : end + 1;
      } else break;
      prop.to = index;
    }
  }
  return props;
}

/** The props of every opening tag called `name`. */
export function* tagsOf(source, name) {
  const tag = new RegExp(`<${name.replace(/[.$]/g, "\\$&")}(?=[\\s<{/>])`, "g");
  for (const match of source.matchAll(tag)) {
    let start = match.index + match[0].length;
    /* `<Combobox<Country> ...>` */
    if (source[start] === "<") start = afterBrackets(source, start);
    yield propsOf(source, start);
  }
}

/** Puts each `{ from, to, text }` in the source. They must not overlap. */
export function replaceAll(source, edits) {
  let code = source;
  for (const { from, to, text } of [...edits].sort((a, b) => b.from - a.from)) {
    code = `${code.slice(0, from)}${text}${code.slice(to)}`;
  }
  return code;
}
