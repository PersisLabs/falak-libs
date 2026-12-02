/**
 * Port rumus dari `kurva_visib_tab.dart` (aplikasi PERSIS TIMES, lib/pages/almanak_page/tabs/)
 * — diagram "Kurva Visibilitas" gaya RHI: posisi hilal saat ghurub di beberapa lokasi
 * (beda azimut vs tinggi mar'i) beserta kurva kriteria (Odeh, MABIMS, Turki, Danjon, QRNU).
 *
 * Hanya bagian komputasi; widget/painter tidak diport. Fungsi bantu painter yang murni
 * (`fromMari`, `batasZonaOdeh`, `dazPadaTinggi`) diekspor agar web dev bisa menggambar kurva sendiri.
 */
import {DynamicalTime} from "../core/astronomy/dynamical-time";
import {JulianDay} from "../core/astronomy/julian-day";
import {MoonFunction} from "../core/astronomy/moon-function";
import {SunFunction} from "../core/astronomy/sun-function";
import {MathFunction} from "../core/math/math-utils";
import {dclamp} from "./internal";

// ═══════════════════════════════════════════════════════════════════
// PARAMETER KRITERIA
// ═══════════════════════════════════════════════════════════════════
/** MABIMS-238T: tinggi mar'i 2°. */
export const kMabims238AltMari = 2.0;
/** MABIMS-238T: elongasi toposentris 3°. */
export const kMabims238Elong = 3.0;
/** MABIMS-364: tinggi mar'i 3°. */
export const kMabims364AltMari = 3.0;
/** MABIMS-364: elongasi 6,4° (T / G). */
export const kMabims364Elong = 6.4;
/** TURKI-58G: tinggi 5° (sumbu tinggi mar'i). */
export const kIstanbulAlt = 5.0;
/** TURKI-58G: elongasi geosentris 8°. */
export const kIstanbulElong = 8.0;
/** DANJON-7T: elongasi toposentris 7°. */
export const kDanjonElong = 7.0;
/** QRNU-99G: elongasi geosentris 9,9°. */
export const kQrnuElong = 9.9;
/** Refraksi ufuk baku (34′): ufuk hakiki +0,5667° di atas ufuk mar'i. */
export const kRefraksiUfuk = 0.5667;

/** Nilai bawaan diagram bila belum dihitung. */
export const KURVA_DEFAULT = {
  sunAlt: -0.8333,
  /** Tinggi mar'i pusat Matahari saat ghurub. */
  sunMari: -0.27,
  /** Paralaks tinggi Bulan (derajat). */
  delta: 0.9,
  moonSd: 0.259,
  sunSd: 0.267,
} as const;

/** Nama bulan Hijriah versi tab Kurva Visib. */
export const kKurvaMonths: readonly string[] = [
  "al-Muharram",
  "Shafar",
  "Rabiul Awwal",
  "Rabiul Akhir",
  "Jumadal Ula",
  "Jumadal Akhirah",
  "Rajab",
  "Syaban",
  "Ramadhan",
  "Syawwal",
  "Zulqadah",
  "Zulhijjah",
];

/** Definisi kurva kriteria (tanpa atribut warna/gaya). */
export interface KurvaKriteria {
  id: string;
  label: string;
  shortLabel: string;
  /** Syarat tinggi (pada sumbu tinggi mar'i); `null` = tanpa syarat tinggi. */
  altMari: number | null;
  elong: number;
  /** `true`: elongasi geosentris. */
  geoElong: boolean;
}

/** Daftar kriteria yang digambar diagram (`_kCrits`). */
export const kKurvaKriteria: readonly KurvaKriteria[] = [
  {id: "qrnu", label: "QRNU-99G (2022)", shortLabel: "QRNU-99G", altMari: null, elong: kQrnuElong, geoElong: true},
  {id: "danjon", label: "DANJON-7T (1932)", shortLabel: "DANJON-7T", altMari: null, elong: kDanjonElong, geoElong: false},
  {id: "istanbul", label: "TURKI-58G (2016)", shortLabel: "TURKI-58G", altMari: kIstanbulAlt, elong: kIstanbulElong, geoElong: true},
  {id: "m364t", label: "MABIMS-364T (2021)", shortLabel: "MABIMS-364T", altMari: kMabims364AltMari, elong: kMabims364Elong, geoElong: false},
  {
    id: "m364g",
    label: "MABIMS/PERSIS/IRNU-364G (2023)",
    shortLabel: "MABIMS/PERSIS/IRNU-364G",
    altMari: kMabims364AltMari,
    elong: kMabims364Elong,
    geoElong: true,
  },
  {id: "m238", label: "MABIMS-238T (1992)", shortLabel: "MABIMS-238T", altMari: kMabims238AltMari, elong: kMabims238Elong, geoElong: false},
];

