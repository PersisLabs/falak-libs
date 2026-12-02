import {DynamicalTime} from "../astronomy/dynamical-time";
import {JulianDay} from "../astronomy/julian-day";
import {SunFunction} from "../astronomy/sun-function";
import {MathFunction} from "../math/math-utils";
import {SalatStatus} from "../../model/salat/salat-status";
import {SalatValue} from "../../model/salat/salat-value";
import type {PrayerMethod} from "./prayer-method";

/**
 * Port `WaktuSalat` (persis_times/lib/src/core/prayer/waktu_salat.dart).
 *
 * Semua waktu dalam jam desimal waktu lokal (`tmZn`). Iterasi 3 kali dengan
 * ΔT, perata waktu (EoT), dan deklinasi Matahari pada saat perkiraan.
 */
export class WaktuSalat {
  readonly julianDay = new JulianDay();
  readonly mf = new MathFunction();
  readonly dt = new DynamicalTime();
  readonly sn = new SunFunction();

  // ── ZUHUR ──
  zuhur(tglM: number, blnM: number, thnM: number, gLon: number, tmZn: number): SalatValue {
    let zhr = 12.0;

    for (let i = 1; i <= 3; i++) {
      const jd = this.julianDay.kmjd(tglM, blnM, thnM, zhr, tmZn);
      const jde = jd + this.dt.deltaT(jd) / 86400;
      const eoT = this.sn.equationOfTime(jde, 0.0);
      const kwd = (gLon - tmZn * 15.0) / 15.0;

      zhr = 12 - eoT - kwd;
    }

    return new SalatValue({time: zhr, status: SalatStatus.normal});
  }

  // ── ASAR ──
  asar(tglM: number, blnM: number, thnM: number, gLon: number, gLat: number, tmZn: number): SalatValue {
    const mf = this.mf;
    let asr = 15.0;

    for (let i = 1; i <= 3; i++) {
      const jd = this.julianDay.kmjd(tglM, blnM, thnM, asr, tmZn);
      const jde = jd + this.dt.deltaT(jd) / 86400;
      const eoT = this.sn.equationOfTime(jde, 0.0);
      const dec = this.sn.sunGeocentricDeclination(jde, 0.0);
      const kwd = (gLon - tmZn * 15.0) / 15.0;

      const zm = Math.abs(gLat - dec);
      const hm = mf.deg(Math.atan(1 / (Math.tan(mf.rad(zm)) + 1)));

      const cost = -Math.tan(mf.rad(gLat)) * Math.tan(mf.rad(dec));

      const costm = cost + Math.sin(mf.rad(hm)) / Math.cos(mf.rad(gLat)) / Math.cos(mf.rad(dec));

      // CATATAN: Dart memeriksa `cost` (tanpa suku ketinggian), bukan `costm`;
      // bila |costm| > 1 hasilnya NaN dengan status normal. Dipertahankan demi paritas.
      if (cost < -1) {
        return new SalatValue({time: null, status: SalatStatus.up});
      }

      if (cost > 1) {
        return new SalatValue({time: null, status: SalatStatus.down});
      }

      const tm = mf.deg(Math.acos(costm));
      asr = 12 - eoT + tm / 15.0 - kwd;
    }

    return new SalatValue({time: asr, status: SalatStatus.normal});
  }

