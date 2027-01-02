#!/usr/bin/env node
/**
 * Write the documentation that ships in the package for AI coding agents.
 *
 * ## Why it is generated
 *
 * An agent working in a consumer's app reads `node_modules`, not this repository. It finds the type
 * declarations there, but nothing that lists the components or says which one to pick. These files are
 * that list, at the installed version, with no network request.
 *
 * Everything comes from the built declarations: the comment on each component and on each prop. So there
 * is one place to edit, and an agent, an editor's hover text and these files always say the same thing.
 *
 * ## Output
 *
 *   dist/docs/llms.txt                 start here: setup, rules, and one line per component
 *   dist/docs/components/<name>.md     props, defaults, item types, parts and examples
 *   dist/docs/icons.md                 every icon name
 *   dist/docs/guides/*.md              the consumer guides from `docs/`
 *
 * Runs at the end of `npm run build`, after the declarations exist.
 */

import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import process from "node:process";
import ts from "typescript";

const ROOT = process.cwd();
const OUT = join(ROOT, "dist", "docs");
const REPOSITORY = "https://github.com/Pradeep17Jadhav/uireload/blob/main";
const GUIDES = [
  "frameworks",
  "theming",
  "customizing",
  "accessibility",
  "seo",
  "rtl",
  "i18n",
  "shadow-dom",
];

/** Props every component takes in the same way. Explained once, in `llms.txt`. */
const SHARED = new Set(["className", "classNames", "slotProps", "style", "ref"]);