// ═══════════════════════════════════════════════════════════════════
// RUMUS
// ═══════════════════════════════════════════════════════════════════
const _rad = (d: number): number => (d * Math.PI) / 180.0;
const _deg = (r: number): number => (r * 180.0) / Math.PI;

const _sunRef = new SunFunction();

/**
 * Tinggi hakiki → tinggi mar'i memakai refraksi library (P = 1010, T = 10 °C).
 * Di bawah −1° nilai refraksi pada −1° dipakai konstan.
 */
export function toMari(h: number): number {
  return h + _sunRef.atmosphericRefractionFromAirlessAltitude(Math.max(h, -1.0), 1010, 10);
}

/**
 * q Odeh dari tinggi hakiki Bulan `h`, beda azimut `daz`, tinggi Matahari `sunAlt` (semua derajat)
 * dan semidiameter Bulan `moonSd` (derajat). Elongasi dihitung dari segitiga bola.
 */
export function odehQ(h: number, daz: number, sunAlt: number, moonSd: number): number {
  const cosE = Math.sin(_rad(h)) * Math.sin(_rad(sunAlt)) +
    Math.cos(_rad(h)) * Math.cos(_rad(sunAlt)) * Math.cos(_rad(daz));
  const w = moonSd * (1.0 - cosE) * 60.0;
  const f = -0.1018 * w * w * w + 0.7319 * w * w - 6.3226 * w + 7.1651;
  return h - sunAlt - f;
}

/** Kebalikan `toMari` (bisection 40 langkah di [−3, 60]): tinggi mar'i → tinggi hakiki. */
export function fromMari(m: number): number {
  let lo = -3.0, hi = 60.0;
  for (let i = 0; i < 40; i++) {
    const mid = (lo + hi) / 2.0;
    if (toMari(mid) < m) {
      lo = mid;
    } else {
      hi = mid;
    }
  }
  return (lo + hi) / 2.0;
}

/**
 * Beda azimut pada tinggi hakiki `h` untuk lingkaran elongasi `elong` yang berpusat di Matahari
 * (tinggi hakiki `sunAlt`). Semua dalam bingkai tinggi hakiki.
 */
export function dazPadaTinggi(h: number, elong: number, sunAlt: number): number {
  const v = (Math.cos(_rad(elong)) - Math.sin(_rad(h)) * Math.sin(_rad(sunAlt))) /
    (Math.cos(_rad(h)) * Math.cos(_rad(sunAlt)));
  return _deg(Math.acos(dclamp(v, -1.0, 1.0)));
}

/**
 * Batas zona Odeh (tinggi hakiki) pada beda azimut `daz` untuk ambang q = `thr`.
 * `null` = tidak ada (di atas 40°).
 */
export function batasZonaOdeh(daz: number, thr: number, sunAlt: number, moonSd: number): number | null {
  const q = (h: number): number => odehQ(h, daz, sunAlt, moonSd);
  let lo = -6.0, hi = 40.0;
  if (q(lo) >= thr) return lo;
  if (q(hi) < thr) return null;
  for (let i = 0; i < 40; i++) {
    const m = (lo + hi) / 2.0;
    if (q(m) >= thr) {
      hi = m;
    } else {
      lo = m;
    }
  }
  return (lo + hi) / 2.0;
}

// ═══════════════════════════════════════════════════════════════════
// HASIL PER LOKASI
// ═══════════════════════════════════════════════════════════════════

/** Posisi hilal saat ghurub di satu lokasi (`_CityPoint`). */
export interface KurvaPoint {
  key: string;
  name: string;
  prov: string;
  /** Beda azimut Bulan − Matahari (toposentris), dinormalkan ke (−180, 180]. */
  daz: number;
  /** Tinggi hakiki (toposentris, tanpa refraksi) pusat Bulan. */
  altTopo: number;
  /** Tinggi mar'i pusat Bulan. */
  altMari: number;
  eloGeo: number;
  eloTopo: number;
  /** Tinggi hakiki pusat Matahari. */
  sunAlt: number;
  /** Tinggi mar'i pusat Matahari. */
  sunMari: number;
  moonSd: number;
  sunSd: number;
  /** Paralaks tinggi Bulan (derajat). */
  par: number;
  /** `true` bila ghurub terjadi sebelum ijtimak geosentris. */
  belum: boolean;
}

