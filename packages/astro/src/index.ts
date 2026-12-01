/**
 * @persislabs/falak-astro — library hisab & rukyat.
 *
 * Perhitungan inti (posisi, hilal, gerhana, waktu shalat) adalah port dari
 * Horison/Hijriah karya MDMunir; file ini hanya memberi API publik bertipe.
 *
 * Konvensi:
 * - Lokasi (`GeoLocation`) memakai derajat, lintang utara positif, bujur TIMUR positif.
 * - `Globe` (internal perhitungan) memakai radian dengan bujur BARAT positif; buat dengan `Globe.fromLoc()`.
 * - JD = Julian Day dalam UT.
 */
import * as hijriyahJs from "./hijriyah.js";
import * as horisonJs from "./horison.js";
import * as positionJs from "./position.js";
import calcPrayer from "./prayer.js";
import * as eclipseJs from "./solar-eclipse.js";
import {dateToJD} from "./time.js";

export * from "./time.js";

/* ------------------------------------------------------------------ */
/* Lokasi & konstanta                                                  */
/* ------------------------------------------------------------------ */

/** Lokasi pengamat dalam derajat (bujur timur positif) dan ketinggian dalam meter. */
export type GeoLocation = {lat: number; lon: number; height?: number};

/** Koordinat internal perhitungan: radian, bujur BARAT positif. */
export interface Globe {
  lon: number;
  lat: number;
  height: number;
  /** Mis. `"6.921667 S, 107.606 E"`. */
  toString(): string;
  toLoc(): Required<GeoLocation>;
}

export interface GlobeStatic {
  new (lon: number, lat: number, height?: number): Globe;
  fromLoc(loc: GeoLocation): Globe;
}

export const Globe = horisonJs.Globe as unknown as GlobeStatic;

/** Derajat → radian. */
export const D2R: number = horisonJs.D2R;
/** Radian → derajat. */
export const R2D: number = horisonJs.R2D;

/** ΔT (detik) untuk tahun desimal. */
export const deltaT: (year: number) => number = horisonJs.deltaT;
/** ΔT (detik) untuk Julian Day. */
export const deltaTJD: (jd: number) => number = horisonJs.deltaTJD;
/** `[ε, Δψ, Δε]` (radian): obliquity sebenarnya, nutasi bujur, nutasi obliquity. */
export const obliquity: (jde: number) => [number, number, number] = horisonJs.obliquity as never;
/** Greenwich Sidereal Time (radian). */
export const GST: (jd: number) => number = horisonJs.GST;

/* ------------------------------------------------------------------ */
/* Waktu shalat                                                        */
/* ------------------------------------------------------------------ */

export type PrayerName =
  | "subuh"
  | "terbit"
  | "dhuha"
  | "dzuhur"
  | "ashar"
  | "maghrib"
  | "isya"
  | "tengah"
  | "pertiga";

export type PrayerConfig = {
  /** Altitude matahari waktu subuh (°), default -20. */
  alt_subuh?: number;
  /** Altitude matahari waktu isya (°), default -18. */
  alt_isya?: number;
  /** Altitude matahari waktu dhuha (°), default 4.5. */
  alt_dhuha?: number;
  /** Panjang bayangan ashar: 1 = Jumhur, 2 = Hanafi. Default 1. */
  alt_ashar?: number;
} & Partial<Record<PrayerName, number>>; // koreksi (ihtiyat) dalam menit per waktu

export type PrayerTime = {
  name: PrayerName;
  /** Julian Day (UT). */
  jd: number;
  /** Epoch milidetik (UT) — langsung bisa `new Date(time)`. */
  time: number;
};

/**
 * Waktu shalat untuk satu tanggal (kalender sipil lokasi).
 * Termasuk `tengah` (tengah malam) dan `pertiga` (sepertiga malam terakhir).
 */
export function prayerTimes(
  date: {year: number; month: number; day: number},
  location: GeoLocation,
  config: PrayerConfig = {},
): PrayerTime[] {
  return calcPrayer(date.year, date.month, date.day, location, config) as PrayerTime[];
}

/* ------------------------------------------------------------------ */
/* Hilal & kalender Hijriah                                            */
/* ------------------------------------------------------------------ */

/** g = geosentris, t = toposentris, a = apparent (refraksi), au/al = apparent piringan atas/bawah. */
export type AltMethod = "g" | "t" | "a" | "au" | "al";
export type ElongationMethod = "g" | "t";

export type CriteriaInput = {
  /** Tinggi hilal minimum (°). */
  alt?: number;
  /** Elongasi minimum (°). */
  elongation?: number;
  /** Umur bulan minimum (jam); 0 = tidak dipakai. */
  age?: number;
  method_alt?: AltMethod;
  method_elongation?: ElongationMethod;
};

export interface Criteria {
  test(info: {alt: number; elongation: number; age: number}): boolean;
}

export interface CriteriaStatic {
  new (input?: CriteriaInput): Criteria;
}

export const Criteria = hijriyahJs.Criteria as unknown as CriteriaStatic;

