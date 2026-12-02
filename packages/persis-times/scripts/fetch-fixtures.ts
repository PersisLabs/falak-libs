/**
 * Unduh fixture paritas dari rilis PersisLabs/persis-times-fixtures sesuai test/fixtures.lock.json,
 * verifikasi sha256, lalu ekstrak ke test/fixtures/. Dilewati bila versi yang sama sudah terpasang.
 *
 *   bun run fixtures:fetch            # unduh bila belum ada / versi berubah
 *   bun run fixtures:fetch --force    # unduh ulang
 *
 * Untuk memakai fixture lokal (mis. saat mengembangkan generator), set
 * PERSIS_TIMES_FIXTURES=<folder berisi *.json> dan lewati script ini.
 */
import {existsSync, mkdirSync, readFileSync, rmSync, writeFileSync} from "node:fs";
import {join} from "node:path";

const root = join(import.meta.dir, "..");
const lock = JSON.parse(readFileSync(join(root, "test/fixtures.lock.json"), "utf8")) as {
  repo: string;
  version: string;
  asset: string;
  sha256: string;
};
const outDir = join(root, "test/fixtures");
const marker = join(outDir, ".version");
const want = `${lock.version} ${lock.sha256}`;

if (!process.argv.includes("--force") && existsSync(marker) && readFileSync(marker, "utf8").trim() === want) {
  console.log(`Fixture ${lock.version} sudah terpasang di test/fixtures.`);
  process.exit(0);
}

const url = `https://github.com/${lock.repo}/releases/download/${lock.version}/${lock.asset}`;
console.log(`Mengunduh ${url}`);
const res = await fetch(url);
if (!res.ok) throw new Error(`Gagal mengunduh fixture: HTTP ${res.status}`);
const data = new Uint8Array(await res.arrayBuffer());

const sha = new Bun.CryptoHasher("sha256").update(data).digest("hex");
if (sha !== lock.sha256) throw new Error(`sha256 tidak cocok: ${sha} ≠ ${lock.sha256} (test/fixtures.lock.json)`);

rmSync(outDir, {recursive: true, force: true});
mkdirSync(outDir, {recursive: true});
const tmp = join(outDir, lock.asset);
writeFileSync(tmp, data);
const tar = Bun.spawnSync(["tar", "-xzf", tmp, "-C", outDir]);
rmSync(tmp);
if (tar.exitCode !== 0) throw new Error(`Gagal mengekstrak: ${tar.stderr.toString()}`);

const manifest = JSON.parse(readFileSync(join(outDir, "manifest.json"), "utf8"));
writeFileSync(marker, `${want}\n`);
console.log(`Fixture ${lock.version} (persis_times ${manifest.source.version}, ${manifest.totalCases} kasus) → test/fixtures/`);
