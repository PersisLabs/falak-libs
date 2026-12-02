/**
 * Helper internal modul `extras`: semantik Dart tambahan yang tidak ada di `core/dart.ts`
 * serta utilitas tanggal sipil (bebas zona waktu mesin).
 */

/**
 * Dart `num.clamp(lo, hi)`. Perhatikan: di Dart `NaN.clamp(lo, hi)` menghasilkan `hi`
 * (karena `NaN.compareTo(x) > 0`), berbeda dengan `Math.min(Math.max(...))` di JS yang menghasilkan NaN.
 */
export function dclamp(x: number, lo: number, hi: number): number {
  if (Number.isNaN(lo)) return lo;
  if (x < lo) return lo;
  if (x > hi || Number.isNaN(x)) return hi;
  return x;
}

/** Galat setara `StateError` Dart (nama class dipertahankan untuk uji paritas). */
export class StateError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "StateError";
  }
}

/** Tanggal sipil (kalender Masehi/Gregorian proleptik) tanpa jam dan tanpa zona waktu. */
export interface TanggalSipil {
  /** Tahun (mis. 2026). */
  tahun: number;
  /** Bulan 1–12. */
  bulan: number;
  /** Tanggal 1–31. */
  tanggal: number;
}

/** Bangun `Date` UTC tengah malam dari tanggal sipil (nilai di luar rentang dinormalkan seperti `DateTime` Dart). */
function utcDate(tahun: number, bulan: number, tanggal: number): Date {
  const d = new Date(0);
  d.setUTCFullYear(tahun, bulan - 1, tanggal);
  d.setUTCHours(0, 0, 0, 0);
  return d;
}

/** Normalisasi tanggal sipil (mis. 32 Januari → 1 Februari), setara konstruktor `DateTime(y, m, d)` Dart. */
export function normalisasiTanggal(tahun: number, bulan: number, tanggal: number): TanggalSipil {
  const d = utcDate(tahun, bulan, tanggal);
  return {tahun: d.getUTCFullYear(), bulan: d.getUTCMonth() + 1, tanggal: d.getUTCDate()};
}

/** Tanggal sipil → CJDN (Chronological Julian Day Number; 1 Jan 1970 = 2440588). */
export function tanggalKeCjdn(tahun: number, bulan: number, tanggal: number): number {
  return Math.round(utcDate(tahun, bulan, tanggal).getTime() / 86400000) + 2440588;
}

/** CJDN → tanggal sipil. */
export function cjdnKeTanggalSipil(cjdn: number): TanggalSipil {
  const d = new Date((cjdn - 2440588) * 86400000);
  return {tahun: d.getUTCFullYear(), bulan: d.getUTCMonth() + 1, tanggal: d.getUTCDate()};
}

/** Format seperti `DateTime(y, m, d).toIso8601String()` Dart: `yyyy-MM-ddT00:00:00.000`. */
export function isoTanggal(t: TanggalSipil): string {
  const p2 = (n: number) => String(n).padStart(2, "0");
  const y = t.tahun;
  // Dart: tahun 0..9999 → 4 digit; di luar itu bertanda dan 6 digit.
  const ys = y >= 0 && y <= 9999 ? String(y).padStart(4, "0") : `${y < 0 ? "-" : "+"}${String(Math.abs(y)).padStart(6, "0")}`;
  return `${ys}-${p2(t.bulan)}-${p2(t.tanggal)}T00:00:00.000`;
}
