/**
 * Port `visibility_engine.dart` v18 (aplikasi PERSIS TIMES, lib/pages/almanak_page/services/)
 * — peta visibilitas hilal global.
 *
 * Kriteria: Odeh, Yallop, Maunder, SAAO, Bruin, IR MABIMS, IR Turki/KHGT
 * + garis ketinggian 0–5° + kurva merah (moonAltMari < 0 ATAU ijtimak toposentris setelah ghurub)
 * + garis ghurub = 00:00 UT dan fajar Selandia Baru (khusus IR Turki/KHGT).
 *
 * Versi ini SINKRON (aslinya `computeVisibilityIsolate` membagi baris lintang ke 4 isolate;
 * pembagian itu tidak memengaruhi hasil karena tiap baris dihitung independen).
 */
import {DynamicalTime} from "../core/astronomy/dynamical-time";
import {JulianDay} from "../core/astronomy/julian-day";
import {MoonFunction} from "../core/astronomy/moon-function";
import {MoonCalculator} from "../core/astronomy/moon-function-meeus";
import {SunFunction} from "../core/astronomy/sun-function";
import {SunCalculator} from "../core/astronomy/sun-function-meeus";
import {dmod} from "../core/dart";
import {MathFunction} from "../core/math/math-utils";
import {dclamp} from "./internal";

/** Ambang q Odeh: zona A (≥ 5,65), B (≥ 2,00), C (≥ −0,96). */
export const kOdehThresholds: readonly number[] = [5.65, 2.0, -0.96];
/** Ambang q Yallop 4 zona: A > 0,216, B > −0,014, C > −0,160, D > −0,232 (zona E/F tidak dirender). */
export const kYallopThresholds: readonly number[] = [0.216, -0.014, -0.16, -0.232];
/** Garis ketinggian hilal (mar'i) yang digambar: 0–5°. */
export const kAltitudeLines: readonly number[] = [0.0, 1.0, 2.0, 3.0, 4.0, 5.0];

/** Nama metode/kriteria yang dikenali mesin. */
export type VisibilityMethod = "Odeh" | "Yallop" | "Maunder" | "SAAO" | "Bruin" | "IR MABIMS" | "IR Turki/KHGT";

/** Akurasi: `"Akurasi Sedang"` = Meeus (SunCalculator/MoonCalculator, cepat); lainnya = VSOP87/ELPMPP02. */
export type VisibilityAkurasi = "Akurasi Sedang" | "Akurasi Tinggi" | string;

/** Kontrak minimum objek Matahari (dipenuhi `SunCalculator` dan `SunFunction`). */
export interface SunLike {
  sunGeocentricDeclination(jd: number, deltaT: number): number;
  sunGeocentricSemidiameter(jd: number, deltaT: number): number;
  equationOfTime(jd: number, deltaT: number): number;
  sunGeocentricAltitude(jd: number, deltaT: number, gLon: number, gLat: number): number;
  sunTopocentricAzimuth(jd: number, deltaT: number, gLon: number, gLat: number, elev: number): number;
  sunTopocentricAltitude(
    jd: number, deltaT: number, gLon: number, gLat: number, elev: number, pres: number, temp: number, opt: string,
  ): number;
}

/** Kontrak minimum objek Bulan (dipenuhi `MoonCalculator` dan `MoonFunction`). */
export interface MoonLike {
  moonTopocentricAltitude(
    jd: number, deltaT: number, gLon: number, gLat: number, elev: number, pres: number, temp: number, opt: string,
  ): number;
  moonGeocentricAltitude(jd: number, deltaT: number, gLon: number, gLat: number): number;
  moonTopocentricAzimuth(jd: number, deltaT: number, gLon: number, gLat: number, elev: number): number;
  moonSunGeocentricElongation(jd: number, deltaT: number): number;
  moonSunTopocentricElongation(jd: number, deltaT: number, gLon: number, gLat: number, elev: number): number;
  moonTopocentricSemidiameter(jd: number, deltaT: number, gLon: number, gLat: number, elev: number): number;
  topocentricConjunction(
    hijriMonth: number, hijriYear: number, deltaT: number, gLon: number, gLat: number, elev: number, optR: string,
  ): number;
}

const _dt = new DynamicalTime();
const _mf = new MathFunction();
const _jd = new JulianDay();

/** Pilih pasangan objek Matahari/Bulan sesuai akurasi (sama dengan aplikasi). */
export function astroUntukAkurasi(akurasi: VisibilityAkurasi): {sn: SunLike; mo: MoonLike} {
  if (akurasi === "Akurasi Sedang") return {sn: new SunCalculator(), mo: new MoonCalculator()};
  return {sn: new SunFunction(), mo: new MoonFunction()};
}

