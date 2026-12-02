/**
 * Jalankan setiap examples/*.ts dan tulis kode + output aslinya ke README.md di antara penanda
 *   <!-- contoh:<nama-file> --> ... <!-- /contoh -->
 *
 * Pemakaian:
 *   bun scripts/examples.ts          # perbarui README
 *   bun scripts/examples.ts --check  # gagal bila README tidak sama dengan output terbaru
 */
import {readdirSync, readFileSync, writeFileSync} from "node:fs";
import {join} from "node:path";

const root = join(import.meta.dir, "..");
const exDir = join(root, "examples");
const readmePath = join(root, "README.md");
const check = process.argv.includes("--check");

const files = readdirSync(exDir).filter((f) => /^\d+-.*\.ts$/.test(f)).sort();

function run(file: string): string {
  const p = Bun.spawnSync(["bun", join(exDir, file)], {cwd: root, env: {...process.env, TZ: "UTC"}});
  if (p.exitCode !== 0) throw new Error(`${file} gagal:\n${p.stderr.toString()}`);
  return p.stdout.toString().trimEnd();
}

function block(file: string): string {
  const code = readFileSync(join(exDir, file), "utf8").trimEnd();
  return [
    `<!-- contoh:${file} -->`,
    "```ts",
    code,
    "```",
    "",
    "Hasil:",
    "",
    "```text",
    run(file),
    "```",
    "<!-- /contoh -->",
  ].join("\n");
}

let readme = readFileSync(readmePath, "utf8");
const original = readme;
for (const file of files) {
  const re = new RegExp(`<!-- contoh:${file.replace(/\./g, "\\.")} -->[\\s\\S]*?<!-- /contoh -->`);
  if (!re.test(readme)) throw new Error(`Penanda <!-- contoh:${file} --> tidak ada di README.md`);
  readme = readme.replace(re, () => block(file));
}

if (check) {
  if (readme !== original) {
    console.error("README.md tidak sinkron dengan examples/. Jalankan: bun run examples");
    process.exit(1);
  }
  console.log(`README.md sinkron (${files.length} contoh).`);
} else {
  writeFileSync(readmePath, readme);
  console.log(`README.md diperbarui dari ${files.length} contoh.`);
}
