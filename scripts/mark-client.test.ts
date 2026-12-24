import { describe, expect, it } from "vitest";
import { markClient } from "./mark-client.mjs";

describe("markClient", () => {
  it("marks an entry that has only components", () => {
    const code = "export { Button } from '../../chunk-A.js';\n";
    expect(markClient(code)).toEqual({ index: `"use client";\n${code}` });
  });

  it("keeps the plain functions of an entry callable on a server", () => {
    const code =
      "export { DataTable, downloadCsv, toCsv } from '../../chunk-A.js';\nimport '../../chunk-B.js';\n";
    const { index, client } = markClient(code);
    expect(client).toBe(`"use client";\n${code}`);
    expect(index).not.toContain("use client");
    expect(index).toContain("export { DataTable } from './client.js';");
    expect(index).toContain("export { toCsv } from '../../chunk-A.js';");
  });

  it("does nothing the second time", () => {
    const once = markClient("export { Button } from '../../chunk-A.js';\n").index;
    expect(markClient(once)).toEqual({ index: once });
  });

  it("stops when the build writes something else", () => {
    expect(() => markClient("export default 1;")).toThrow();
  });
});