// ───────────────────────────────────────────────────────────────────
// PARAMETER
// ───────────────────────────────────────────────────────────────────

/** Parameter peta visibilitas (`VisibilityComputeParams`). */
export interface VisibilityComputeParams {
  blnH: number;
  thnH: number;
  /** Tambahan hari dari ijtimak geosentris (0 = hari ijtimak). */
  tbhHari: number;
  /** Jarak antar baris lintang (derajat), default 3. Lintang 65° s/d −65°. */
  latStep?: number;
  method?: VisibilityMethod | string;
  /** Sudut tinggi Matahari saat fajar/subuh (negatif), default −18. */
  subuhAngle?: number;
  akurasi?: VisibilityAkurasi;
}

// ───────────────────────────────────────────────────────────────────
// SUNSET — 2 iterasi Meeus
// ───────────────────────────────────────────────────────────────────

/** Ghurub (UT) di (lat, lon) pada tanggal Masehi; `null` bila Matahari tidak terbenam. */
export function calcSunset(
  tglM: number, blnM: number, thnM: number, lat: number, lon: number, sn: SunLike,
): {jdSunset: number; dltT: number} | null {
  let jSS = 0.0, dltT = 0.0, cosHaS = 0.0;
  for (let itr = 0; itr < 2; itr++) {
    const jd = _jd.kmjd(tglM, blnM, thnM, jSS, 0.0);
    dltT = _dt.deltaT(jd);
    const decS = sn.sunGeocentricDeclination(jd, dltT);
    const sdS = sn.sunGeocentricSemidiameter(jd, dltT);
    const eot = sn.equationOfTime(jd, dltT);
    const altS = -(sdS + 34.16 / 60.0 - 0.0024);
    cosHaS = (Math.sin(_mf.rad(altS)) - Math.sin(_mf.rad(lat)) * Math.sin(_mf.rad(decS))) /
      (Math.cos(_mf.rad(lat)) * Math.cos(_mf.rad(decS)));
    if (Math.abs(cosHaS) < 1) {
      jSS = _mf.deg(Math.acos(cosHaS)) / 15.0 + 12.0 - eot - lon / 15.0;
    }
  }
  if (Math.abs(cosHaS) >= 1) return null;
  return {jdSunset: _jd.kmjd(tglM, blnM, thnM, jSS, 0.0), dltT};
}

/** Semua nilai astronomis saat ghurub yang dipakai kriteria. */
export interface SunsetValues {
  /** Tinggi toposentris pusat Bulan tanpa refraksi (htc). */
  moonAltTopo: number;
  /** Tinggi mar'i (observed) Bulan (htoc). */
  moonAltMari: number;
  moonAltGeo: number;
  sunAltTopo: number;
  /** ARCV Odeh (toposentris) = moonAltTopo + |sunAltTopo|. */
  arcv: number;
  /** ARCV Yallop (geosentris) = moonAltGeo − sunAltGeo. */
  arcvGeo: number;
  /** |Az Bulan − Az Matahari| toposentris. */
  daz: number;
  /** Elongasi geosentris (ARCL Yallop). */
  eloGeo: number;
  /** W Odeh (menit busur): SD_topo × (1 − cos ARCL_topo) × 60. */
  w: number;
  /** W' Yallop: SD_topo × (1 − cos ARCL_geo) × 60. */
  wYallop: number;
}

/** Nilai saat ghurub; `null` bila tidak ada ghurub atau ghurub sebelum ijtimak geosentris. */
export function sunsetValues(
  tglM: number, blnM: number, thnM: number, lat: number, lon: number, jdIjtGeo: number, sn: SunLike, mo: MoonLike,
): SunsetValues | null {
  const s = calcSunset(tglM, blnM, thnM, lat, lon, sn);
  if (s === null || s.jdSunset < jdIjtGeo) return null;

  const jd = s.jdSunset;
  const dT = s.dltT;

  const moonAltTopo = mo.moonTopocentricAltitude(jd, dT, lon, lat, 0.0, 1010.0, 10.0, "htc");
  const moonAltMari = mo.moonTopocentricAltitude(jd, dT, lon, lat, 0.0, 1010.0, 10.0, "htoc");
  const sunAltTopo = sn.sunTopocentricAltitude(jd, dT, lon, lat, 0.0, 1010.0, 10.0, "htc");

  const moonAltGeo = mo.moonGeocentricAltitude(jd, dT, lon, lat);
  const sunAltGeo = sn.sunGeocentricAltitude(jd, dT, lon, lat);

  const arcv = moonAltTopo + Math.abs(sunAltTopo);
  const arcvGeo = moonAltGeo - sunAltGeo;

  const moonAz = mo.moonTopocentricAzimuth(jd, dT, lon, lat, 0.0);
  const sunAz = sn.sunTopocentricAzimuth(jd, dT, lon, lat, 0.0);
  const daz = Math.abs(moonAz - sunAz);

  const eloGeo = mo.moonSunGeocentricElongation(jd, dT);

  const eT = mo.moonSunTopocentricElongation(jd, dT, lon, lat, 0.0);
  const sd = mo.moonTopocentricSemidiameter(jd, dT, lon, lat, 0.0);
  const w = sd * (1.0 - Math.cos(_mf.rad(eT))) * 60.0;
  const wYallop = sd * (1.0 - Math.cos(_mf.rad(eloGeo))) * 60.0;

  return {moonAltTopo, moonAltMari, moonAltGeo, sunAltTopo, arcv, arcvGeo, daz, eloGeo, w, wYallop};
}

