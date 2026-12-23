/**
 * Writes `docs/accessibility-report.md`: what is checked for each component, taken from the tests, the
 * stories and the stylesheets themselves.
 *
 *   npm run a11y:report
 *
 * `tests/accessibility-report.test.ts` fails when the page and the source no longer agree, so a line here is
 * never older than the test behind it.
 */

import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import process from "node:process";
import { fileURLToPath, pathToFileURL } from "node:url";
import prettier from "prettier";
import ts from "typescript";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const COMPONENTS = join(ROOT, "src/components");
export const REPORT = join(ROOT, "docs/accessibility-report.md");

const KEYS = /\b\w*[uU]ser\w*\.(keyboard|tab)\(|\.keyDown\(|\bpress\(|new KeyboardEvent\(/;
const FOCUS = /toHaveFocus\(|document\.activeElement/;
const RTL = /["'`]rtl["'`]/;

const read = (path) => (existsSync(path) ? readFileSync(path, "utf8") : "");

/** The text of a literal, with the holes of a template shown as an ellipsis. */
function literal(node) {
  if (node === undefined) return undefined;
  if (ts.isStringLiteralLike(node)) return node.text;
  if (ts.isTemplateExpression(node)) {
    return node.head.text + node.templateSpans.map((span) => `…${span.literal.text}`).join("");
  }
  return undefined;
}

/**
 * Every test in a file that is run: its title, its code, and the title of the `describe` around it.
 *
 * @returns {{ title: string, code: string, group: string }[]}
 */
export function testsIn(text, name = "a.tsx") {
  const file = ts.createSourceFile(name, text, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const found = [];
  const visit = (node, group) => {
    if (ts.isCallExpression(node)) {
      const callee = node.expression.getText(file);
      const isTest = /^(it|test)(\.each\b|$)/.test(callee) && !/\.(skip|todo)\b/.test(callee);
      const title = isTest ? literal(node.arguments[0]) : undefined;
      if (title !== undefined && node.arguments.length > 1) {
        found.push({ title, code: node.getText(file), group });
        return;
      }
      if (callee === "describe") group = literal(node.arguments[0]) ?? group;
    }
    ts.forEachChild(node, (child) => visit(child, group));
  };
  visit(file, "");
  return found;
}

/** What there is for each component, by the name of its folder. */
export function collect() {
  // Tests of one feature on several components have a `describe` for each: "a List with onReorder".
  const shared = readdirSync(join(ROOT, "tests"))
    .filter((file) => /\.test\.tsx$/.test(file))
    .flatMap((file) => testsIn(read(join(ROOT, "tests", file)), file));
  const known = JSON.parse(read(join(ROOT, "tests/known-violations.json")));
  return readdirSync(COMPONENTS, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && entry.name !== "_template")
    .map(({ name }) => {
      const folder = join(COMPONENTS, name);
      const files = readdirSync(folder);
      const title = /^# (.+)$/m.exec(read(join(folder, "README.md")))?.[1] ?? name;
      const tests = [
        ...files
          .filter((file) => /\.test\.tsx?$/.test(file))
          .flatMap((file) => testsIn(read(join(folder, file)), file)),
        ...shared.filter(({ group }) => new RegExp(`^an? ${title}\\b`).test(group)),
      ];
      const stories = files
        .filter((file) => file.endsWith(".stories.tsx"))
        .flatMap((file) =>
          [...read(join(folder, file)).matchAll(/^export const (\w+)/gm)].map((match) => match[1])
        );
      const css = files
        .filter((file) => file.endsWith(".css"))
        .map((file) => read(join(folder, file)))
        .join("\n");
      return {
        name,
        title,
        examples: stories.length,
        known: Object.entries(known).filter(([story]) => story.split(" ")[0] === name),
        keyboard: tests.filter(({ code }) => KEYS.test(code)).map(({ title }) => title),
        focus: tests.filter(({ code }) => FOCUS.test(code)).length,
        rtl: tests.some(({ code }) => RTL.test(code)),
        forcedColors: css.includes("forced-colors"),
      };
    });
}

const tick = (value) => (value ? "Yes" : "–");
const plain = (title) => title.replace(/[<>|]/g, (sign) => `\\${sign}`);

export async function build() {
  const all = collect();
  const examples = all.reduce((sum, { examples: count }) => sum + count, 0);
  const lines = [
    "<!-- Written by `npm run a11y:report`. Do not edit it by hand. -->",
    "",
    "# Accessibility report",
    "",
    "What the test suite checks for each component. It is read from the tests, the examples and the stylesheets, and",
    "a test fails when it is out of date. It is not a certificate: nobody has audited the library, and no person has",
    "yet gone through it with a screen reader for this report.",
    "",
    "## Checked for every component",
    "",
    `- **Rules:** each of the ${examples} examples is rendered on a server, brought to life in a simulated browser and`,
    "  checked with axe-core (`tests/stories-browser.test.tsx`). That covers names, roles, states and labels. The",
    "  exceptions are listed under their component.",
    "- **Colour contrast:** measured between the tokens that go together, in the light, dark and high-contrast schemes",
    "  (`tests/contrast.test.ts`). A theme of your own needs its own check.",
    "- **Size of targets:** control heights stay at 24 px or more (`tests/target-size.test.ts`).",
    "- **Less motion:** durations come from tokens that go to almost nothing when people ask for less motion.",
    "",
    "## Not checked by a test",
    "",
    "- What NVDA, JAWS, VoiceOver and TalkBack say.",
    "- Zoom, and text spacing that a user sets.",
    "- Whether your own labels and texts make sense.",
    "",
    "## By component",
    "",
    "**Keyboard** and **Focus** count the component's own tests that press keys, and that check where the focus is. A",
    "dash means that there is no test of that kind. A component with nothing to operate needs none. **High contrast** says",
    "whether its stylesheet has rules for forced colours, such as in Windows High Contrast.",
    "",
    "| Component | Examples | Keyboard | Focus | Right-to-left test | High contrast |",
    "| --- | --- | --- | --- | --- | --- |",
    ...all.map(
      (item) =>
        `| [${item.title}](#${item.name}) | ${item.examples} | ${item.keyboard.length || "–"} | ${item.focus || "–"} | ${tick(item.rtl)} | ${tick(item.forcedColors)} |`
    ),
    "",
  ];
  for (const item of all) {
    lines.push(`<a id="${item.name}"></a>`, "", `### ${item.title}`, "");
    lines.push(
      `Roles, keys and known gaps are in its [README](../src/components/${item.name}/README.md).`,
      ""
    );
    if (item.known.length > 0) {
      lines.push("Known problems:", "");
      for (const [story, { rules, why }] of item.known) {
        lines.push(`- \`${rules.join("`, `")}\` in the example \`${story.split(" ")[1]}\`. ${why}`);
      }
      lines.push("");
    }
    if (item.keyboard.length > 0) {
      lines.push("Tested with keys:", "", ...item.keyboard.map((title) => `- ${plain(title)}`), "");
    } else {
      lines.push("No test presses keys.", "");
    }
  }
  const options = (await prettier.resolveConfig(REPORT)) ?? {};
  return prettier.format(lines.join("\n"), { ...options, filepath: REPORT });
}

if (process.argv[1] !== undefined && import.meta.url === pathToFileURL(process.argv[1]).href) {
  writeFileSync(REPORT, await build());
  console.log("Wrote docs/accessibility-report.md");
}