/** Published names in a source folder: `button` from a folder, `Add` from `Add.tsx`. */
const componentNames = () =>
  readdirSync(join(ROOT, "src", "components"), { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && !entry.name.startsWith("_"))
    .map((entry) => entry.name)
    .sort();

const iconNames = () =>
  readdirSync(join(ROOT, "src", "icons"))
    .filter((name) => name.endsWith(".tsx") && !/^_|\.(test|stories)\./.test(name))
    .map((name) => name.slice(0, -".tsx".length))
    .sort();

/* ------------------------------------------------------------ reading types --- */

/** Open every component's declarations in one program, which is far quicker than one each. */
export function openPackage(names = componentNames()) {
  const files = names.map((name) => join(ROOT, "dist", "components", name, "index.d.ts"));
  const missing = files.find((file) => !existsSync(file));
  if (missing) throw new Error(`${missing} does not exist. Run \`npm run build\` first.`);

  const program = ts.createProgram(files, {
    strict: true,
    skipLibCheck: true,
    types: [],
    jsx: ts.JsxEmit.ReactJSX,
    module: ts.ModuleKind.ESNext,
    moduleResolution: ts.ModuleResolutionKind.Bundler,
    target: ts.ScriptTarget.ES2022,
  });
  return { program, checker: program.getTypeChecker(), files, names };
}

const isOurs = (symbol) =>
  (symbol.declarations ?? []).some((d) => !d.getSourceFile().fileName.includes("node_modules"));

const oneLine = (text) => text.replace(/\s+/g, " ").trim();

/** The first paragraph, which every comment here uses for what the thing is. */
const summaryOf = (text) => oneLine(text.split(/\n\s*\n/)[0] ?? "");

function tagText(symbol, checker, name) {
  const tag = symbol.getJsDocTags(checker).find((t) => t.name === name);
  return tag ? ts.displayPartsToString(tag.text).trim() : "";
}

/**
 * A prop's type as the reader needs it: the values when it is a set of literals, and otherwise the type as
 * it was written, so `ReactNode` stays `ReactNode`.
 */
function typeText(checker, symbol, type) {
  const bare = checker.getNonNullableType(type);
  const arms = bare.isUnion() ? bare.types : [bare];
  const isLiteral = (t) => t.flags & (ts.TypeFlags.Literal | ts.TypeFlags.BooleanLiteral);
  const declaration = symbol.valueDeclaration ?? symbol.declarations?.[0];
  const written = declaration?.type?.getText();

  if (written === undefined || (arms.every(isLiteral) && !written.startsWith("CSSProperties"))) {
    const names = arms.map((t) =>
      checker.typeToString(t, undefined, ts.TypeFormatFlags.NoTruncation)
    );
    if (type !== bare && /\bnull\b/.test(checker.typeToString(type))) names.push("null");
    return joinTypes(names);
  }
  // `C` is the type parameter of a polymorphic component; what may be passed is any element type.
  return oneLine(written)
    .replace(/ \| undefined\b/g, "")
    .replace(/^\((.*=>.*)\)$/, "$1")
    .replace(/^C$/, "ElementType");
}

function joinTypes(names) {
  const unique = [...new Set(names)].filter((name) => name !== "undefined" && name !== "never");
  const isBoolean = unique.includes("true") && unique.includes("false");
  const list = isBoolean
    ? ["boolean", ...unique.filter((name) => name !== "true" && name !== "false")]
    : unique;
  return (list.length === 1 ? list : list.map((t) => (t.includes("=>") ? `(${t})` : t))).join(
    " | "
  );
}

/** Own members of a type: the union of every arm, so a discriminated union lists each prop. */
function membersOf(checker, type, at) {
  const found = new Map();
  for (const arm of type.isUnion() ? type.types : [type]) {
    for (const prop of checker.getPropertiesOfType(arm)) {
      if (!isOurs(prop)) continue;
      const entry = found.get(prop.name) ?? {
        name: prop.name,
        types: new Set(),
        required: true,
        descriptions: new Set(),
        fullDescription: "",
        defaultValue: "",
        symbols: [],
      };
      const propType = checker.getTypeOfSymbolAtLocation(prop, at);
      const text = typeText(checker, prop, propType);
      // `readOnly?: undefined` is how a prop is ruled out, so it is not one to offer.
      if (text !== "") entry.types.add(text);
      if (prop.flags & ts.SymbolFlags.Optional) entry.required = false;
      const doc = ts.displayPartsToString(prop.getDocumentationComment(checker));
      entry.fullDescription ||= doc;
      if (doc !== "") entry.descriptions.add(summaryOf(doc));
      entry.defaultValue ||= oneLine(tagText(prop, checker, "default"));
      entry.symbols.push(propType);
      found.set(prop.name, entry);
    }
  }
  return [...found.values()]
    .filter((entry) => entry.types.size > 0)
    .map((entry) => ({
      ...entry,
      type: joinTypes([...entry.types]),
      // The arms of a discriminated union may each say something different about the same prop.
      description: [...entry.descriptions].join(" / "),
    }));
}

/** Item shapes the props refer to, such as `AccordionItem`: data the caller has to write. */
function itemTypes(checker, members, at) {
  const found = new Map();
  const visit = (type, depth) => {
    if (depth > 4) return;
    if (type.isUnionOrIntersection()) return type.types.forEach((t) => visit(t, depth));
    const element = checker.getIndexTypeOfType(type, ts.IndexKind.Number);
    if (element && !(type.flags & ts.TypeFlags.StringLike)) return visit(element, depth + 1);
    const symbol = type.getSymbol();
    const isInterface = symbol && symbol.flags & ts.SymbolFlags.Interface && isOurs(symbol);
    if (!isInterface || found.has(symbol.name)) return;
    const inner = membersOf(checker, type, at);
    found.set(symbol.name, inner);
    inner.forEach((m) => m.symbols.forEach((t) => visit(t, depth + 1)));
  };
  members.filter((m) => !SHARED.has(m.name)).forEach((m) => m.symbols.forEach((t) => visit(t, 0)));
  return [...found].map(([name, inner]) => ({ name, members: inner }));
}

/**
 * Every public component, with what its comments say.
 *
 * Exported for `tests/agent-docs.test.ts`, which holds the comments to the same shape.
 */
export function readComponents({ program, checker, files, names } = openPackage()) {
  return names.flatMap((folder, index) => {
    const source = program.getSourceFile(files[index]);
    return checker.getExportsOfModule(checker.getSymbolAtLocation(source)).flatMap((entry) => {
      const symbol = entry.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(entry) : entry;
      // A component starts with a capital and has a small letter, so `QRCode` counts and `MAX_ROWS` does not.
      if (!(symbol.flags & ts.SymbolFlags.Value) || !/^[A-Z].*[a-z]/.test(entry.name)) return [];
      const signature = checker.getTypeOfSymbolAtLocation(symbol, source).getCallSignatures()[0];
      if (!signature) return [];

      const parameter = signature.getParameters()[0];
      const props = parameter
        ? membersOf(checker, checker.getTypeOfSymbolAtLocation(parameter, source), source)
        : [];
      const description = ts.displayPartsToString(symbol.getDocumentationComment(checker));
      const parts = props.find((p) => p.name === "classNames");
      return [
        {
          folder,
          name: entry.name,
          description,
          summary: summaryOf(description),
          useWhen: oneLine(/\*\*Use when\*\*([\s\S]*?)(?:\n\s*\n|$)/.exec(description)?.[1] ?? ""),
          example: tagText(symbol, checker, "example"),
          props,
          parts: parts
            ? [
                ...new Set(
                  parts.symbols.flatMap((t) =>
                    checker.getPropertiesOfType(checker.getNonNullableType(t)).map((p) => p.name)
                  )
                ),
              ].sort((a, b) => Number(b === "root") - Number(a === "root") || a.localeCompare(b))
            : [],
          items: itemTypes(checker, props, source),
        },
      ];
    });
  });
}

/* ----------------------------------------------------------------- writing --- */

const cell = (text) => text.replace(/\|/g, "\\|");

function table(members) {
  const rows = [...members]
    .filter((m) => !SHARED.has(m.name))
    .sort((a, b) => Number(b.required) - Number(a.required))
    .map(
      (m) =>
        `| \`${m.name}\`${m.required ? " (required)" : ""} | \`${cell(m.type)}\` | ${
          m.defaultValue ? cell(m.defaultValue) : ""
        } | ${cell(m.description)} |`
    );
  return rows.length === 0
    ? ""
    : ["| Prop | Type | Default | What it does |", "| --- | --- | --- | --- |", ...rows].join("\n");
}

/** The custom properties a component's stylesheet reads, which is what a consumer can set. */
function cssVariables(folder) {
  const path = join(ROOT, "src", "components", folder, `${folder}.css`);
  if (!existsSync(path)) return [];
  const names = readFileSync(path, "utf8").match(new RegExp(`--uir-${folder}-[\\w-]+`, "g")) ?? [];
  return [...new Set(names)].sort();
}

function componentPage(folder, components) {
  const items = new Map(components.flatMap((c) => c.items.map((i) => [i.name, i])));
  const variables = cssVariables(folder);
  const sections = components.map((component) =>
    [
      `# ${component.name}`,
      component.description.trim(),
      component.example,
      table(component.props) && `## ${component.name} props\n\n${table(component.props)}`,
      component.parts.length > 0 &&
        `Parts for \`classNames\`: ${component.parts.map((p) => `\`${p}\``).join(", ")}.`,
    ]
      .filter(Boolean)
      .join("\n\n")
  );
  for (const item of items.values()) {
    sections.push(
      `## Type \`${item.name}\`\n\n${table(item.members).replace("| Prop |", "| Key |")}`
    );
  }
  if (variables.length > 0) {
    sections.push(`## CSS variables\n\n${variables.map((v) => `- \`${v}\``).join("\n")}`);
  }
  return `${sections.join("\n\n")}\n`;
}

function iconPage(names) {
  const pairs = new Map();
  for (const name of names) {
    const [, base, style] = /^(.*?)(Filled|Outlined)?$/.exec(name);
    pairs.set(base, [...(pairs.get(base) ?? []), style ?? ""]);
  }
  const both = [];
  const single = [];
  for (const [base, styles] of pairs) {
    if (styles.length === 2 && !styles.includes("")) both.push(base);
    else single.push(...styles.map((style) => base + style));
  }
  return `# Icons