// ───────────────────────────────────────────────────────────────────
// RUMUS KRITERIA (fungsi murni)
// ───────────────────────────────────────────────────────────────────

/** Odeh (2004): q = ARCV − (−0,1018 W³ + 0,7319 W² − 6,3226 W + 7,1651). */
export function qOdeh(arcv: number, w: number): number {
  return arcv - (-0.1018 * Math.pow(w, 3) + 0.7319 * Math.pow(w, 2) - 6.3226 * w + 7.1651);
}

/** Yallop (1997): q = (ARCV − (11,8371 − 6,3226 W' + 0,7319 W'² − 0,1018 W'³)) / 10. */
export function qYallop(arcvGeo: number, wYallop: number): number {
  return (arcvGeo - (11.8371 - 6.3226 * wYallop + 0.7319 * Math.pow(wYallop, 2) - 0.1018 * Math.pow(wYallop, 3))) /
    10.0;
}

/** Maunder: ARCV − (11 − DAZ/9 − DAZ²/100). Positif = memenuhi. */
export function maunder(arcv: number, daz: number): number {
  return arcv - (11.0 - daz / 9.0 - (daz * daz) / 100.0);
}

/** Bruin: ARCV − (12,4023 − 9,4878 W + 3,9512 W² − 0,5632 W³). Positif = memenuhi. */
export function bruin(arcv: number, w: number): number {
  return arcv - (12.4023 - 9.4878 * w + 3.9512 * Math.pow(w, 2) - 0.5632 * Math.pow(w, 3));
}

/** SAAO: v1 = alat optik, v2 = mata telanjang. Positif = memenuhi. */
export function saao(moonAltTopo: number, daz: number): {v1: number; v2: number} {
  return {
    v1: moonAltTopo - (6.36 - 0.0928 * daz - 0.0048 * daz * daz),
    v2: moonAltTopo - (8.257 - 0.0928 * daz - 0.0048 * daz * daz),
  };
}

/** IR MABIMS (AND): min(tinggi mar'i − 3°, elongasi geosentris − 6,4°). ≥ 0 = memenuhi. */
export function kriteriaMabims(moonAltMari: number, eloGeo: number): number {
  return Math.min(moonAltMari - 3.0, eloGeo - 6.4);
}

/** IR Turki/KHGT (AND): min(tinggi geosentris − 5°, elongasi geosentris − 8°). ≥ 0 = memenuhi. */
export function kriteriaTurki(moonAltGeo: number, eloGeo: number): number {
  return Math.min(moonAltGeo - 5.0, eloGeo - 8.0);
}

// ───────────────────────────────────────────────────────────────────
// BISECTION
// ───────────────────────────────────────────────────────────────────

/**
 * Bisection generik sepanjang bujur [−180, 180]. `fVal` = −∞ berarti tidak valid (belum ijtimak /
 * tidak ada ghurub) → dianggap TIDAK visibel.
 * Hasil: `180` = seluruh baris visibel; `null` = tidak ada; selain itu = bujur batas (visibel di sisi barat).
 */
export function bisect(fVal: (lon: number) => number, threshold: number, iters = 12): number | null {
  const vis = (lon: number): boolean => {
    const v = fVal(lon);
    return v !== -Infinity && v >= threshold;
  };

  const west = vis(-180.0);
  const east = vis(180.0);

  if (west && east) return 180.0;
  if (!west && !east) return null;

  let lonVis = west ? -180.0 : 180.0;
  let lonInv = west ? 180.0 : -180.0;
  for (let i = 0; i < iters; i++) {
    const m = (lonVis + lonInv) / 2.0;
    if (vis(m)) {
      lonVis = m;
    } else {
      lonInv = m;
    }
  }
  const r = (lonVis + lonInv) / 2.0;
  return r < -180.0 || r > 180.0 ? null : r;
}