/** Data satu bulan Hijriah hasil hisab. */
export type HijriMonthInfo = {
  year: number;
  month: number;
  /** JD maghrib awal bulan (malam 1); tanggal 1 sipil adalah hari setelahnya. */
  jd: number;
  /** Jumlah hari bulan ini (29/30). */
  count: number;
  /** Jumlah hari bulan sebelumnya. */
  prevCount: number;
  sunSet: number;
  moonSet: number;
  /** Tinggi hilal saat maghrib (radian). */
  alt: number;
  /** Elongasi saat maghrib (radian). */
  elongation: number;
  /** Umur bulan saat maghrib (hari). */
  age: number;
  /** JD konjungsi. */
  conjunction: number;
};

export interface Hijriah {
  calcMonth(globe: Globe, year?: number, month?: number): HijriMonthInfo;
  calcCurrent(globe: Globe): HijriMonthInfo;
}

export interface HijriahStatic {
  new (criteria?: Criteria): Hijriah;
}

export const Hijriah = hijriyahJs.Hijriah as unknown as HijriahStatic;

/** Posisi benda langit hasil hisab (radian; jarak dalam km). */
export type BodyPosition = {
  lon: number;
  lat: number;
  range: number;
  ra: number;
  dec: number;
  gha: number;
  hp: number;
  sd?: number;
  alt?: number;
  az?: number;
};

export type HilalObservation = {
  /** JD matahari terbenam. */
  sunSet: number;
  /** JD bulan terbenam. */
  moonSet: number;
  sunPos: BodyPosition;
  moonPos: BodyPosition;
  /** Umur bulan (hari) saat maghrib. */
  age: number;
  /** Lama hilal di atas ufuk (hari). */
  duration: number;
  /** Tinggi hilal (radian). */
  alt: number;
  /** Elongasi (radian). */
  elongation: number;
  /** Fraksi iluminasi 0..1. */
  fraction: number;
  /** Sudut bright limb (radian). */
  limb: number;
  /** Sudut fase (radian). */
  phase: number;
};

export interface Hilal {
  /** JD konjungsi (VSOP87 + ELP). */
  conjunction: number;
  /** JD konjungsi menurut algoritma Meeus. */
  meeusConjunction: number;
  /** JD konjungsi ekuator (asensio rekta sama). */
  equatorConjunction: number;
  /** Data hilal saat maghrib di `globe`, `day` hari relatif terhadap hari konjungsi. */
  calc(globe: Globe, day?: number, method?: {alt?: AltMethod; elongation?: ElongationMethod}): HilalObservation;
  info(): {conjunction: number; meeusConjunction: number; equatorConjunction: number; deltaT: number; T0: number};
  /** Koefisien polinomial untuk shader peta hilal. */
  fragment(day?: number): Record<string, number | number[]>;
}

export interface HilalStatic {
  new (year: number, month: number): Hilal;
  /** Sama seperti `new Hilal(y, m)` tetapi di-cache. */
  create(year: number, month: number): Hilal;
}

export const Hilal = hijriyahJs.Hilal as unknown as HilalStatic;

/** Nama bulan Hijriah (Latin), `id` 1..12. */
export const MONTHS: {id: number; name: string}[] = hijriyahJs.MONTHS;

/** Perkiraan bulan Hijriah saat ini `[tahun, bulan, hari]` (berbasis konjungsi rata-rata). */
export const currentMonth: () => [number, number, number] = hijriyahJs.currentMonth as never;

export type MoonPhaseRow = {
  /** Tahun Hijriah. */
  y: number;
  /** Bulan Hijriah 1..12. */
  m: number;
  deltaT: number;
  /** JDE `[konjungsi, kuarter pertama, purnama, kuarter ketiga]` (kurangi deltaT/86400 untuk UT). */
  phases: [number, number, number, number];
};

/** Empat fase bulan untuk setiap bulan dalam satu tahun Hijriah. */
export const moonPhases: (hijriYear: number) => MoonPhaseRow[] = hijriyahJs.moonPhases as never;

export type HijriDate = {year: number; month: number; day: number; monthName: string};

/**
 * Tanggal Hijriah untuk tanggal sipil `date` di lokasi tertentu.
 *
 * Tanggal mengikuti kalender sipil (pergantian hari tengah malam waktu lokal),
 * seperti kalender Hijriah pada umumnya.
 *
 * @param utcOffsetMinutes offset zona waktu lokasi, mis. 420 untuk WIB.
 */
