/**
 * Regenerates `src/config.types.ts` (the `defaults` shape of UIReloadConfigProvider) from the
 * component folders. Run after adding a component: `node scripts/gen-config-types.mjs`.
 */
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
const dirs = readdirSync("src/components", { withFileTypes: true })
  .filter((d) => d.isDirectory() && !d.name.startsWith("_"))
  .map((d) => d.name)
  .sort();
const entries = [];
for (const dir of dirs) {
  const idx = readFileSync(`src/components/${dir}/index.ts`, "utf8");
  for (const m of idx.matchAll(/export \{([^}]+)\} from/g)) {
    for (const name of m[1]
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean)) {
      if (/^[A-Z]/.test(name) && idx.includes(`${name}Props`)) entries.push([dir, name]);
    }
  }
}
const imports = entries
  .map(([dir, name]) => `import type { ${name}Props } from "./components/${dir}";`)
  .join("\n");
const fields = entries
  .map(([, name]) => `  ${name}?: Partial<${name}Props> | undefined;`)
  .join("\n");
writeFileSync(
  "src/config.types.ts",
  `/**
 * The shape of \`UIReloadConfigProvider\`'s \`defaults\`: one optional, partial props object per
 * component. Type-only, so it costs nothing at runtime.
 */

${imports}

export interface ComponentDefaults {
${fields}
}
`
);
console.log(entries.length);