/** Bisection kurva merah 1: bujur tempat tinggi mar'i Bulan (htoc) = 0. */
export function bisectMoonAlt0(
  tglM: number, blnM: number, thnM: number, lat: number, sn: SunLike, mo: MoonLike,
): number | null {
  const altAt = (lon: number): number | null => {
    const s = calcSunset(tglM, blnM, thnM, lat, lon, sn);
    if (s === null) return null;
    return mo.moonTopocentricAltitude(s.jdSunset, s.dltT, lon, lat, 0.0, 1010.0, 10.0, "htoc");
  };

  const aW = altAt(-180.0);
  const aE = altAt(180.0);
  if (aW === null) return null;
  if (aW < 0.0) return -180.0;
  if (aE !== null && aE >= 0.0) return null;
  let lonA = -180.0, lonB = 180.0, lonM = 0.0;
  let alt = altAt(0.0);
  for (let i = 0; i <= 10; i++) {
    if (alt === null) return null;
    if (alt >= 0.0) lonA = lonM;
    else lonB = lonM;
    lonM = (lonA + lonB) / 2.0;
    alt = altAt(lonM);
  }
  return lonM < -180.0 || lonM > 180.0 ? null : lonM;
}

/** Bisection kurva merah 2: bujur tempat ijtimak toposentris = ghurub. */
export function bisectIjtimakTopo(
  tglM: number, blnM: number, thnM: number, lat: number, blnH: number, thnH: number, sn: SunLike, mo: MoonLike,
): number | null {
  const fAt = (lon: number): number => {
    const s = calcSunset(tglM, blnM, thnM, lat, lon, sn);
    if (s === null) return -Infinity;
    return s.jdSunset - mo.topocentricConjunction(blnH, thnH, s.dltT, lon, lat, 0.0, "Ijtima");
  };

  const fW = fAt(-180.0);
  const fE = fAt(180.0);
  if (fW === -Infinity) return null;
  if (fW < 0.0) return -180.0;
  if (fE !== -Infinity && fE >= 0.0) return null;
  let lonA = -180.0, lonB = 180.0, lonM = 0.0, fM = fAt(0.0);
  for (let i = 0; i <= 10; i++) {
    if (fM === -Infinity) return null;
    if (fM >= 0.0) lonA = lonM;
    else lonB = lonM;
    lonM = (lonA + lonB) / 2.0;
    fM = fAt(lonM);
  }
  return lonM < -180.0 || lonM > 180.0 ? null : lonM;
}

/** Bisection garis ketinggian: bujur tempat tinggi mar'i Bulan (htoc) = `altDeg`. */
export function bisectAltLine(
  tglM: number, blnM: number, thnM: number, lat: number, altDeg: number, sn: SunLike, mo: MoonLike,
): number | null {
  const altAt = (lon: number): number | null => {
    const s = calcSunset(tglM, blnM, thnM, lat, lon, sn);
    if (s === null) return null;
    return mo.moonTopocentricAltitude(s.jdSunset, s.dltT, lon, lat, 0.0, 1010.0, 10.0, "htoc");
  };

  const aW = altAt(-180.0);
  const aE = altAt(180.0);
  if (aW === null) return null;
  if (aW >= altDeg && (aE === null || aE >= altDeg)) return -180.0;
  if (aW < altDeg && (aE === null || aE < altDeg)) return null;
  let lonA = aW >= altDeg ? -180.0 : 180.0;
  let lonB = aW >= altDeg ? 180.0 : -180.0;
  let lonM = (lonA + lonB) / 2.0;
  let altM = altAt(lonM);
  for (let i = 0; i <= 12; i++) {
    if (altM === null) return null;
    if (altM >= altDeg) lonA = lonM;
    else lonB = lonM;
    lonM = (lonA + lonB) / 2.0;
    altM = altAt(lonM);
  }
  return lonM < -180.0 || lonM > 180.0 ? null : lonM;
}

