import {expect, test} from "bun:test";
import {join} from "node:path";

/** Blok "Hasil" di README harus sama persis dengan output examples/*.ts saat ini. */
test("README sinkron dengan output examples/", () => {
  const p = Bun.spawnSync(["bun", join(import.meta.dir, "../scripts/examples.ts"), "--check"]);
  expect(p.stderr.toString()).toBe("");
  expect(p.exitCode).toBe(0);
}, 120_000);
