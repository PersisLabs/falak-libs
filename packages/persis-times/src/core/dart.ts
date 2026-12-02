/**
 * Helper semantik Dart agar hasil port identik dengan package Dart `persis_times`.
 *
 * Perbedaan Dart vs JavaScript yang ditangani:
 * - `a % b` di Dart untuk bilangan = modulo Euclidean (hasil selalu >= 0). Di JS `%` = remainder.
 * - `x.round()` di Dart membulatkan .5 MENJAUHI nol; `Math.round` JS membulatkan .5 ke +∞.
 * - `double.toString()` / interpolasi `"$x"` di Dart mencetak `2.0`, bukan `2`.
 * - `a ~/ b` (pembagian integer) memotong ke arah nol.
 */

/** Dart `a % b` (Euclidean modulo, hasil selalu >= 0). */
export function dmod(a: number, b: number): number {
  const r = a % b;
  return r < 0 ? r + Math.abs(b) : r;
}

/** Dart `x.round()` — .5 dibulatkan menjauhi nol. */
export function dround(x: number): number {
  return x < 0 ? -Math.round(-x) : Math.round(x);
}

/** Dart `a ~/ b`. */
export function idiv(a: number, b: number): number {
  return Math.trunc(a / b);
}

/** Dart `double.toString()` (juga dipakai interpolasi string `"$x"` untuk double). */
export function dstr(x: number): string {
  if (Number.isNaN(x)) return "NaN";
  if (x === Infinity) return "Infinity";
  if (x === -Infinity) return "-Infinity";
  if (Object.is(x, -0)) return "-0.0";
  if (Number.isInteger(x) && Math.abs(x) < 1e21) return `${x}.0`;
  const s = String(x);
  // Dart: 1e-7 -> "1e-7", 1.5e+21 -> "1.5e+21" (sama dengan JS).
  return s;
}

/** Dart `double.isFinite`-style validasi: bukan NaN dan bukan ±∞. */
export function isFiniteNum(x: number | null | undefined): x is number {
  return x !== null && x !== undefined && Number.isFinite(x);
}