/** Kode ghurub terhadap 00:00 UT: 0 = tidak ada ghurub, 1 = jam ghurub UT < 24, 2 = ≥ 24. */
export function ghurub00UTCode(
  tglM: number, blnM: number, thnM: number, lat: number, lon: number, sn: SunLike,
): number {
  let jSS = 0.0, cosHaS = 0.0;
  for (let itr = 0; itr < 2; itr++) {
    const jd = _jd.kmjd(tglM, blnM, thnM, jSS, 0.0);
    const dltT = _dt.deltaT(jd);
    const decS = sn.sunGeocentricDeclination(jd, dltT);
    const sdS = sn.sunGeocentricSemidiameter(jd, dltT);
    const eot = sn.equationOfTime(jd, dltT);
    const altS = -(sdS + 34.16 / 60.0 - 0.0024);
    cosHaS = (Math.sin(_mf.rad(altS)) - Math.sin(_mf.rad(lat)) * Math.sin(_mf.rad(decS))) /
      (Math.cos(_mf.rad(lat)) * Math.cos(_mf.rad(decS)));
    if (Math.abs(cosHaS) < 1) {
      jSS = _mf.deg(Math.acos(cosHaS)) / 15.0 + 12.0 - eot - lon / 15.0;
    }
  }
  if (Math.abs(cosHaS) >= 1) return 0;
  return jSS < 24.0 ? 1 : 2;
}

/** Bisection garis ghurub = 00:00 UT (Ghurub00UT). */
export function bisectSunset00UT(
  tglM: number, blnM: number, thnM: number, lat: number, sn: SunLike,
): number | null {
  let lonA = 185.0;
  let lonB = -185.0;
  let lonM = (lonA + lonB) / 2.0;
  let code = ghurub00UTCode(tglM, blnM, thnM, lat, lonM, sn);

  for (let i = 0; i <= 10; i++) {
    if (code === 1) {
      lonA = lonM;
      lonM = (lonA + lonB) / 2.0;
      code = ghurub00UTCode(tglM, blnM, thnM, lat, lonM, sn);
    } else if (code === 2) {
      lonB = lonM;
      lonM = (lonA + lonB) / 2.0;
      code = ghurub00UTCode(tglM, blnM, thnM, lat, lonM, sn);
    } else {
      return null;
    }
  }
  return lonM < -180.0 || lonM > 180.0 ? null : lonM;
}

// ───────────────────────────────────────────────────────────────────
// PER BARIS LINTANG
// ───────────────────────────────────────────────────────────────────

/** Hasil satu baris lintang. */
export interface LatRowResult {
  lat: number;
  /** Batas bujur per zona (urutan sesuai ambang metode); `180` = seluruh baris, `null` = kosong. */
  zones: (number | null)[];
  /** Batas kurva merah (zona tak mungkin terlihat, di sisi timur). */
  merah: number | null;
  /** Batas garis ketinggian 0–5°. */
  altLines: (number | null)[];
  /** Bujur ghurub = 00:00 UT (hanya IR Turki/KHGT, selain itu `null`). */
  sunset00UT: number | null;
}

/** Argumen `processLatBatch` (= `_processLatBatch`). */
export interface LatBatchArgs {
  tglM: number;
  blnM: number;
  thnM: number;
  blnH: number;
  thnH: number;
  jdIjtimakGeo: number;
  method: VisibilityMethod | string;
  akurasi?: VisibilityAkurasi;
  latList: number[];
}

