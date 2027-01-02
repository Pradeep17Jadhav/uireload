/** `npx uireload init`. */

import { execFileSync, spawnSync } from "node:child_process";
import {
  chmodSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { END, START, textFor, withText } from "../bin/init.mjs";

const DOCS = "node_modules/uireload/dist/docs/llms.txt";
const BIN = join(process.cwd(), "bin/uireload.mjs");

describe("withText", () => {
  it("fills an empty file", () => {
    expect(withText("", DOCS)).toBe(`${textFor(DOCS)}\n`);
  });

  it("goes after what is there, and changes nothing the second time", () => {
    const once = withText("# Rules\n\nUse tabs.", DOCS);

    expect(once).toBe(`# Rules\n\nUse tabs.\n\n${textFor(DOCS)}\n`);
    expect(withText(once, DOCS)).toBe(once);
  });

  it("replaces its own text and nothing around it", () => {
    const old = `# Rules\n\n${START}\nold\n${END}\n\n## More\n`;

    expect(withText(old, DOCS)).toBe(`# Rules\n\n${textFor(DOCS)}\n\n## More\n`);
  });

  it("keeps Windows line endings", () => {
    const once = withText("# Rules\r\n", DOCS);

    expect(once.split("\r\n").join("")).not.toContain("\n");
    expect(withText(once, DOCS)).toBe(once);
  });

  it("leaves a file alone that someone wrote it into by hand", () => {
    const own = `For UI, read ${DOCS} first.\n`;

    expect(withText(own, DOCS)).toBe(own);
  });

  it("does not guess where its text ends", () => {
    expect(() => withText(`${START}\nold\n## More`, DOCS)).toThrow();
  });
});

describe("uireload init", () => {
  let folder = "";
  beforeEach(() => void (folder = mkdtempSync(join(tmpdir(), "uireload-init-"))));
  afterEach(() => rmSync(folder, { recursive: true, force: true }));

  const run = (...args: string[]) =>
    spawnSync(process.execPath, [BIN, "init", ...args], { cwd: folder, encoding: "utf8" });
  const read = (file: string) => readFileSync(join(folder, file), "utf8");

  it("makes AGENTS.md in a project without one, and says what imports the styles", () => {
    const { status, stdout } = run();

    expect(status).toBe(0);
    expect(read("AGENTS.md")).toContain(DOCS);
    expect(stdout).toContain("AGENTS.md: added");
    expect(stdout).toContain('import "uireload/styles.css";');
    expect(existsSync(join(folder, "CLAUDE.md"))).toBe(false);
  });

  it("says so when the documentation is not there, because the package is not installed", () => {
    expect(run().stderr).toContain("npm install uireload");

    mkdirSync(join(folder, "node_modules/uireload/dist/docs"), { recursive: true });
    writeFileSync(join(folder, DOCS), "");
    expect(run().stderr).toBe("");
  });

  /* Root can read everything, and Windows has no such modes. */
  it.skipIf(process.platform === "win32")("goes past what it cannot read", () => {
    mkdirSync(join(folder, "data"));
    chmodSync(join(folder, "data"), 0o000);
    symlinkSync("nowhere.ts", join(folder, "gone.ts"));
    const { status, stdout } = run();
    chmodSync(join(folder, "data"), 0o755);

    expect(status).toBe(0);
    expect(stdout).toContain("AGENTS.md: added");
    expect(stdout).toContain("stylesheet");
  });

  it("says nothing about styles that are imported", () => {
    mkdirSync(join(folder, "src"));
    writeFileSync(join(folder, "src/main.tsx"), 'import "uireload/core.css";\n');

    expect(run().stdout).not.toContain("stylesheet");
  });

  it("adds it to a CLAUDE.md that does not mention AGENTS.md", () => {
    writeFileSync(join(folder, "CLAUDE.md"), "# Claude\n");
    run();
    expect(read("CLAUDE.md")).toContain(DOCS);
  });

  it("leaves a CLAUDE.md alone that sends its reader to AGENTS.md", () => {
    writeFileSync(join(folder, "CLAUDE.md"), "@AGENTS.md\n");
    run();
    expect(read("CLAUDE.md")).toBe("@AGENTS.md\n");
  });

  it.skipIf(process.platform === "win32")("writes once when both are one file", () => {
    writeFileSync(join(folder, "AGENTS.md"), "# Rules\n");
    symlinkSync("AGENTS.md", join(folder, "CLAUDE.md"));
    run();
    expect(read("AGENTS.md").split(START)).toHaveLength(2);
  });

  it("finds the package further up, as in a workspace", () => {
    mkdirSync(join(folder, "node_modules/uireload"), { recursive: true });
    mkdirSync(join(folder, "apps/shop"), { recursive: true });
    execFileSync(process.execPath, [BIN, "init"], { cwd: join(folder, "apps/shop") });

    expect(read("apps/shop/AGENTS.md")).toContain(`\`../../${DOCS}\``);
  });

  it("changes nothing with --dry", () => {
    expect(run("--dry").stdout).toContain("would be added");
    expect(existsSync(join(folder, "AGENTS.md"))).toBe(false);
  });

  it("fails with --check until the text is there", () => {
    expect(run("--check").status).toBe(1);
    expect(existsSync(join(folder, "AGENTS.md"))).toBe(false);
    run();
    expect(run("--check").status).toBe(0);
    writeFileSync(join(folder, "AGENTS.md"), read("AGENTS.md").replace("Prefer it", "Use it"));
    expect(run("--check").stderr).toContain("old text");
  });

  it("explains itself when asked for something it does not know", () => {
    const { status, stderr } = run("--force");

    expect(status).toBe(1);
    expect(stderr).toContain("uireload init");
    expect(stderr).toContain("uireload codemod");
  });
});
