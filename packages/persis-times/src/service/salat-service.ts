import {JulianDay} from "../core/astronomy/julian-day";
import type {PrayerMethod} from "../core/prayer/prayer-method";
import {WaktuSalat} from "../core/prayer/waktu-salat";
import type {SalatDailyResult} from "../model/salat/salat-daily-result";
import {SalatStatus} from "../model/salat/salat-status";
import {SalatValue} from "../model/salat/salat-value";
import {CalendarService} from "./calendar-service";

/** Opsi `SalatService.waktuSalatHarian` (parameter bernama Dart). */
export interface WaktuSalatHarianOptions {
  tglM: number;
  blnM: number;
  thnM: number;
  gLon: number;
  gLat: number;
  elev: number;
  tmZn: number;
  /** Opsi hm Subuh dan Isya. */
  prayerMethod: PrayerMethod;
  ihtySubuh?: number | null;
  ihtySyuruk?: number | null;
  ihtyDuha?: number | null;
  ihtyZuhur?: number | null;
  ihtyAsar?: number | null;
  ihtyMagrib?: number | null;
  ihtyIsya?: number | null;
  ihtyNisfu?: number | null;
  /**
   * `null`/tidak diisi = deteksi otomatis dari tanggal (hanya dipakai untuk metode
   * yang Isya-nya berbasis interval setelah Magrib, mis. Ummul Qura).
   */
  isRamadan?: boolean | null;
}

/** Opsi `SalatService.getSalatRange` (parameter bernama Dart). */
export interface GetSalatRangeOptions {
  tglAwal: number;
  blnAwal: number;
  thnAwal: number;
  tglAkhir: number;
  blnAkhir: number;
  thnAkhir: number;
  gLon: number;
  gLat: number;
  elev: number;
  tmZn: number;
  prayerMethod: PrayerMethod;
  ihtySubuh?: number | null;
  ihtySyuruk?: number | null;
  ihtyDuha?: number | null;
  ihtyZuhur?: number | null;
  ihtyAsar?: number | null;
  ihtyMagrib?: number | null;
  ihtyIsya?: number | null;
  ihtyNisfu?: number | null;
}

/** Satu baris hasil `getSalatRange`: jam desimal bila normal, atau nama status. */
export type SalatRangeRow = Record<string, number | string | null>;

/** Port `SalatService` (persis_times/lib/src/service/salat_service.dart). */
export class SalatService {
  private readonly _jd = new JulianDay();

  waktuSalatHarian({
    tglM,
    blnM,
    thnM,
    gLon,
    gLat,
    elev,
    tmZn,
    prayerMethod,
    ihtySubuh,
    ihtySyuruk,
    ihtyZuhur,
    ihtyAsar,
    ihtyMagrib,
    ihtyIsya,
    isRamadan,
  }: WaktuSalatHarianOptions): SalatDailyResult {
    const ws = new WaktuSalat();

    const applyIhtiyath = (value: SalatValue, iht: number): SalatValue => {
      if (value.status !== SalatStatus.normal) return value;
      const newTime = ws.ihtiyathShalat(value.time!, iht);
      return new SalatValue({time: newTime, status: SalatStatus.normal});
    };

    const subuh = applyIhtiyath(ws.subuh(tglM, blnM, thnM, gLon, gLat, tmZn, prayerMethod.hmSubuh), ihtySubuh ?? 0);
    const syuruk = applyIhtiyath(ws.syuruk(tglM, blnM, thnM, gLon, gLat, elev, tmZn), ihtySyuruk ?? 0);
    // CATATAN: Dart memakai ihtySyuruk untuk Duha (ihtyDuha diabaikan).
    const duha = applyIhtiyath(ws.duha(tglM, blnM, thnM, gLon, gLat, elev, tmZn), ihtySyuruk ?? 0);

    const zuhur = applyIhtiyath(ws.zuhur(tglM, blnM, thnM, gLon, tmZn), ihtyZuhur ?? 0);
    const asar = applyIhtiyath(ws.asar(tglM, blnM, thnM, gLon, gLat, tmZn), ihtyAsar ?? 0);
    const magrib = applyIhtiyath(ws.magrib(tglM, blnM, thnM, gLon, gLat, elev, tmZn), ihtyMagrib ?? 0);

    // ISYA
    // - Metode berbasis sudut: dari ketinggian Matahari (hmIsya).
    // - Metode berbasis interval (Ummul Qura): Magrib + 90 menit, atau + 120 menit saat Ramadan.
    let isya: SalatValue;
    if (prayerMethod.isyaBerbasisInterval) {
      // Magrib mentah (sebelum ihtiyath), supaya tepat 90/120 menit.
      const magribRaw = ws.magrib(tglM, blnM, thnM, gLon, gLat, elev, tmZn);
      if (!magribRaw.isNormal) {
        isya = magribRaw;
      } else {
        const ramadan = isRamadan ?? this._isRamadanMalam(tglM, blnM, thnM);
        const menit = ramadan
          ? (prayerMethod.isyaMenitSetelahMagribRamadan ?? prayerMethod.isyaMenitSetelahMagrib!)
          : prayerMethod.isyaMenitSetelahMagrib!;
        isya = applyIhtiyath(
          new SalatValue({time: magribRaw.time! + menit / 60.0, status: SalatStatus.normal}),
          ihtyIsya ?? 0,
        );
      }
    } else {
      isya = applyIhtiyath(ws.isya(tglM, blnM, thnM, gLon, gLat, tmZn, prayerMethod.hmIsya), ihtyIsya ?? 0);
    }

    // CATATAN: Dart memakai ihtyMagrib untuk Nisfu Lail (ihtyNisfu diabaikan).
    const nisfu = applyIhtiyath(
      ws.nisfuLail(tglM, blnM, thnM, gLon, gLat, elev, tmZn, {prayerMethod}),
      ihtyMagrib ?? 0,
    );

    return {subuh, syuruk, duha, zuhur, asar, magrib, isya, nisfuLail: nisfu};
  }

