/**
 * Port `_computeYearEvents` dari `moon_phase_page.dart` (aplikasi PERSIS TIMES,
 * lib/pages/lainnya_page/) — daftar fase utama Bulan (Bulan Baru, Kuartir Pertama, Purnama,
 * Kuartir Akhir) dalam satu tahun Masehi pada zona waktu tertentu.
 */
import {DynamicalTime} from "../core/astronomy/dynamical-time";
import {JulianDay} from "../core/astronomy/julian-day";
import {MoonFunction} from "../core/astronomy/moon-function";

/** Bulan sinodis rata-rata (hari). */
export const SYNODIC_MONTH = 29.530588861;
/** JDE Bulan Baru acuan (k = 0, 6 Jan 2000). */
export const JDE2000_NEW_MOON = 2451550.09766;

/** Jenis fase: 1 = Bulan Baru, 2 = Kuartir Pertama, 3 = Purnama, 4 = Kuartir Akhir. */
export type JenisFaseBulan = 1 | 2 | 3 | 4;

/** Nama fase (indeks = jenis). */
export const NAMA_FASE_BULAN: readonly string[] = [
  "",
  "Bulan Baru (New Moon)",
  "Kuartir Pertama",
  "Bulan Purnama (Full Moon)",
  "Kuartir Akhir",
];

/** Satu peristiwa fase Bulan (`MoonPhaseEvent`). Tanggal & jam dalam waktu lokal `tmZn`. */
export interface MoonPhaseEvent {
  tahun: number;
  bulan: number;
  tanggal: number;
  /** Jam desimal lokal. */
  hour: number;
  kind: JenisFaseBulan;
  /** JD (UT) peristiwa. */
  jdUT: number;
}

/**
 * Semua fase utama Bulan pada tahun Masehi `year` (zona waktu `tmZn` jam), terurut menurut waktu.
 * Waktu fase dari `MoonFunction.moonPhasesModified` (JDE) dikurangi ΔT.
 */
export function faseBulanSetahun(year: number, tmZn: number): MoonPhaseEvent[] {
  const jdc = new JulianDay();
  const mf = new MoonFunction();
  const dt = new DynamicalTime();
  const events: MoonPhaseEvent[] = [];

  const jdYearStart = jdc.kmjd(1, 1, year, 0, tmZn);
  const kApprox = (jdYearStart - JDE2000_NEW_MOON) / SYNODIC_MONTH;
  const kStart = Math.floor(kApprox) - 1;

  // ~15 lunasi cukup untuk menutupi 1 tahun penuh + buffer
  for (let i = 0; i <= 14; i++) {
    const k = kStart + i;
    for (let kind = 1; kind <= 4; kind++) {
      const jde = mf.moonPhasesModified(k + 17050, 0, kind);
      const deltaTApprox = dt.deltaT(jde);
      const jdUT = jde - deltaTApprox / 86400.0;

      const thn = Number.parseInt(jdc.jdkm(jdUT, tmZn, "THN"), 10);
      if (Number.isNaN(thn) || thn !== year) continue;

      const bln = Number.parseInt(jdc.jdkm(jdUT, tmZn, "BLN"), 10);
      const tgl = Number.parseInt(jdc.jdkm(jdUT, tmZn, "TGL"), 10);
      const jam = Number.parseFloat(jdc.jdkm(jdUT, tmZn, "JAMDES"));

      events.push({
        tahun: thn,
        bulan: Number.isNaN(bln) ? 1 : bln,
        tanggal: Number.isNaN(tgl) ? 1 : tgl,
        hour: Number.isNaN(jam) ? 0 : jam,
        kind: kind as JenisFaseBulan,
        jdUT,
      });
    }
  }

  events.sort((a, b) => {
    const cmp = a.tahun - b.tahun || a.bulan - b.bulan || a.tanggal - b.tanggal;
    if (cmp !== 0) return cmp;
    return a.hour - b.hour;
  });

  return events;
}
