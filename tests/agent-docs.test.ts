/**
 * The comments an agent, or an editor's hover text, relies on.
 *
 * Read from the built declarations rather than the source, because what matters is what a consumer
 * receives: a comment above the wrong statement looks fine in the source and is missing from the package.
 */

import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import ts from "typescript";
import { describe, expect, it } from "vitest";

import { readComponents } from "../scripts/build-agent-docs.mjs";

const ROOT = process.cwd();
const HAS_BUILD = existsSync(join(ROOT, "dist", "components", "button", "index.d.ts"));

interface Member {
  name: string;
  fullDescription: string;
}
interface Component {
  folder: string;
  name: string;
  summary: string;
  useWhen: string;
  example: string;
  props: Member[];
  items: { name: string; members: Member[] }[];
}

const components: Component[] = HAS_BUILD ? readComponents() : [];

/** The code of an `@example`, without its fence. */
const codeOf = (example: string): string =>
  /^```tsx\n([\s\S]*?)\n```$/.exec(example.trim())?.[1] ?? "";

describe.skipIf(!HAS_BUILD)("agent docs", () => {
  it.each(components.map((c) => [c.name, c] as const))(
    "%s says what it is, when to use it, and shows an example",
    (name, component) => {
      expect(component.summary).not.toBe("");
      expect(component.useWhen).not.toBe("");

      const code = codeOf(component.example);
      expect(code).toContain(`"uireload/components/${component.folder}"`);
      expect(code).toMatch(new RegExp(`<${name}\\b`));
    }
  );

  it("describes every prop and every key of an item", () => {
    const missing = components.flatMap((c) => [
      ...c.props.filter((p) => p.fullDescription === "").map((p) => `${c.name}.${p.name}`),
      ...c.items.flatMap((item) =>
        item.members
          .filter((member) => member.fullDescription === "")
          .map((member) => `${item.name}.${member.name}`)
      ),
    ]);
    expect([...new Set(missing)]).toEqual([]);
  });

  it("sends nobody to a file that is not in the package", () => {
    const dead = components.flatMap((c) =>
      [c.summary, ...c.props.map((p) => p.fullDescription)]
        .filter((text) => /README|docs\/|AGENTS\.md/.test(text))
        .map((text) => `${c.name}: ${text.slice(0, 80)}`)
    );
    expect(dead).toEqual([]);
  });

  it("has examples that compile against the published types", () => {
    const files = new Map(
      components.map((c) => [
        join(ROOT, "tests", `__example-${c.name}.tsx`).replace(/\\/g, "/"),
        codeOf(c.example),
      ])
    );
    const options: ts.CompilerOptions = {
      strict: true,
      noEmit: true,
      skipLibCheck: true,
      jsx: ts.JsxEmit.ReactJSX,
      module: ts.ModuleKind.ESNext,
      moduleResolution: ts.ModuleResolutionKind.Bundler,
      target: ts.ScriptTarget.ES2022,
      lib: ["lib.es2022.d.ts", "lib.dom.d.ts", "lib.dom.iterable.d.ts"],
      types: [],
    };
    // The files exist only in memory. `uireload` resolves to this package's own `exports`.
    const host = ts.createCompilerHost(options);
    const { fileExists, readFile, getSourceFile } = host;
    host.fileExists = (path) => files.has(path) || fileExists.call(host, path);
    host.readFile = (path) => files.get(path) ?? readFile.call(host, path);
    host.getSourceFile = (path, languageVersion, ...rest) => {
      const code = files.get(path);
      return code === undefined
        ? getSourceFile.call(host, path, languageVersion, ...rest)
        : ts.createSourceFile(path, code, languageVersion, true);
    };

    const program = ts.createProgram([...files.keys()], options, host);
    const errors = ts.getPreEmitDiagnostics(program).map((d) => {
      const file = d.file?.fileName.split("/").pop() ?? "";
      return `${file}: ${ts.flattenDiagnosticMessageText(d.messageText, " ")}`;
    });
    expect(errors).toEqual([]);
  }, 60_000);

  // Read from the folders and not from `components`, which would miss the same one as the pages do.
  it("leaves no component folder out", () => {
    const folders = readdirSync(join(ROOT, "src", "components"), { withFileTypes: true })
      .filter((entry) => entry.isDirectory() && !entry.name.startsWith("_"))
      .map((entry) => entry.name);
    const documented = new Set(components.map((c) => c.folder));
    expect(folders.filter((folder) => !documented.has(folder))).toEqual([]);
  });

  it("lists every component in the index, and writes a page for each", () => {
    const docs = join(ROOT, "dist", "docs");
    const index = readFileSync(join(docs, "llms.txt"), "utf8");
    for (const { name, folder } of components) {
      expect(index).toContain(`[${name}](components/${folder}.md)`);
      expect(readFileSync(join(docs, "components", `${folder}.md`), "utf8")).toContain(
        `# ${name}\n`
      );
    }
  });

  it("links only to files that exist", () => {
    const docs = join(ROOT, "dist", "docs");
    const index = readFileSync(join(docs, "llms.txt"), "utf8");
    const links = [...index.matchAll(/\]\(([^)#:]+)\)/g)].map((match) => match[1] as string);
    expect(links.length).toBeGreaterThan(components.length);
    expect(links.filter((link) => !existsSync(join(docs, link)))).toEqual([]);
  });
});