  // ── MAGRIB ──
  magrib(
    tglM: number,
    blnM: number,
    thnM: number,
    gLon: number,
    gLat: number,
    elev: number,
    tmZn: number,
  ): SalatValue {
    const mf = this.mf;
    let mgr = 18.0;

    for (let i = 1; i <= 3; i++) {
      const jd = this.julianDay.kmjd(tglM, blnM, thnM, mgr, tmZn);
      const jde = jd + this.dt.deltaT(jd) / 86400.0;
      const eoT = this.sn.equationOfTime(jde, 0.0);
      const dec = this.sn.sunGeocentricDeclination(jde, 0.0);
      const sd = this.sn.sunGeocentricSemidiameter(jde, 0.0);
      const kwd = (gLon - tmZn * 15.0) / 15.0;

      const dip = (1.76 / 60.0) * Math.sqrt(elev);
      const hm = -(sd + 34.5 / 60.0 + dip);

      const costm =
        -Math.tan(mf.rad(gLat)) * Math.tan(mf.rad(dec)) +
        Math.sin(mf.rad(hm)) / Math.cos(mf.rad(gLat)) / Math.cos(mf.rad(dec));

      if (costm < -1) {
        return new SalatValue({time: null, status: SalatStatus.up});
      }

      if (costm > 1) {
        return new SalatValue({time: null, status: SalatStatus.down});
      }

      const tm = mf.deg(Math.acos(costm));
      mgr = 12 - eoT + tm / 15.0 - kwd;
    }

    return new SalatValue({time: mgr, status: SalatStatus.normal});
  }

  // ── ISYA ──
  /** `hm` = ketinggian Matahari saat Isya (opsional, default -18°). */
  isya(
    tglM: number,
    blnM: number,
    thnM: number,
    gLon: number,
    gLat: number,
    tmZn: number,
    hm?: number | null,
  ): SalatValue {
    const mf = this.mf;
    let isy = 19.0;
    const hmValue = hm ?? -18.0;

    for (let i = 1; i <= 3; i++) {
      const jd = this.julianDay.kmjd(tglM, blnM, thnM, isy, tmZn);
      const jde = jd + this.dt.deltaT(jd) / 86400.0;
      const eoT = this.sn.equationOfTime(jde, 0.0);
      const dec = this.sn.sunGeocentricDeclination(jde, 0.0);
      const kwd = (gLon - tmZn * 15.0) / 15.0;

      const costm =
        -Math.tan(mf.rad(gLat)) * Math.tan(mf.rad(dec)) +
        Math.sin(mf.rad(hmValue)) / Math.cos(mf.rad(gLat)) / Math.cos(mf.rad(dec));

      if (costm < -1) {
        return new SalatValue({time: null, status: SalatStatus.bright});
      }

      if (costm > 1) {
        return new SalatValue({time: null, status: SalatStatus.dark});
      }

      const tm = mf.deg(Math.acos(costm));
      isy = 12 - eoT + tm / 15.0 - kwd;
    }

    return new SalatValue({time: isy, status: SalatStatus.normal});
  }

  // ── SUBUH ──
  /** `hm` = ketinggian Matahari saat Subuh (opsional, default -20°). */
  subuh(
    tglM: number,
    blnM: number,
    thnM: number,
    gLon: number,
    gLat: number,
    tmZn: number,
    hm?: number | null,
  ): SalatValue {
    const mf = this.mf;
    let sbh = 4.0;
    const hmValue = hm ?? -20.0;

    for (let i = 1; i <= 3; i++) {
      const jd = this.julianDay.kmjd(tglM, blnM, thnM, sbh, tmZn);
      const jde = jd + this.dt.deltaT(jd) / 86400.0;
      const eoT = this.sn.equationOfTime(jde, 0.0);
      const dec = this.sn.sunGeocentricDeclination(jde, 0.0);
      const kwd = (gLon - tmZn * 15.0) / 15.0;

      const costm =
        -Math.tan(mf.rad(gLat)) * Math.tan(mf.rad(dec)) +
        Math.sin(mf.rad(hmValue)) / Math.cos(mf.rad(gLat)) / Math.cos(mf.rad(dec));

      if (costm < -1) {
        return new SalatValue({time: null, status: SalatStatus.bright});
      }

      if (costm > 1) {
        return new SalatValue({time: null, status: SalatStatus.dark});
      }

      const tm = mf.deg(Math.acos(costm));
      sbh = 12 - eoT - tm / 15.0 - kwd;
    }

    return new SalatValue({time: sbh, status: SalatStatus.normal});
  }

