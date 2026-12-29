import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { valueCallbacks } from "../bin/value-callbacks.mjs";

const run = (source: string): string => valueCallbacks(source).code;

describe("the value-callbacks codemod", () => {
  it("renames the prop on each component, from each import path", () => {
    expect(
      run(`import { Select, Textbox } from "uireload";
import { DateField } from "uireload/components/date-field";
<Select options={o} onChange={setA} />;
<DateField
  // onChange
  label="onChange"
  onChange={(date) => setB(date)}
/>;
<Textbox onChange={native} />;`)
    ).toBe(`import { Select, Textbox } from "uireload";
import { DateField } from "uireload/components/date-field";
<Select options={o} onValueChange={setA} />;
<DateField
  // onChange
  label="onChange"
  onValueChange={(date) => setB(date)}
/>;
<Textbox onChange={native} />;`);
  });

  it("follows aliases, namespaces and type arguments", () => {
    expect(
      run(`import { Combobox as Picker } from "uireload";
import * as UI from "uireload";
<Picker<Country> onChange={a} />;
<UI.Select onChange={b} />;`)
    ).toContain(`<Picker<Country> onValueChange={a} />;
<UI.Select onValueChange={b} />;`);
  });

  it("leaves what is inside a prop alone", () => {
    const source = `import { Select } from "uireload";
<Select
  startAdornment={<input title="a > b" onChange={(event) => log(\`\${event} }\`)} />}
  helperText={<p>It's {"}"}</p>}
  onChange={set}
/>;`;
    expect(run(source)).toBe(source.replace("onChange={set}", "onValueChange={set}"));
  });

  it("leaves other libraries, and a tag that has both, alone", () => {
    const other = `import { Select } from "elsewhere";\n<Select onChange={a} />;`;
    expect(valueCallbacks(other)).toEqual({ code: other, count: 0, notes: [] });
    const both = `import { Select } from "uireload";\n<Select onChange={a} onValueChange={b} />;`;
    expect(valueCallbacks(both).count).toBe(0);
  });

  describe("on the command line", () => {
    let folder = "";
    const source = `import { Select } from "uireload";\n<Select onChange={a} />;\n`;
    beforeEach(() => {
      folder = mkdtempSync(join(tmpdir(), "uireload-"));
      writeFileSync(join(folder, "page.tsx"), source);
    });
    afterEach(() => rmSync(folder, { recursive: true }));
    const cli = (...args: string[]): string =>
      execFileSync(process.execPath, ["bin/uireload.mjs", ...args], {
        encoding: "utf8",
        stdio: "pipe",
      });

    it("changes the files, unless it is a dry run", () => {
      expect(cli("codemod", "value-callbacks", folder, "--dry")).toContain("Would rename 1 name");
      expect(readFileSync(join(folder, "page.tsx"), "utf8")).toBe(source);
      expect(cli("codemod", "value-callbacks", folder)).toContain("Renamed 1 name in 1 file");
      expect(readFileSync(join(folder, "page.tsx"), "utf8")).toContain("onValueChange={a}");
    });

    it("explains itself when it is called wrong", () => {
      expect(() => cli("codemod", "nothing", folder)).toThrow(/Usage/);
      expect(() => cli("codemod", "value-callbacks", folder, "--dri")).toThrow(/Usage/);
    });
  });
});