export function hijriDate(
  date: Date,
  location: GeoLocation,
  criteria: CriteriaInput = {},
  utcOffsetMinutes = 420,
): HijriDate {
  const offsetDays = utcOffsetMinutes / 1440;
  const globe = Globe.fromLoc(location);
  const target = Math.floor(dateToJD(date) + 0.5 + offsetDays);
  const h = new Hijriah(new Criteria(criteria));

  // Mulai dari perkiraan bulan, lalu geser sampai target berada di dalamnya.
  let [y, m] = currentMonthOf(dateToJD(date));
  for (let i = 0; i < 4; i++) {
    const info = h.calcMonth(globe, y, m);
    // info.jd = maghrib awal bulan; tanggal 1 sipil adalah hari setelahnya.
    const start = Math.floor(info.jd + 0.5 + offsetDays);
    const day = target - start;
    if (day < 1) {
      [y, m] = m === 1 ? [y - 1, 12] : [y, m - 1];
    } else if (day > info.count) {
      [y, m] = m === 12 ? [y + 1, 1] : [y, m + 1];
    } else {
      return {year: y, month: m, day, monthName: MONTHS[m - 1]!.name};
    }
  }
  throw new Error("Gagal menentukan tanggal Hijriah.");
}

/** Perkiraan [tahun, bulan] Hijriah untuk JD tertentu (lunasi rata-rata). */
function currentMonthOf(jd: number): [number, number] {
  const k = Math.floor((jd - 1948439.5) / 29.530588853);
  return [Math.floor(k / 12) + 1, (k % 12) + 1];
}

/* ------------------------------------------------------------------ */
/* Posisi matahari & bulan                                             */
/* ------------------------------------------------------------------ */

export type PositionMethod = {alt?: AltMethod; elongation?: ElongationMethod};

export type EphemerisRow = BodyPosition & {
  jd: number;
  gst: number;
  deltaT: number;
  /** Obliquity (radian). */
  "ε": number;
  /** Hanya untuk bulan. */
  elongation?: number;
  fraction?: number;
  phase?: number;
};

export interface Polynom {
  T0: number;
  /** Koefisien polinomial per besaran (L, B, R, Ra, Dec, GHA), t = JD - T0. */
  POLYNOM: Record<"L" | "B" | "R" | "Ra" | "Dec" | "GHA", number[]>;
  /** Error maksimum polinomial terhadap teori asli. */
  err(): Record<"lon" | "lat" | "range" | "ra" | "dec" | "gha", number>;
}

export interface Body {
  calc(jd: number, globe?: Globe, method?: PositionMethod): EphemerisRow;
  list(jd0: number, jd1: number, interval: number, globe?: Globe, method?: PositionMethod): EphemerisRow[];
  polynom(T0: number, begin: number, end: number, orde?: number): Polynom;
}

export interface SolarStatic {
  /** @param vsop true = VSOP87 penuh, false = rumus sederhana. */
  new (vsop?: boolean, orde?: number): Body;
}

export interface MoonStatic {
  /** @param elp true = ELP/MPP02, false = Meeus. */
  new (elp?: boolean, orde?: number): Body;
}

export const Solar = positionJs.Solar as unknown as SolarStatic;
export const Moon = positionJs.Moon as unknown as MoonStatic;

/** Bulan dengan data elongasi/fraksi/fase (butuh posisi matahari). */
export function createMoon(): Body {
  const moon = new Moon();
  (moon as unknown as {solar: Body}).solar = new Solar();
  return moon;
}

/* ------------------------------------------------------------------ */
/* Gerhana matahari                                                    */
/* ------------------------------------------------------------------ */

/** 1 Partial, 2 Annular, 3 Annular Total (hibrida), 6 Total. */
export type EclipseType = number;

export const ECLIPSE_TYPES = ["None", "Partial", "Annular", "Annular Total", "Penumbral", "Umbral", "Total"];

/** Elemen Besselian (koefisien polinomial, t dalam jam dari T0). */
export type EclipseInfo = {
  k: number;
  type: EclipseType;
  /** Tanggal puncak (UT), `YYYY-MM-DD`. */
  date: string;
  deltaT: number;
  T0: number;
  JDE0: number;
  GST0: number;
  jdeMax: number;
  /** Gamma. */
  distance: number;
  tanF1: number;
  tanF2: number;
  /** Awal & akhir gerhana (jam dari T0). */
  p1: number;
  p4: number;
  tMax: number;
  x: number[];
  y: number[];
  "μ": number[];
  d: number[];
  l1: number[];
  l2: number[];
  sun: {ra: number[]; dec: number[]; range: number[]};
  moon: {ra: number[]; dec: number[]; range: number[]};
};

/** Elemen Besselian pada waktu t (jam dari T0). */
export type Bessel = {
  jde: number;
  gst: number;
  x: number;
  y: number;
  "μ": number;
  d: number;
  l1: number;
  l2: number;
  tanF1: number;
  tanF2: number;
};

export interface Eclipse {
  isValid(): boolean;
  info(): EclipseInfo;
  calc(t: number): Bessel;
}

export interface EclipseStatic {
  /** @param date tanggal `YYYY-MM-DD` atau tahun desimal. */
  new (date: string | number): Eclipse;
}

export const Eclipse = eclipseJs.Eclipse as unknown as EclipseStatic;

/** Daftar gerhana matahari dalam satu dekade. */
export function solarEclipsesInDecade(year: number): EclipseInfo[] {
  const decade = new eclipseJs.EclipseDecade(year) as unknown as {rows: Eclipse[]};
  return decade.rows.map((e) => e.info());
}