/** Hitung semua batas (zona, kurva merah, garis ketinggian, ghurub 00 UT) untuk daftar lintang. */
export function processLatBatch(args: LatBatchArgs): LatRowResult[] {
  const {tglM, blnM, thnM, blnH, thnH, method} = args;
  const jdIjtGeo = args.jdIjtimakGeo;
  const akurasi = args.akurasi ?? "Akurasi Sedang";
  const {sn, mo} = astroUntukAkurasi(akurasi);

  const sv = (lat: number, lon: number) => sunsetValues(tglM, blnM, thnM, lat, lon, jdIjtGeo, sn, mo);

  return args.latList.map((lat): LatRowResult => {
    // Kurva merah (semua metode)
    const lonMA0 = bisectMoonAlt0(tglM, blnM, thnM, lat, sn, mo);
    const lonIjtT = bisectIjtimakTopo(tglM, blnM, thnM, lat, blnH, thnH, sn, mo);
    let lonMerah: number | null;
    if (lonMA0 !== null && lonIjtT !== null) {
      lonMerah = lonMA0 < lonIjtT ? lonMA0 : lonIjtT;
    } else {
      lonMerah = lonMA0 ?? lonIjtT;
    }

    // Garis ketinggian (semua metode)
    const altLines = kAltitudeLines.map((deg) => bisectAltLine(tglM, blnM, thnM, lat, deg, sn, mo));

    // Garis ghurub = 00:00 UT — hanya IR Turki/KHGT
    let lonSunset00UT: number | null = null;
    if (method === "IR Turki/KHGT") {
      lonSunset00UT = bisectSunset00UT(tglM, blnM, thnM, lat, sn);
    }

    let zones: (number | null)[];
    switch (method) {
      case "Odeh":
        zones = kOdehThresholds.map((thr) =>
          bisect((lon) => {
            const v = sv(lat, lon);
            return v === null ? -Infinity : qOdeh(v.arcv, v.w);
          }, thr));
        break;
      case "Yallop":
        zones = kYallopThresholds.map((thr) =>
          bisect((lon) => {
            const v = sv(lat, lon);
            return v === null ? -Infinity : qYallop(v.arcvGeo, v.wYallop);
          }, thr));
        break;
      case "Maunder":
        zones = [
          bisect((lon) => {
            const v = sv(lat, lon);
            return v === null ? -Infinity : maunder(v.arcv, v.daz);
          }, 0.0),
        ];
        break;
      case "SAAO":
        // zona 0 = mata telanjang (DALT2), zona 1 = alat optik (DALT1)
        zones = [
          bisect((lon) => {
            const v = sv(lat, lon);
            return v === null ? -Infinity : saao(v.moonAltTopo, v.daz).v2;
          }, 0.0),
          bisect((lon) => {
            const v = sv(lat, lon);
            return v === null ? -Infinity : saao(v.moonAltTopo, v.daz).v1;
          }, 0.0),
        ];
        break;
      case "Bruin":
        zones = [
          bisect((lon) => {
            const v = sv(lat, lon);
            return v === null ? -Infinity : bruin(v.arcv, v.w);
          }, 0.0),
        ];
        break;
      case "IR MABIMS":
        zones = [
          bisect((lon) => {
            const v = sv(lat, lon);
            if (v === null) return -Infinity;
            return kriteriaMabims(v.moonAltMari, v.eloGeo);
          }, 0.0),
        ];
        break;
      case "IR Turki/KHGT":
        zones = [
          bisect((lon) => {
            const v = sv(lat, lon);
            if (v === null) return -Infinity;
            return kriteriaTurki(v.moonAltGeo, v.eloGeo);
          }, 0.0),
        ];
        break;
      default:
        zones = [null];
    }

    return {lat, zones, merah: lonMerah, altLines, sunset00UT: lonSunset00UT};
  });
}

// ───────────────────────────────────────────────────────────────────
// FAJAR SELANDIA BARU (UT)
// ───────────────────────────────────────────────────────────────────

/**
 * JD (UT) fajar di Wellington (174°48′ BT, 41°19′ LS, UTC+12) pada hari ijtimak, dengan sudut
 * tinggi Matahari `hmF` (mis. −18). Dipakai KHGT: ijtimak harus sebelum fajar NZ.
 */
export function calcFajarNZUTC(jdIjtGeo: number, hmF: number, sn: SunLike): number {
  const lonNZ = 174.0 + 48.0 / 60.0;
  const latNZ = -(41.0 + 19.0 / 60.0);
  const tzNZ = 12.0;
  const kwd = (lonNZ - tzNZ * 15.0) / 15.0;

  const jdMidnight = Math.floor(jdIjtGeo + 0.5) - 0.5;
  const jdfp = jdMidnight + 17 / 24.0;

  const dek = sn.sunGeocentricDeclination(jdfp, 0.0);
  const eqt = sn.equationOfTime(jdfp, 0.0);

  const cosHAm = (Math.sin(_mf.rad(hmF)) - Math.sin(_mf.rad(latNZ)) * Math.sin(_mf.rad(dek))) /
    (Math.cos(_mf.rad(latNZ)) * Math.cos(_mf.rad(dek)));

  const ham = _mf.deg(Math.acos(dclamp(cosHAm, -1.0, 1.0)));
  const awf = 12.0 - eqt - ham / 15.0 - kwd;

  let awfUTC = dmod(awf - 12.0, 24.0);
  if (awfUTC < 0) awfUTC += 24.0;

  const jdFajar1 = jdMidnight + awfUTC / 24.0;

  // Iterasi 2
  const dek2 = sn.sunGeocentricDeclination(jdFajar1, 0.0);
  const eqt2 = sn.equationOfTime(jdFajar1, 0.0);

  const cosHAm2 = (Math.sin(_mf.rad(hmF)) - Math.sin(_mf.rad(latNZ)) * Math.sin(_mf.rad(dek2))) /
    (Math.cos(_mf.rad(latNZ)) * Math.cos(_mf.rad(dek2)));
  const ham2 = _mf.deg(Math.acos(dclamp(cosHAm2, -1.0, 1.0)));

  const awf2 = 12.0 - eqt2 - ham2 / 15.0 - kwd;
  let awfUTC2 = dmod(awf2 - 12.0, 24.0);
  if (awfUTC2 < 0) awfUTC2 += 24.0;

  return jdMidnight + awfUTC2 / 24.0;
}

