/**
 * Port `ramadan_helper.dart` (lib/utils/) dan `_cjdnAwalBulan` / `hitungHariRayaIsolate`
 * (lib/pages/home_page/helpers/compute_helpers.dart) aplikasi PERSIS TIMES:
 * deteksi malam Ramadan & tanggal hari raya berikutnya (1 Ramadan, 1 Syawal, 10 Zulhijah)
 * menurut kalender pilihan: `'mabims'` | `'turki'` | `'ummulqura'` (selain itu → MABIMS).
 *
 * TANGGAL: aslinya memakai `DateTime` lokal Dart (bergantung zona waktu perangkat). Di sini API
 * memakai TANGGAL SIPIL murni (tahun, bulan, tanggal) — yaitu tanggal kalender lokal pengguna —
 * dan semua aritmetika hari dikerjakan di UTC, sehingga hasil tidak bergantung zona waktu mesin
 * (aman di server maupun browser).
 */
import {JulianDay} from "../core/astronomy/julian-day";
import {CalendarService} from "../service/calendar-service";
import {cjdnKeTanggalSipil, isoTanggal, normalisasiTanggal, tanggalKeCjdn, type TanggalSipil} from "./internal";

/** Kunci kalender. Nilai lain diperlakukan sebagai MABIMS. */
export type KalenderKey = "mabims" | "turki" | "ummulqura" | string;

let _cal: CalendarService | null = null;
const cal = (): CalendarService => (_cal ??= new CalendarService());

/** JD awal bulan Hijriah (abq) menurut kalender `key`. */
export function abqKalender(key: KalenderKey, blnH: number, thnH: number): number {
  switch (key) {
    case "turki":
      return cal().abqTurki(blnH, thnH);
    case "ummulqura":
      return cal().abqUmmulQura(blnH, thnH);
    default:
      return cal().abqMabims(blnH, thnH);
  }
}

/** CJDN tanggal 1 bulan Hijriah `blnH`/`thnH` menurut kalender `key` (`_cjdnAwalBulan`). */
export function cjdnAwalBulan(key: KalenderKey, blnH: number, thnH: number): number {
  return Math.floor(abqKalender(key, blnH, thnH) + 0.5);
}

/**
 * Deteksi Ramadan (`RamadanHelper`). Dipakai untuk Isya berbasis interval (Ummul Qura):
 * 90 menit setelah Magrib, atau 120 menit pada bulan Ramadan.
 * Buat satu instance per proses hitung; rentang Ramadan per tahun Hijriah di-cache.
 */
export class RamadanHelper {
  private readonly jd = new JulianDay();
  private readonly cache = new Map<string, {awal: number; akhir: number}>();

  /** CJDN 1 Ramadan (awal) dan 1 Syawal (akhir, eksklusif). */
  rentang(key: KalenderKey, thnH: number): {awal: number; akhir: number} {
    const ck = `${key}:${thnH}`;
    const cached = this.cache.get(ck);
    if (cached) return cached;
    const r = {awal: Math.floor(abqKalender(key, 9, thnH) + 0.5), akhir: Math.floor(abqKalender(key, 10, thnH) + 0.5)};
    this.cache.set(ck, r);
    return r;
  }

  /**
   * Apakah malam setelah Magrib pada tanggal Masehi (tgl, bln, thn) sudah Ramadan?
   * Hari Hijriah dimulai saat Magrib, jadi Isya pada sore tanggal D termasuk tanggal Hijriah D+1.
   *
   * CATATAN: aslinya `DateTime(thn, bln, tgl).add(Duration(days: 1))` (lokal) — di zona ber-DST
   * bisa tetap di tanggal yang sama pada hari pergantian DST. Di sini memakai hari sipil berikutnya.
   */
  isRamadanMalam(tgl: number, bln: number, thn: number, key: KalenderKey): boolean {
    try {
      const besok = normalisasiTanggal(thn, bln, tgl + 1);
      const jd = this.jd.kmjd(besok.tanggal, besok.bulan, besok.tahun);
      const cjdn = Math.floor(jd + 0.5);
      const thnH = Number(this.jd.cjdnkh(cjdn, {hCalE: 2, hCalL: 2, optResult: "THNH"}));
      const r = this.rentang(key, thnH);
      return cjdn >= r.awal && cjdn < r.akhir;
    } catch {
      return false;
    }
  }
}

/** Satu tanggal hari raya. */
export interface TanggalHariRaya extends TanggalSipil {
  /** CJDN tanggal itu. */
  cjdn: number;
  /** Format `yyyy-MM-ddT00:00:00.000` (sama dengan `DateTime.toIso8601String()` aplikasi). */
  iso: string;
}

/** Tanggal hari raya berikutnya (atau hari ini). Kunci tidak ada bila tidak ditemukan. */
export interface HariRayaBerikutnya {
  ramadan?: TanggalHariRaya;
  fitri?: TanggalHariRaya;
  adha?: TanggalHariRaya;
}

const TARGETS: ReadonlyArray<[keyof HariRayaBerikutnya, number, number]> = [
  ["ramadan", 9, 1],
  ["fitri", 10, 1],
  ["adha", 12, 10],
];

/**
 * Cari tanggal Masehi berikutnya (≥ `hariIni`) untuk 1 Ramadan, 1 Syawal, dan 10 Zulhijah
 * (`hitungHariRayaIsolate`). `hariIni` = tanggal sipil lokal pengguna.
 *
 * CATATAN: aslinya CJDN hari ini = `today.difference(DateTime(1970,1,1)).inDays + 2440588` pada
 * waktu lokal; di zona ber-DST selisih bisa kurang 1 jam sehingga `inDays` terpotong satu hari.
 * Nilai itu hanya untuk menaksir tahun Hijriah, jadi hasil akhir praktis tidak terpengaruh.
 */
export function hariRayaBerikutnya(key: KalenderKey, hariIni: TanggalSipil): HariRayaBerikutnya {
  const today = normalisasiTanggal(hariIni.tahun, hariIni.bulan, hariIni.tanggal);
  const cjdnToday = tanggalKeCjdn(today.tahun, today.bulan, today.tanggal);
  const hyEst = Math.floor((cjdnToday - 1948440) / 354.367) + 1;

  const out: HariRayaBerikutnya = {};
  for (const [nama, month, day] of TARGETS) {
    for (let hy = hyEst - 1; hy <= hyEst + 2; hy++) {
      const cjdn = cjdnAwalBulan(key, month, hy) + (day - 1);
      if (cjdn >= cjdnToday) {
        const t = cjdnKeTanggalSipil(cjdn);
        out[nama] = {...t, cjdn, iso: isoTanggal(t)};
        break;
      }
    }
  }
  return out;
}

/**
 * Bentuk keluaran persis `hitungHariRayaIsolate`: `{ramadan, fitri, adha}` → string ISO lokal.
 */
export function hitungHariRaya(key: KalenderKey, hariIni: TanggalSipil): Record<string, string> {
  const r = hariRayaBerikutnya(key, hariIni);
  const out: Record<string, string> = {};
  for (const [nama] of TARGETS) {
    const v = r[nama];
    if (v) out[nama] = v.iso;
  }
  return out;
}