/** Memenuhi MABIMS-364G (tinggi mar'i ≥ 3° dan elongasi geosentris ≥ 6,4°, sudah ijtimak). */
export function memenuhiMabims364G(p: KurvaPoint): boolean {
  return !p.belum && p.altMari >= kMabims364AltMari && p.eloGeo >= kMabims364Elong;
}

/** Zona Odeh dari nilai q: A (≥ 5,65), B (≥ 2), C (≥ −0,96), D. */
export function zonaOdehDariQ(q: number): "A" | "B" | "C" | "D" {
  if (q >= 5.65) return "A";
  if (q >= 2.0) return "B";
  if (q >= -0.96) return "C";
  return "D";
}

/** Zona Odeh lokasi (A–D) atau `null` bila belum ijtimak. */
export function zonaOdeh(p: KurvaPoint): "A" | "B" | "C" | "D" | null {
  if (p.belum) return null;
  return zonaOdehDariQ(odehQ(p.altTopo, p.daz, p.sunAlt, p.moonSd));
}

/** Nilai acuan diagram (rata-rata lokasi). */
export interface KurvaRefs {
  sunAlt: number;
  sunMari: number;
  delta: number;
  moonSd: number;
  sunSd: number;
}

/**
 * Nilai acuan diagram (`_refsFor`): rata-rata tinggi Matahari hakiki & mar'i, semidiameter,
 * dan paralaks Bulan (hanya lokasi yang sudah ijtimak).
 */
export function refsFor(pts: KurvaPoint[]): KurvaRefs {
  if (pts.length === 0) {
    return {
      sunAlt: KURVA_DEFAULT.sunAlt,
      sunMari: KURVA_DEFAULT.sunMari,
      delta: KURVA_DEFAULT.delta,
      moonSd: KURVA_DEFAULT.moonSd,
      sunSd: KURVA_DEFAULT.sunSd,
    };
  }
  let s = 0, sm = 0, sd = 0, ssd = 0;
  for (const p of pts) {
    s += p.sunAlt;
    sm += p.sunMari;
    sd += p.moonSd;
    ssd += p.sunSd;
  }
  const ok = pts.filter((p) => !p.belum);
  let dl = 0;
  for (const p of ok) dl += p.par;
  return {
    sunAlt: s / pts.length,
    sunMari: sm / pts.length,
    delta: ok.length === 0 ? KURVA_DEFAULT.delta : dl / ok.length,
    moonSd: sd / pts.length,
    sunSd: ssd / pts.length,
  };
}

// ═══════════════════════════════════════════════════════════════════
// KOMPUTASI (versi sinkron computeKurvaVisibIsolate)
// ═══════════════════════════════════════════════════════════════════

/** Lokasi input. `elev` default 0, `tz` default 7 (WIB). */
export interface KurvaCity {
  key: string;
  name: string;
  prov: string;
  lat: number;
  lon: number;
  elev?: number | null;
  tz?: number | null;
}

/** Parameter `computeKurvaVisib`. */
export interface KurvaVisibParams {
  blnH: number;
  thnH: number;
  tbhHari: number;
  cities: KurvaCity[];
}

/** Metadata judul diagram. */
export interface KurvaMeta {
  bulan: string;
  ijtimakDate: string;
  ijtimakTime: string;
  hitungDate: string;
}

/**
 * Hitung posisi hilal saat ghurub untuk tiap lokasi. Tanggal acuan = tanggal sipil WIB
 * (ijtimak + tbhHari); tbhHari tiap lokasi disesuaikan agar tanggal sipil lokalnya sama.
 *
 * CATATAN: aslinya memanggil `HisabAwalBulanService.hitung()` hanya untuk `sunsetJD`
 * (= `jdGhurubSyams(ijtimak[ΔT=0] + tbhKota, …)`) dan `geojdIjtimak` (ijtimak dengan ΔT);
 * di sini kedua nilai itu dihitung langsung dengan rumus yang sama (jauh lebih ringan).
 * Lokasi yang melempar galat dilewati, sama seperti aslinya.
 */
