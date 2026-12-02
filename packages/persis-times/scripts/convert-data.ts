/**
 * Konversi tabel koefisien VSOP87D & ELPMPP02 dari package Dart `persis_times`
 * (lib/src/data/*.dart) menjadi modul TypeScript di src/data/.
 *
 * Pemakaian:
 *   bun scripts/convert-data.ts [path/ke/persis_times-x.y.z]
 * Default: ~/.pub-cache/hosted/pub.dev/persis_times-1.0.47
 */
import {readdirSync, readFileSync, writeFileSync} from "node:fs";
import {homedir} from "node:os";
import {join} from "node:path";

const pkg = process.argv[2] ?? join(homedir(), ".pub-cache/hosted/pub.dev/persis_times-1.0.47");
const srcDir = join(pkg, "lib/src/data");
const outDir = join(import.meta.dir, "../src/data");

const files = readdirSync(srcDir).filter((f) => f.endsWith(".dart")).sort();
const index: string[] = [];

for (const file of files) {
  const dart = readFileSync(join(srcDir, file), "utf8");
  const cls = /class\s+(\w+)\s*\{/.exec(dart)?.[1];
  const fields = [...dart.matchAll(/static\s+const\s+List<List<double>>\s+(\w+)\s*=\s*(\[[\s\S]*?\]);/g)];
  if (!cls || fields.length === 0) throw new Error(`Format tidak dikenali: ${file}`);

  const body = fields
    .map(([, name, literal]) => {
      // Literal Dart `[[a, b], ...]` (boleh ada trailing comma) -> JSON.
      const rows = JSON.parse(literal.replace(/,(\s*\])/g, "$1")) as number[][];
      const text = rows.map((r) => JSON.stringify(r)).join(",\n    ");
      return `  ${name}: [\n    ${text},\n  ] as ReadonlyArray<ReadonlyArray<number>>,`;
    })
    .join("\n");

  const base = file.replace(/\.dart$/, "").replace(/_/g, "-");
  writeFileSync(
    join(outDir, `${base}.ts`),
    `// AUTO-GENERATED oleh scripts/convert-data.ts dari persis_times/lib/src/data/${file}. Jangan diedit manual.\n` +
      `export const ${cls} = {\n${body}\n} as const;\n`,
  );
  index.push(`export {${cls}} from "./${base}";`);
}

writeFileSync(join(outDir, "index.ts"), `// AUTO-GENERATED oleh scripts/convert-data.ts.\n${index.join("\n")}\n`);
console.log(`${files.length} file data dikonversi ke ${outDir}`);