  /**
   * Apakah malam setelah Magrib pada tanggal Masehi ini sudah Ramadan?
   * Hari Hijriah dimulai saat Magrib, jadi Isya pada sore tanggal D termasuk tanggal Hijriah D+1.
   *
   * Dart: `DateTime(thn, bln, tgl).add(Duration(days: 1))` (waktu lokal). Di sini dipakai
   * aritmetika UTC (`Date.UTC` + 86 400 000 ms) agar hasil tidak bergantung zona waktu mesin
   * (DST); karena hanya dipakai untuk "tanggal besok", hasilnya sama dengan Dart di zona tanpa DST.
   * Normalisasi overflow (mis. tgl 32) sama dengan Dart.
   */
  private _isRamadanMalam(tgl: number, bln: number, thn: number): boolean {
    try {
      const d = new Date(0);
      d.setUTCFullYear(thn, bln - 1, tgl); // setUTCFullYear: tahun 0–99 tidak digeser ke 19xx
      const besok = new Date(d.getTime() + 86_400_000);
      const raw = new CalendarService().serviceKalenderHijriahMABIMS(
        besok.getUTCDate(),
        besok.getUTCMonth() + 1,
        besok.getUTCFullYear(),
      );
      const parts = raw.split("|");
      const teks = (parts.length > 1 ? parts[1]! : raw).toLowerCase();
      return teks.includes("ramad"); // Ramadan / Ramadhan
    } catch {
      return false;
    }
  }

  // ── SALAT TAHUNAN ATAU RENTANG ──

  getSalatRange({
    tglAwal,
    blnAwal,
    thnAwal,
    tglAkhir,
    blnAkhir,
    thnAkhir,
    gLon,
    gLat,
    elev,
    tmZn,
    prayerMethod,
    ihtySubuh,
    ihtySyuruk,
    ihtyZuhur,
    ihtyAsar,
    ihtyMagrib,
    ihtyIsya,
  }: GetSalatRangeOptions): SalatRangeRow[] {
    const results: SalatRangeRow[] = [];

    const jdStart = this._jd.kmjd(tglAwal, blnAwal, thnAwal, 12.0, tmZn);
    const jdEnd = this._jd.kmjd(tglAkhir, blnAkhir, thnAkhir, 12.0, tmZn);

    for (let jd = jdStart; jd <= jdEnd; jd += 1.0) {
      const tgl = Number.parseInt(this._jd.jdkm(jd, tmZn, "TGL"), 10);
      const bln = Number.parseInt(this._jd.jdkm(jd, tmZn, "BLN"), 10);
      const thn = Number.parseInt(this._jd.jdkm(jd, tmZn, "THN"), 10);

      // isRamadan tidak diisi: dideteksi otomatis per hari.
      // CATATAN: ihtyDuha & ihtyNisfu tidak diteruskan (sama seperti Dart).
      const daily = this.waktuSalatHarian({
        tglM: tgl,
        blnM: bln,
        thnM: thn,
        gLon,
        gLat,
        elev,
        tmZn,
        prayerMethod,
        ihtySubuh,
        ihtySyuruk,
        ihtyZuhur,
        ihtyAsar,
        ihtyMagrib,
        ihtyIsya,
      });

      const v = (s: SalatValue): number | string | null => (s.isNormal ? s.time : s.status);

      results.push({
        jd,
        subuh: v(daily.subuh),
        syuruk: v(daily.syuruk),
        duha: v(daily.duha),
        zuhur: v(daily.zuhur),
        asar: v(daily.asar),
        magrib: v(daily.magrib),
        isya: v(daily.isya),
        nisfuLail: v(daily.nisfuLail),
      });
    }

    return results;
  }
}