Import one icon per line, from its own file:

\`\`\`tsx
import HomeOutlined from "uireload/icons/HomeOutlined";

<HomeOutlined size="lg" />;
\`\`\`

An icon is hidden from screen readers unless it has a \`title\`. Its size follows the text beside it
unless you set \`size\`.

## In two styles

Add \`Filled\` or \`Outlined\` to the name, such as \`${both[0]}Outlined\`.

${both.join(", ")}

## In one style

Use the name as it is.

${single.join(", ")}
`;
}

/** A guide from `docs/`, with links to files that are not published pointed at the repository. */
function guidePage(name) {
  return readFileSync(join(ROOT, "docs", `${name}.md`), "utf8").replace(
    /\]\((\.\.?\/[^)#]+)/g,
    (link, target) => {
      if (GUIDES.some((guide) => target === `./${guide}.md`)) return link;
      const path = join("docs", target).replace(/\\/g, "/");
      return `](${REPOSITORY}/${path}`;
    }
  );
}

export function build() {
  const components = readComponents();
  const folders = new Map();
  for (const c of components) folders.set(c.folder, [...(folders.get(c.folder) ?? []), c]);

  rmSync(OUT, { recursive: true, force: true });
  mkdirSync(join(OUT, "components"), { recursive: true });
  mkdirSync(join(OUT, "guides"), { recursive: true });

  for (const [folder, list] of folders) {
    // The component the folder is named after comes first; its parts follow in source order.
    const main = folder.replace(/-/g, "");
    list.sort(
      (a, b) => Number(b.name.toLowerCase() === main) - Number(a.name.toLowerCase() === main)
    );
    writeFileSync(join(OUT, "components", `${folder}.md`), componentPage(folder, list));
  }

  const lines = components.map(
    (c) =>
      `- [${c.name}](components/${c.folder}.md): ${c.summary}${c.useWhen ? ` Use when ${c.useWhen}` : ""}`
  );
  const { version } = JSON.parse(readFileSync(join(ROOT, "package.json"), "utf8"));
  const intro = readFileSync(join(ROOT, "scripts", "agent-docs-intro.md"), "utf8");
  writeFileSync(
    join(OUT, "llms.txt"),
    intro.replace("{{version}}", version).replace("{{components}}", lines.join("\n"))
  );

  writeFileSync(join(OUT, "icons.md"), iconPage(iconNames()));
  for (const guide of GUIDES) {
    writeFileSync(join(OUT, "guides", `${guide}.md`), guidePage(guide));
  }
  return { components: components.length, pages: readdirSync(join(OUT, "components")).length };
}

if (process.argv[1]?.replace(/\\/g, "/").endsWith("scripts/build-agent-docs.mjs")) {
  const { components, pages } = build();
  process.stdout.write(`Agent docs: ${components} components on ${pages} pages, in dist/docs.\n`);
}
