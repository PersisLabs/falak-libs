/** README.md root harus sama dengan output terbaru examples/NN-*.ts. */
import {expect, test} from "bun:test";
import {join} from "node:path";

test("README root sinkron dengan examples/", () => {
  const p = Bun.spawnSync(["bun", join(import.meta.dir, "../scripts/readme-examples.ts"), "--check"]);
  expect(p.stderr.toString()).toBe("");
  expect(p.exitCode).toBe(0);
}, 60_000);
