#!/usr/bin/env node
/**
 * Take out of `dist` what only this repository needs.
 *
 * - **JavaScript:** every comment goes, except the `@__PURE__` marks that bundlers read to drop unused code.
 *   The code itself stays formatted and keeps its names, so a stack trace in a consumer's app can be read
 *   without a source map. Their bundler minifies it.
 * - **Declarations:** the comments an editor shows stay. A file header above another comment is shown by
 *   nothing, so it goes.
 *
 * Runs before `build-agent-docs.mjs`, which reads the declarations.
 */

import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import process from "node:process";
import { pathToFileURL } from "node:url";
import ts from "typescript";

/** What a bundler reads: without it, an unused component stays in a consumer's bundle. */
const BUNDLER_MARK = /^\/\*\s*[@#]__/;

/**
 * The comments are found by TypeScript rather than by a pattern, so `//` inside a string, a template or a
 * regular expression is left alone. esbuild cannot do this: it drops the `@__PURE__` marks as well.
 *
 * @param {string} code
 * @returns {string}
 */
export function stripJsComments(code) {
  const file = ts.createSourceFile("a.js", code, ts.ScriptTarget.Latest, true, ts.ScriptKind.JS);
  /** @type {Map<number, number>} */
  const comments = new Map();
  /** @param {ts.Node} node */
  const visit = (node) => {
    // `getChildren` also gives the nodes of JSDoc comments, which are comments and not code.
    const children = node.getChildren(file).filter((child) => !ts.isJSDoc(child));
    if (children.length > 0) return children.forEach(visit);
    for (const range of [
      ...(ts.getLeadingCommentRanges(code, node.getFullStart()) ?? []),
      ...(ts.getTrailingCommentRanges(code, node.end) ?? []),
    ]) {
      if (!BUNDLER_MARK.test(code.slice(range.pos, range.end))) comments.set(range.pos, range.end);
    }
  };
  visit(file);

  let out = "";
  let from = 0;
  for (const [start, end] of [...comments].sort((a, b) => a[0] - b[0])) {
    const lineStart = code.lastIndexOf("\n", start - 1) + 1;
    const lineEnd = code.indexOf("\n", end);
    const ownLines =
      code.slice(lineStart, start).trim() === "" &&
      lineEnd !== -1 &&
      code.slice(end, lineEnd).trim() === "";
    out += code.slice(from, ownLines ? Math.max(from, lineStart) : start);
    from = ownLines ? lineEnd + 1 : end;
  }
  return out + code.slice(from);
}

/**
 * Removes a comment that is followed by another comment. TypeScript shows only the one directly above a
 * declaration.
 *
 * @param {string} code
 * @returns {string}
 */
export function stripFileHeaders(code) {
  return code.replace(/^\/\*(?:(?!\*\/)[\s\S])*\*\/\s*\n(?=\/\*\*)/gm, "");
}

/** @returns {Generator<string>} */
function* files(dir) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) yield* files(path);
    else yield path;
  }
}

function main() {
  let before = 0;
  let after = 0;
  for (const path of files(join(process.cwd(), "dist"))) {
    const compact = /\.d\.c?ts$/.test(path)
      ? stripFileHeaders
      : /\.c?js$/.test(path)
        ? stripJsComments
        : undefined;
    if (compact === undefined) continue;
    const code = readFileSync(path, "utf8");
    const next = compact(code);
    before += Buffer.byteLength(code);
    after += Buffer.byteLength(next);
    writeFileSync(path, next, "utf8");
  }
  const kib = (bytes) => (bytes / 1024).toFixed(0);
  console.log(`Compacted dist: ${kib(before)} kB -> ${kib(after)} kB of code and types.`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main();
