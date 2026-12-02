/**
 * Helper uji paritas: membandingkan hasil port TS dengan fixture JSON yang
 * dihasilkan package Dart `persis_times` asli. Fixture & generatornya ada di repo
 * https://github.com/PersisLabs/persis-times-fixtures (versi dipin di test/fixtures.lock.json).
 */
import {expect} from "bun:test";
import {existsSync, readFileSync} from "node:fs";
import {join} from "node:path";

export type Case = {fn: string; args: unknown[]; result: unknown};

/** Folder fixture: $PERSIS_TIMES_FIXTURES bila diset, selain itu test/fixtures (diisi `bun run fixtures:fetch`). */
const FIXTURE_DIR = process.env.PERSIS_TIMES_FIXTURES ?? join(import.meta.dir, "fixtures");

/** Muat `<area>.json` dari folder fixture. */
export function loadFixture(area: string): Case[] {
  const file = join(FIXTURE_DIR, `${area}.json`);
  if (!existsSync(file)) {
    throw new Error(`Fixture ${file} tidak ada. Jalankan: bun run --cwd packages/persis-times fixtures:fetch`);
  }
  return JSON.parse(readFileSync(file, "utf8"));
}

/**
 * Toleransi relatif default untuk angka. Dart (libm C) dan V8 bisa berbeda 1 ULP
 * pada sin/cos/atan2; setelah dijumlahkan ribuan suku VSOP/ELP selisihnya tetap ~1e-12.
 */
export const REL_TOL = 1e-9;

/** Ubah nilai TS ke bentuk yang sama dengan normalisasi fixture Dart. */
export function norm(v: unknown): unknown {
  if (typeof v === "number") {
    if (Number.isNaN(v)) return "NaN";
    if (v === Infinity) return "Infinity";
    if (v === -Infinity) return "-Infinity";
    return v;
  }
  if (Array.isArray(v)) return v.map(norm);
  if (v && typeof v === "object") {
    const o = v as Record<string, unknown> & {toJson?: () => unknown; toMap?: () => unknown};
    if (typeof o.toJson === "function") return norm(o.toJson());
    if (typeof o.toMap === "function") return norm(o.toMap());
    return Object.fromEntries(Object.entries(o).map(([k, val]) => [k, norm(val)]));
  }
  return v;
}

/** Bandingkan secara mendalam; angka memakai toleransi relatif `tol`. Melempar dengan path bila beda. */
export function assertClose(actual: unknown, expected: unknown, path = "$", tol = REL_TOL): void {
  const a = norm(actual);
  if (typeof expected === "number" && typeof a === "number") {
    const scale = Math.max(1, Math.abs(expected));
    if (Math.abs(a - expected) > tol * scale) {
      throw new Error(`${path}: ${a} ≠ ${expected} (selisih ${Math.abs(a - expected)})`);
    }
    return;
  }
  if (Array.isArray(expected)) {
    if (!Array.isArray(a) || a.length !== expected.length) {
      throw new Error(`${path}: panjang array beda (${Array.isArray(a) ? a.length : typeof a} vs ${expected.length})`);
    }
    expected.forEach((e, i) => assertClose(a[i], e, `${path}[${i}]`, tol));
    return;
  }
  if (expected && typeof expected === "object") {
    if (!a || typeof a !== "object") throw new Error(`${path}: ${JSON.stringify(a)} bukan objek`);
    for (const [k, e] of Object.entries(expected)) {
      assertClose((a as Record<string, unknown>)[k], e, `${path}.${k}`, tol);
    }
    return;
  }
  if (a !== expected) throw new Error(`${path}: ${JSON.stringify(a)} ≠ ${JSON.stringify(expected)}`);
}

/**
 * Ganti nilai di bawah key `key` (rekursif) dengan penanda bila `isDegenerate(nilai)`.
 * Untuk besaran yang tidak terdefinisi secara fisik dan sangat sensitif terhadap selisih 1 ULP `libm`
 * antar sistem operasi (Bun/JavaScriptCore memakai libm sistem, sama seperti Dart).
 */
export function markDegenerate(key: string, isDegenerate: (v: number) => boolean, marker = "TIDAK_TERDEFINISI") {
  const walk = (v: unknown): unknown => {
    if (Array.isArray(v)) return v.map(walk);
    if (v && typeof v === "object") {
      return Object.fromEntries(
        Object.entries(v).map(([k, x]) => [k, k === key && typeof x === "number" && isDegenerate(x) ? marker : walk(x)]),
      );
    }
    return v;
  };
  return walk;
}

/**
 * Jalankan semua kasus fixture `area` lewat `dispatch` (fn + args → hasil TS).
 * Melaporkan semua kegagalan sekaligus.
 */
export function runParity(
  area: string,
  dispatch: (fn: string, args: any[]) => unknown,
  tol = REL_TOL,
  {canonical}: {canonical?: (v: unknown) => unknown} = {},
): void {
  const failures: string[] = [];
  const cases = loadFixture(area);
  for (const c of cases) {
    try {
      let actual: unknown;
      try {
        actual = dispatch(c.fn, c.args as any[]);
      } catch (e) {
        actual = {error: (e as Error).constructor.name};
        if (!(c.result && typeof c.result === "object" && "error" in (c.result as object))) throw e;
      }
      if (canonical) {
        actual = canonical(norm(actual));
        c.result = canonical(c.result);
      }
      assertClose(actual, c.result, `${c.fn}(${JSON.stringify(c.args)})`, tol);
    } catch (e) {
      failures.push((e as Error).message);
    }
  }
  expect(failures.slice(0, 25)).toEqual([]);
  expect(cases.length).toBeGreaterThan(0);
}
