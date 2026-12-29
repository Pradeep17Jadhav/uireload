import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { v1 } from "../bin/v1.mjs";

const run = (jsx: string): string => {
  const imports = `import * as UI from "uireload";\nimport { Accordion, Alert, Button, Chip, Drawer, Icon, MultiCombobox, NumberField, Select, Snackbar, Spinner, Stepper, TabBar, Textbox, Tooltip, UIReloadConfigProvider } from "uireload";\n`;
  return v1(imports + jsx).code.slice(imports.length);
};

describe("the v1 codemod", () => {
  it.each([
    [`<Chip variant="outlined" />`, `<Chip variant="outline" />`],
    [
      `<UI.Alert variant='outlined' titleLevel="h2" />`,
      `<UI.Alert variant='outline' titleAs="h2" />`,
    ],
    [
      `<Textbox variant={on ? "filled" : "outlined"} />`,
      `<Textbox variant={on ? "filled" : "outline"} />`,
    ],
    [`<Drawer open onDismiss={close} />`, `<Drawer open onClose={close} />`],
    [`<Snackbar onDismiss={(why) => log(why)} />`, `<Snackbar onClose={(why) => log(why)} />`],
    [`<TabBar activation="automatic-activation" />`, `<TabBar activation="automatic" />`],
    [`<MultiCombobox onInputValueChange={load} />`, `<MultiCombobox onInputChange={load} />`],
    [`<Tooltip placement="inline-end" />`, `<Tooltip placement="end" />`],
    [`<Stepper navigation="non-linear" />`, `<Stepper navigation="free" />`],
    [`<Spinner size="md" thickness="md" />`, `<Spinner size="md" thickness="regular" />`],
    [
      `<Button startIcon={<Plus />} classNames={{ startIcon: "a", 'endIcon': b }} />`,
      `<Button startIcon={<Plus />} classNames={{ "start-icon": "a", "end-icon": b }} />`,
    ],
    [
      `<NumberField slotProps={{ endAdornment: { title: "kg" } }} />`,
      `<NumberField slotProps={{ "end-adornment": { title: "kg" } }} />`,
    ],
    [`<Select onChange={set} />`, `<Select onValueChange={set} />`],
  ])("changes %s", (before, after) => {
    expect(run(before)).toBe(after);
    expect(run(after)).toBe(after);
  });

  it("leaves the same words elsewhere alone", () => {
    for (const source of [
      `<Icon variant="outlined" />`,
      `<Drawer placement="inline-end" />`,
      `<Alert dismissible onDismiss={close} />`,
      `<Spinner thickness={size === "md" ? "thin" : 3} />`,
      `<Chip title="outlined">{"outlined"}</Chip>`,
    ]) {
      expect(run(source)).toBe(source);
    }
    const other = `import { Chip } from "elsewhere";\n<Chip variant="outlined" />;`;
    expect(v1(other)).toEqual({ code: other, count: 0, notes: [] });
  });

  it("says what has to be done by hand", () => {
    const { count, notes } = v1(`import { Drawer, TabBar, UIReloadConfigProvider } from "uireload";
<Drawer onClose={close} onDismiss={log} />;
<TabBar activation="automatic" />;
<UIReloadConfigProvider defaults={{ Textbox: { variant: "outlined" } }} />;
<UIReloadConfigProvider defaults={{ Button: { size: "sm" } }} />;`);
    expect(count).toBe(0);
    expect(notes.map((note) => note.line)).toEqual([2, 3, 4]);
    expect(notes[0]?.text).toContain("Move what it does into `onClose`");
  });

  it("works on the command line", () => {
    const folder = mkdtempSync(join(tmpdir(), "uireload-"));
    try {
      const file = join(folder, "page.tsx");
      writeFileSync(
        file,
        `import { Chip, TabBar } from "uireload";\n<Chip variant="outlined" />;\n<TabBar activation="automatic" />;\n`
      );
      const said = execFileSync(process.execPath, ["bin/uireload.mjs", "codemod", "v1", folder], {
        encoding: "utf8",
      });
      expect(said).toContain("Renamed 1 name in 1 file.");
      expect(said).toContain("page.tsx:3: ");
      expect(readFileSync(file, "utf8")).toContain(`<Chip variant="outline" />`);
    } finally {
      rmSync(folder, { recursive: true });
    }
  });
});