  // ── SYURUK (terbit Matahari) ──
  syuruk(
    tglM: number,
    blnM: number,
    thnM: number,
    gLon: number,
    gLat: number,
    elev: number,
    tmZn: number,
  ): SalatValue {
    const mf = this.mf;
    let syk = 6.0;

    for (let i = 1; i <= 3; i++) {
      const jd = this.julianDay.kmjd(tglM, blnM, thnM, syk, tmZn);
      const jde = jd + this.dt.deltaT(jd) / 86400.0;
      const eoT = this.sn.equationOfTime(jde, 0.0);
      const dec = this.sn.sunGeocentricDeclination(jde, 0.0);
      const sd = this.sn.sunGeocentricSemidiameter(jde, 0.0);
      const kwd = (gLon - tmZn * 15.0) / 15.0;

      const dip = (1.76 / 60.0) * Math.sqrt(elev);
      const hm = -(sd + 34.5 / 60.0 + dip);

      const costm =
        -Math.tan(mf.rad(gLat)) * Math.tan(mf.rad(dec)) +
        Math.sin(mf.rad(hm)) / Math.cos(mf.rad(gLat)) / Math.cos(mf.rad(dec));

      if (costm < -1) {
        return new SalatValue({time: null, status: SalatStatus.up});
      }

      if (costm > 1) {
        return new SalatValue({time: null, status: SalatStatus.down});
      }

      const tm = mf.deg(Math.acos(costm));
      syk = 12 - eoT - tm / 15.0 - kwd;
    }

    return new SalatValue({time: syk, status: SalatStatus.normal});
  }

  // ── DUHA (syuruk + 15 menit) ──
  duha(
    tglM: number,
    blnM: number,
    thnM: number,
    gLon: number,
    gLat: number,
    elev: number,
    tmZn: number,
  ): SalatValue {
    const wSyk = this.syuruk(tglM, blnM, thnM, gLon, gLat, elev, tmZn);

    if (!wSyk.isNormal) {
      return new SalatValue({time: null, status: SalatStatus.invalid});
    }

    const duh = wSyk.time! + 15 / 60.0;

    return new SalatValue({time: duh, status: SalatStatus.normal});
  }

  // ── NISFU LAIL (tengah malam Magrib–Subuh) ──
  nisfuLail(
    tglM: number,
    blnM: number,
    thnM: number,
    gLon: number,
    gLat: number,
    elev: number,
    tmZn: number,
    {prayerMethod}: {prayerMethod: PrayerMethod},
  ): SalatValue {
    const wMgb = this.magrib(tglM, blnM, thnM, gLon, gLat, elev, tmZn);
    const wSbh = this.subuh(tglM, blnM, thnM, gLon, gLat, tmZn, prayerMethod.hmSubuh);

    if (!wMgb.isNormal || !wSbh.isNormal) {
      return new SalatValue({time: null, status: SalatStatus.invalid});
    }

    // CATATAN: Subuh yang dipakai adalah Subuh tanggal yang sama (pagi hari),
    // bukan Subuh esok hari — sama seperti Dart.
    const intr = this.mf.mod(wSbh.time! - wMgb.time!, 24.0) / 2.0;
    const nisf = wMgb.time! + intr;

    return new SalatValue({time: nisf, status: SalatStatus.normal});
  }

  /**
   * Ihtiyath: buang detik (floor ke menit) lalu tambah `ihtiyath` menit.
   *
   * CATATAN: seperti Dart, hanya kasus `uMin == 60` yang dinormalisasi; menit > 60
   * (ihtiyath besar) atau negatif tidak dirapikan, tetapi nilai jam desimal tetap benar.
   */
  ihtiyathShalat(jamDesWs: number, ihtiyath: number): number {
    const uDHrs = jamDesWs;
    let uHrs = Math.floor(jamDesWs);
    const uDMin = (uDHrs - uHrs) * 60.0;
    let uMin = Math.floor(uDMin) + ihtiyath;

    if (uMin === 60.0) {
      uMin = 0.0;
      uHrs = uHrs + 1.0;
    }

    const iht = uHrs + uMin / 60;
    return iht;
  }
}