export function computeKurvaVisib(p: KurvaVisibParams): {points: KurvaPoint[]; meta: KurvaMeta | null} {
  const {blnH, thnH, tbhHari} = p;

  const tz = 7.0; // tanggal sipil WIB
  const jdCalc = new JulianDay();
  const mf = new MathFunction();
  const dt = new DynamicalTime();
  const moonFn = new MoonFunction();
  const sunFn = new SunFunction();

  const approxIjt = moonFn.geocentricConjunction(blnH, thnH, 0.0, "Ijtima");
  const dT0 = dt.deltaT(Math.floor(approxIjt) + 0.5);
  const jdIjtRef = moonFn.geocentricConjunction(blnH, thnH, dT0, "Ijtima");
  const civilDay = (jd: number, zone: number): number => Math.floor(jd + tbhHari + zone / 24.0 + 0.5);
  const refDay = civilDay(jdIjtRef, tz);

  const points: KurvaPoint[] = [];
  let meta: KurvaMeta | null = null;

  for (const c of p.cities) {
    try {
      const lat = c.lat;
      const lon = c.lon;
      const elev = c.elev ?? 0.0;
      const ctz = c.tz ?? tz;
      const tbhKota = tbhHari + (refDay - civilDay(jdIjtRef, ctz));

      // = HisabAwalBulanService.hitung(...).sunsetJD / .geojdIjtimak
      const jdSunset = sunFn.jdGhurubSyams(approxIjt + tbhKota, lat, lon, elev, ctz);
      const jdIjt = jdIjtRef;

      const dT = dt.deltaT(jdSunset);
      const pres = 1010, temp = 10;

      const mTopo = moonFn.moonTopocentricAltitude(jdSunset, dT, lon, lat, elev, pres, temp, "htc");
      let mMari = moonFn.moonTopocentricAltitude(jdSunset, dT, lon, lat, elev, pres, temp, "htoc");
      const sTopo = sunFn.sunTopocentricAltitude(jdSunset, dT, lon, lat, elev, pres, temp, "htc");
      let sMari = sunFn.sunTopocentricAltitude(jdSunset, dT, lon, lat, elev, pres, temp, "htoc");
      if (!Number.isFinite(mMari) || mTopo < -1.0) mMari = mTopo;
      if (!Number.isFinite(sMari)) sMari = sTopo;

      const eloGeo = moonFn.moonSunGeocentricElongation(jdSunset, dT);
      const eloTopo = moonFn.moonSunTopocentricElongation(jdSunset, dT, lon, lat, elev);
      const par = moonFn.parallaxInTheMoonAltitude(jdSunset, dT, lon, lat, elev);

      let daz = moonFn.moonTopocentricAzimuth(jdSunset, dT, lon, lat, elev) -
        sunFn.sunTopocentricAzimuth(jdSunset, dT, lon, lat, elev);
      while (daz > 180) daz -= 360;
      while (daz < -180) daz += 360;

      const sd = moonFn.moonTopocentricSemidiameter(jdSunset, dT, lon, lat, elev);
      const sunSd = sunFn.sunTopocentricSemidiameter(jdSunset, dT, lon, lat, elev);

      points.push({
        key: c.key,
        name: c.name,
        prov: c.prov,
        daz,
        altTopo: mTopo,
        altMari: mMari,
        eloGeo,
        eloTopo,
        sunAlt: sTopo,
        sunMari: sMari,
        moonSd: sd,
        sunSd,
        par,
        belum: jdSunset < jdIjt,
      });

      if (meta === null) {
        const jdHitung = jdIjt + tbhHari;
        meta = {
          bulan: `${kKurvaMonths[blnH - 1]} ${thnH} H`,
          ijtimakDate: jdCalc.jdkm(jdIjt, tz, "THNMHYNS"),
          ijtimakTime: mf.dhhms(Number.parseFloat(jdCalc.jdkm(jdIjt, tz, "JAMDES")), {
            optResult: "HH:MM:SS",
            secDecPlaces: 0,
            posNegSign: "",
          }),
          hitungDate: jdCalc.jdkm(jdHitung, tz, "THNMHYNS"),
        };
      }
    } catch {
      // lokasi yang gagal dihitung dilewati
    }
  }

  return {points, meta};
}