// ───────────────────────────────────────────────────────────────────
// GEOMETRI: spline & poligon
// ───────────────────────────────────────────────────────────────────

/** Titik peta `[lat, lon]`. */
export type LatLon = [number, number];

/** Spline Catmull-Rom (hasil bujur di-clamp ke [−180, 180]). Kurang dari 4 titik → dikembalikan apa adanya. */
export function smoothCatmullRom(pts: LatLon[], sub = 8): LatLon[] {
  if (pts.length < 4) return pts;
  const out: LatLon[] = [];
  const n = pts.length;
  for (let i = 0; i < n - 1; i++) {
    const p0 = pts[dclamp(i - 1, 0, n - 1)]!;
    const p1 = pts[i]!;
    const p2 = pts[i + 1]!;
    const p3 = pts[dclamp(i + 2, 0, n - 1)]!;
    for (let s = 0; s < sub; s++) {
      const t = s / sub, t2 = t * t, t3 = t2 * t;
      const lat = 0.5 *
        (2 * p1[0] +
          (-p0[0] + p2[0]) * t +
          (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 +
          (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3);
      const lon = 0.5 *
        (2 * p1[1] +
          (-p0[1] + p2[1]) * t +
          (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 +
          (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3);
      out.push([lat, dclamp(lon, -180.0, 180.0)]);
    }
  }
  out.push(pts[n - 1]!);
  return out;
}

/**
 * Poligon tertutup dari tepi (semua baris lintang). `sideLon` = −180 (zona kriteria, diisi ke barat)
 * atau +180 (zona merah, ke timur). Semua baris menempel di sisi → `[]` (zona kosong).
 */
export function buildPoly(edge: LatLon[], sideLon: number): LatLon[] {
  if (edge.length === 0) return [];
  if (edge.every((e) => Math.abs(e[1] - sideLon) < 1e-6)) return [];
  const sr = smoothCatmullRom(edge);
  const poly: LatLon[] = [...sr];
  for (let i = edge.length - 1; i >= 0; i--) {
    poly.push([edge[i]![0], sideLon]);
  }
  poly.push(poly[0]!);
  return poly;
}

/** Jumlah zona per metode (Odeh 3, Yallop 4, SAAO 2, lainnya 1). */
export function jumlahZona(method: string): number {
  switch (method) {
    case "Odeh":
      return 3;
    case "Yallop":
      return 4;
    case "SAAO":
      return 2;
    default:
      return 1;
  }
}

// ───────────────────────────────────────────────────────────────────
// ENTRY POINT
// ───────────────────────────────────────────────────────────────────

/** JD ijtimak geosentris (2 iterasi ΔT) — sama dengan `PetaVisibilitasService.preHitung`. */
export function preHitungIjtimak(blnH: number, thnH: number): {jdIjtimak: number; deltaT: number} {
  const mo = new MoonFunction();
  const jd1 = mo.geocentricConjunction(blnH, thnH, 0.0, "Ijtima");
  const dT = _dt.deltaT(Math.floor(jd1) + 0.5);
  const jd2 = mo.geocentricConjunction(blnH, thnH, dT, "Ijtima");
  return {jdIjtimak: jd2, deltaT: dT};
}

/** Hasil peta visibilitas. */
export interface VisibilityResult {
  /**
   * Poligon zona `[lat, lon][]`: indeks 0..n−1 = zona kriteria (urutan ambang), indeks terakhir = zona merah.
   * Poligon kosong (`[]`) = zona tidak ada.
   */
  polygons: LatLon[][];
  /** Garis ketinggian 0..5° (sudah dihaluskan); `[]` bila < 2 titik. */
  altitudeLines: LatLon[][];
  /** Garis ghurub = 00:00 UT (hanya IR Turki/KHGT). */
  sunset00UTLine: LatLon[];
  /** Titik paling timur zona visibel (hanya IR Turki/KHGT). */
  firstVisibleCoord: {lat: number; lon: number} | null;
  info: {
    jdIjtimak: number;
    tglM: number;
    blnM: number;
    thnM: number;
    /** JD (UT) fajar Selandia Baru (hanya IR Turki/KHGT). */
    jdFajarNZ: number | null;
    ijtimakSebelumFajarNZ: boolean | null;
  };
}

/**
 * Hitung peta visibilitas hilal global (versi sinkron `computeVisibilityIsolate`).
 * Berat: dengan `akurasi` selain "Akurasi Sedang" (VSOP87/ELPMPP02) bisa butuh puluhan detik;
 * jalankan di Web Worker bila dipakai di browser.
 */
export function computeVisibility(params: VisibilityComputeParams): VisibilityResult {
  const p = {
    blnH: params.blnH,
    thnH: params.thnH,
    tbhHari: params.tbhHari,
    latStep: params.latStep ?? 3.0,
    method: params.method ?? "Odeh",
    subuhAngle: params.subuhAngle ?? -18.0,
    akurasi: params.akurasi ?? "Akurasi Sedang",
  };

  const jdIjtGeo = preHitungIjtimak(p.blnH, p.thnH).jdIjtimak;

  const jdHitung = jdIjtGeo + p.tbhHari;
  const tglM = Number.parseInt(_jd.jdkm(jdHitung, 0.0, "TGL"), 10);
  const blnM = Number.parseInt(_jd.jdkm(jdHitung, 0.0, "BLN"), 10);
  const thnM = Number.parseInt(_jd.jdkm(jdHitung, 0.0, "THN"), 10);

  const allLats: number[] = [];
  for (let lat = 65.0; lat >= -65.0; lat -= p.latStep) {
    allLats.push(lat);
  }

  const allResults = processLatBatch({
    tglM, blnM, thnM, blnH: p.blnH, thnH: p.thnH, jdIjtimakGeo: jdIjtGeo,
    method: p.method, akurasi: p.akurasi, latList: allLats,
  }).sort((a, b) => b.lat - a.lat);

  const nZones = jumlahZona(p.method);

  // Zona kriteria: baris tanpa zona → batas = −180 (kosong)
  const polygons: LatLon[][] = [];
  for (let zi = 0; zi < nZones; zi++) {
    const edge: LatLon[] = [];
    for (const row of allResults) {
      const lon = row.zones[zi] ?? null;
      edge.push([row.lat, lon ?? -180.0]);
    }
    polygons.push(buildPoly(edge, -180.0));
  }

  // Zona merah (indeks terakhir): baris tanpa merah → batas = +180 (kosong)
  {
    const edge: LatLon[] = [];
    for (const row of allResults) {
      edge.push([row.lat, row.merah ?? 180.0]);
    }
    polygons.push(buildPoly(edge, 180.0));
  }

  // Garis ketinggian
  const altitudeLines: LatLon[][] = [];
  for (let ai = 0; ai < kAltitudeLines.length; ai++) {
    const pts: LatLon[] = [];
    for (const row of allResults) {
      const lon = row.altLines[ai] ?? null;
      if (lon !== null && lon > -180.0) pts.push([row.lat, lon]);
    }
    altitudeLines.push(pts.length < 2 ? [] : smoothCatmullRom(pts, 6));
  }

  let sunset00UTLine: LatLon[] = [];
  let firstVisibleCoord: {lat: number; lon: number} | null = null;

  if (p.method === "IR Turki/KHGT") {
    const pts: LatLon[] = [];
    for (const row of allResults) {
      const lon = row.sunset00UT;
      if (lon !== null && lon >= -180.0 && lon <= 180.0) pts.push([row.lat, lon]);
    }
    sunset00UTLine = pts.length < 2 ? [] : smoothCatmullRom(pts, 6);

    let maxLon: number | null = null;
    let maxLat: number | null = null;
    for (const row of allResults) {
      const lon = row.zones[0] ?? null;
      if (lon !== null && lon > -180.0 && lon < 180.0) {
        if (maxLon === null || lon > maxLon) {
          maxLon = lon;
          maxLat = row.lat;
        }
      }
    }
    if (maxLon !== null && maxLat !== null) firstVisibleCoord = {lat: maxLat, lon: maxLon};
  }

  let jdFajarNZ: number | null = null;
  let ijtimakSebelumFajarNZ: boolean | null = null;
  if (p.method === "IR Turki/KHGT") {
    const snNZ: SunLike = p.akurasi === "Akurasi Sedang" ? new SunCalculator() : new SunFunction();
    jdFajarNZ = calcFajarNZUTC(jdIjtGeo, p.subuhAngle, snNZ);
    ijtimakSebelumFajarNZ = jdIjtGeo < jdFajarNZ;
  }

  return {
    polygons,
    altitudeLines,
    sunset00UTLine,
    firstVisibleCoord,
    info: {jdIjtimak: jdIjtGeo, tglM, blnM, thnM, jdFajarNZ, ijtimakSebelumFajarNZ},
  };
}
