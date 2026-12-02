/**
 * Port `kastner_calculator.dart` (aplikasi PERSIS TIMES, lib/pages/almanak_page/services/)
 * — Visibilitas Hilal Model Kastner (port Form32 VB.NET), dengan koreksi optik Schaefer
 * untuk binokular/teleskop. Dm > 0 berarti hilal lebih terang dari ambang kontras.
 */
import {DynamicalTime} from "../core/astronomy/dynamical-time";
import {JulianDay} from "../core/astronomy/julian-day";
import {MoonFunction} from "../core/astronomy/moon-function";
import {SunFunction} from "../core/astronomy/sun-function";
import {MathFunction} from "../core/math/math-utils";
import {StateError} from "./internal";

// ============================================================================
// MODEL
// ============================================================================

/** Mode pengamatan. */
export enum KastnerMode {
  kasatMata = "kasatMata",
  binokular = "binokular",
  teleskop = "teleskop",
}

/** Label tampilan mode (`KastnerModeX.label`). */
export function kastnerModeLabel(mode: KastnerMode): string {
  switch (mode) {
    case KastnerMode.kasatMata:
      return "Kasat Mata";
    case KastnerMode.binokular:
      return "Binokular";
    case KastnerMode.teleskop:
      return "Teleskop";
  }
}

/** Nama bulan Hijriah (ejaan kanonik library). */
export const kBulanHijri: readonly string[] = [
  "Al-Muharram",
  "Shafar",
  "Rabiul Awwal",
  "Rabiul Akhir",
  "Jumadal Ula",
  "Jumadal Akhirah",
  "Rajab",
  "Syaban",
  "Ramadhan",
  "Syawal",
  "Zulqadah",
  "Zulhijjah",
];

const _pow = (a: number, b: number): number => Math.pow(a, b);
const _log10 = (x: number): number => Math.log(x) / Math.LN10;
const _rad = (deg: number): number => (deg * Math.PI) / 180.0;

/**
 * Faktor koreksi optik (VB: fkl* untuk langit latar, fkh* untuk hilal).
 * Urutan di Form33: n, t, Ds/D, usia, D, M, (θs hanya untuk hilal).
 */
export class KastnerOptics {
  /** Jumlah permukaan optik. */
  readonly n: number;
  /** Faktor transmisi per permukaan. */
  readonly t: number;
  /** Rasio obstruksi sekunder Ds/D. */
  readonly dsD: number;
  /** Usia pengamat (tahun). */
  readonly usia: number;
  /** Diameter objektif (mm). */
  readonly d: number;
  /** Perbesaran. */
  readonly m: number;
  /** Seeing (detik busur), dipakai untuk Fr hilal. */
  readonly thetaS: number;

  constructor({
    n = 6,
    t = 0.95,
    dsD = 0,
    usia = 23,
    d = 66,
    m = 50,
    thetaS = 3,
  }: {n?: number; t?: number; dsD?: number; usia?: number; d?: number; m?: number; thetaS?: number} = {}) {
    this.n = n;
    this.t = t;
    this.dsD = dsD;
    this.usia = usia;
    this.d = d;
    this.m = m;
    this.thetaS = thetaS;
  }

  get ft(): number {
    return 1 / (_pow(this.t, this.n) * (1 - this.dsD * this.dsD));
  }

  /** Diameter pupil mata (mm) menurut usia. */
  get de(): number {
    return 7 * Math.exp(-0.5 * _pow(this.usia / 100, 2));
  }

  /** Diameter exit pupil. */
  get dm(): number {
    return this.d / this.m;
  }

  get fp(): number {
    return this.de < this.dm ? _pow(this.d / (this.m * this.de), 2) : 1.0;
  }

  get fa(): number {
    return _pow(this.de / this.d, 2);
  }

  get fm(): number {
    return this.m * this.m;
  }

  get fr(): number {
    const x = 2 * this.m * this.thetaS;
    return x > 900 ? Math.sqrt(x / 900) : 1.0;
  }
}

/** Lokasi pengamat. `lon` timur positif, `lat` utara positif (derajat desimal). `name` format VB "NEGARA Kota". */
export class KastnerObserver {
  readonly name: string;
  readonly lat: number;
  readonly lon: number;
  readonly elev: number;
  readonly tz: number;
  readonly temp: number;
  readonly pres: number;

  constructor({
    name,
    lat,
    lon,
    elev = 0,
    tz = 7,
    temp = 10,
    pres = 1010,
  }: {name: string; lat: number; lon: number; elev?: number; tz?: number; temp?: number; pres?: number}) {
    this.name = name;
    this.lat = lat;
    this.lon = lon;
    this.elev = elev;
    this.tz = tz;
    this.temp = temp;
    this.pres = pres;
  }
}

/** Input perhitungan Kastner. */
export interface KastnerInput {
  /** Bulan Hijriah 1..12. */
  blnH: number;
  thnH: number;
  /** Tambahan hari dari ijtimak. */
  tambahHari: number;
  /** Jumlah menit setelah ghurub yang disimulasikan. */
  jumlahMenit: number;
  mode: KastnerMode;
  obs: KastnerObserver;
  /** Optik untuk langit latar (VB: fkl*). */
  sky: KastnerOptics;
  /** Optik untuk hilal (VB: fkh*). */
  hilal: KastnerOptics;
}

/** Hasil perhitungan Kastner. */
export class KastnerResult {
  readonly mode: KastnerMode;
  readonly namaBulan: string;
  readonly thnH: number;
  /** Judul lokasi (sebelum tanggal). */
  readonly lokasi: string;
  readonly masehi: string;
  readonly sunsetStr: string;
  /** Menit sejak ghurub (sumbu x). */
  readonly menit: number[];
  /** Dm: `dm[0]` k = 0,2 (bersih); `dm[1]` k = 0,4 (moderat); `dm[2]` k = 0,6 (kotor). */
  readonly dm: number[][];
  /** Menit akhir senja sipil / nautikal / astronomis (−1 = tidak tercapai). */
  readonly twSipil: number;
  readonly twNaut: number;
  readonly twAstro: number;
  /** Jam pertama Dm ≥ ambang (per k), `-` bila tidak ada. */
  readonly firstStr: string[];
  /** Jam Dm maksimum (per k), `-` bila Dm maks < 0. */
  readonly maxStr: string[];

  constructor(o: {
    mode: KastnerMode;
    namaBulan: string;
    thnH: number;
    lokasi: string;
    masehi: string;
    sunsetStr: string;
    menit: number[];
    dm: number[][];
    twSipil: number;
    twNaut: number;
    twAstro: number;
    firstStr: string[];
    maxStr: string[];
  }) {
    this.mode = o.mode;
    this.namaBulan = o.namaBulan;
    this.thnH = o.thnH;
    this.lokasi = o.lokasi;
    this.masehi = o.masehi;
    this.sunsetStr = o.sunsetStr;
    this.menit = o.menit;
    this.dm = o.dm;
    this.twSipil = o.twSipil;
    this.twNaut = o.twNaut;
    this.twAstro = o.twAstro;
    this.firstStr = o.firstStr;
    this.maxStr = o.maxStr;
  }

  /** CSV `Menit,Dm_Bersih,Dm_Moderat,Dm_Kotor` (8 desimal). */
  toCsv(): string {
    let sb = "Menit,Dm_Bersih,Dm_Moderat,Dm_Kotor\n";
    for (let i = 0; i < this.menit.length; i++) {
      sb += `${this.menit[i]},${this.dm[0]![i]!.toFixed(8)},${this.dm[1]![i]!.toFixed(8)},${this.dm[2]![i]!.toFixed(8)}\n`;
    }
    return sb;
  }
}

// ============================================================================
// GabungkanKata (port dari VB)
// ============================================================================

/** Port persis VB GabungkanKata: "INDONESIA Bandung" → "BANDUNG, INDONESIA". */
export function gabungkanKata(kalimat: string): string {
  const kata = kalimat.split(" ");
  switch (kata.length) {
    case 2:
      return `${kata[1]!.toUpperCase()}, ${kata[0]}`;
    case 3:
      return `${kata[1]!.toUpperCase()} ${kata[2]}, ${kata[0]}`;
    case 4:
      return `${kata[1]!.toUpperCase()} ${kata[2]} ${kata[3]}, ${kata[0]}`;
    default:
      return "Format kalimat tidak didukung.";
  }
}

/** Judul grafik: pakai `gabungkanKata`, tetapi bila format tidak didukung tampilkan nama aslinya. */
export function lokasiUntukJudul(raw: string): string {
  let out = raw.trim();
  if (!out.includes(",")) {
    const r = gabungkanKata(out);
    if (r !== "Format kalimat tidak didukung.") out = r;
  }
  out = out.replace(/\b(KECAMATAN|KELURAHAN|DESA|KABUPATEN|KOTA)\b\s*/gi, "");
  return out
    .replace(/\s*,(\s*,)+/g, ",")
    .replace(/\s{2,}/g, " ")
    .replace(/^[,\s]+|[,\s]+$/g, "")
    .trim();
}

// ============================================================================
// KALKULATOR
// ============================================================================

/** Ambang "hilal pertama terlihat" (VB memakai Dm ≥ 1). */
export const KASTNER_AMBANG_DM = 1.0;

/**
 * Hitung kurva Dm Kastner per menit sejak ghurub.
 * Melempar `StateError` bila Matahari tidak terbenam pada tanggal/lokasi itu.
 */
export function hitungKastner(inp: KastnerInput): KastnerResult {
  const obs = inp.obs;
  const lat = obs.lat, lon = obs.lon, elev = obs.elev;
  const pres = obs.pres, temp = obs.temp;

  const mo = new MoonFunction();
  const sn = new SunFunction();
  const dt = new DynamicalTime();
  const jdc = new JulianDay();
  const mf = new MathFunction();

  const hhmmss = (jam: number): string => mf.dhhms(jam, {optResult: "HH:MM:SS", secDecPlaces: 0});

  // Ijtimak geosentris & ghurub (urutan sama dengan VB)
  const jdNM = mo.geocentricConjunction(inp.blnH, inp.thnH, 0.0, "Ijtima");
  const dltT = dt.deltaT(Math.floor(jdNM) + 0.5);
  const jdNM2 = mo.geocentricConjunction(inp.blnH, inp.thnH, dltT, "Ijtima");
  const jdGS = sn.jdGhurubSyams(jdNM2 + inp.tambahHari, lat, lon, elev, obs.tz);
  if (jdGS === 0.0) {
    throw new StateError("Matahari tidak terbenam pada tanggal/lokasi ini.");
  }
  const jamGrb = Number.parseFloat(jdc.jdkm(jdGS, obs.tz, "JAMDES"));
  const masehi = jdc.jdkm(jdGS, obs.tz, "THNMHYNS");

  // Fb: teleskop = √2, binokular = 2 (saling meniadakan di Dm).
  const fb = inp.mode === KastnerMode.binokular ? 2.0 : Math.SQRT2;

  const stepHari = 1 / 1440; // 1 menit
  let jd = jdGS;

  let twSipil = -1, twNaut = -1, twAstro = -1;
  const firstMin = [-1, -1, -1];
  const maxMin = [-1, -1, -1];
  const maxDm = [-Number.MAX_VALUE, -Number.MAX_VALUE, -Number.MAX_VALUE];
  const turun = [false, false, false];
  let found90 = false;

  const menit: number[] = [];
  const dmList: number[][] = [[], [], []];

  for (let i = 0; i <= inp.jumlahMenit; i++) {
    // CATATAN: opsi altitude 'htac' tidak dikenal library → diam-diam jatuh ke 'htc' (tanpa refraksi).
    const altM = mo.moonTopocentricAltitude(jd, dltT, lon, lat, elev, pres, temp, "htac");
    const mz = 90 - altM;
    const sunAltV = sn.sunTopocentricAltitude(jd, dltT, lon, lat, elev, pres, temp, "htac");
    const sunDep = -1 * sunAltV;
    const relAzm = Math.abs(
      mo.moonTopocentricAzimuth(jd, dltT, lon, lat, elev) - sn.sunTopocentricAzimuth(jd, dltT, lon, lat, elev),
    );

    // Kecerahan langit latar: interpolasi Log L pada z = 90 dan z = 30
    const logLAt = (z: number): number =>
      -1 * (7.5e-5 * z + 5.05e-3) * relAzm + (3.67e-4 * z - 0.458) * sunDep + 9.17e-3 * z + 3.525;
    const logL1 = logLAt(90);
    const logL2 = logLAt(30);
    const logLP = ((mz - 60) / 30) * logL1 + ((90 - mz) / 30) * logL2;
    const ls = 290 * _pow(10, logLP + 2.5);

    // Kecerahan Bulan di luar atmosfer
    const mpa = mo.moonTopocentricPhaseAngle(jd, dltT, lon, lat, elev);
    const elTp = mo.moonSunTopocentricElongation(jd, dltT, lon, lat, elev);
    const mvisM = -12.73 + 1.49 * Math.abs(_rad(mpa)) + 0.043 * _pow(_rad(mpa), 4);
    const sdm = mo.moonTopocentricSemidiameter(jd, dltT, lon, lat, elev);
    // VB & workbook memakai 22/7 (bukan π); dipertahankan.
    const acDeg = 0.5 * (22 / 7) * (sdm * sdm) * (1 + Math.cos(_rad(180 - elTp)));
    const lMoon = (1 / acDeg) * _pow(2.51, 10 - mvisM);

    // Massa udara
    const first = Math.cos(_rad(mz));
    const second = 0.025 * Math.exp(-11 * Math.cos(_rad(mz)));
    const xRaw = 1 / (first + second);
    const xFinal = xRaw < 0 ? NaN : xRaw;

    // Akhir senja
    const sunDepth = -sunDep;
    if (twSipil === -1 && sunDepth <= -6) twSipil = i;
    if (twNaut === -1 && sunDepth <= -12) twNaut = i;
    if (twAstro === -1 && sunDepth <= -18) twAstro = i;

    // Redaman atmosfer: k = 0,2 / 0,4 / 0,6
    const lMoon2 = [lMoon * Math.exp(-0.2 * xFinal), lMoon * Math.exp(-0.4 * xFinal), lMoon * Math.exp(-0.6 * xFinal)];

    const la1 = 290 + 105 * Math.exp(-_pow(90 - mz, 2) / 1600.0);

    const dm = [NaN, NaN, NaN];
    if (inp.mode === KastnerMode.kasatMata) {
      for (let k = 0; k < 3; k++) {
        dm[k] = 2.5 * _log10(lMoon2[k]! / (ls + la1));
      }
    } else {
      // Binokular / Teleskop (Schaefer): langit latar memakai Fp — sesuai workbook.
      const sky = inp.sky, hil = inp.hilal;
      const logT2 = (ls + la1) / (fb * sky.ft * sky.fp * sky.fa * sky.fm);
      const divH = fb * hil.ft * hil.fp * hil.fa * hil.fr;
      for (let k = 0; k < 3; k++) {
        dm[k] = 2.5 * _log10(lMoon2[k]! / divH / logT2);
      }
    }

    // Deteksi penurunan setelah puncak → hentikan jika naik lagi
    for (let k = 0; k < 3; k++) {
      if (dm[k]! < maxDm[k]! - 0.1) turun[k] = true;
    }
    let stop = false;
    for (let k = 0; k < 3; k++) {
      if (turun[k] && dm[k]! > maxDm[k]!) stop = true;
    }
    if (stop) break;

    // Simpan titik sampai ada Dm ≤ −90
    if (!found90 && dm.every((v) => Number.isFinite(v))) {
      if (dm.some((v) => v <= -90)) {
        found90 = true;
      } else {
        menit.push(i);
        for (let k = 0; k < 3; k++) dmList[k]!.push(dm[k]!);
      }
    }

    // Jam pertama terlihat & puncak
    for (let k = 0; k < 3; k++) {
      if (firstMin[k]! < 0 && dm[k]! >= KASTNER_AMBANG_DM) firstMin[k] = i;
    }
    for (let k = 0; k < 3; k++) {
      if (dm[k]! > maxDm[k]!) {
        maxDm[k] = dm[k]!;
        maxMin[k] = i;
      }
    }

    jd += stepHari;
  }

  const jam = (m: number): string => hhmmss(jamGrb + m / 60);

  return new KastnerResult({
    mode: inp.mode,
    namaBulan: kBulanHijri[inp.blnH - 1]!,
    thnH: inp.thnH,
    lokasi: lokasiUntukJudul(obs.name),
    masehi,
    sunsetStr: hhmmss(jamGrb),
    menit,
    dm: dmList,
    twSipil,
    twNaut,
    twAstro,
    firstStr: [0, 1, 2].map((k) => (firstMin[k]! >= 0 ? jam(firstMin[k]!) : "-")),
    maxStr: [0, 1, 2].map((k) => (maxDm[k]! >= 0 && maxMin[k]! >= 0 ? jam(maxMin[k]!) : "-")),
  });
}

/** Alias kompatibel dengan nama Dart `KastnerCalculator.hitung` / `kastnerRun`. */
export const KastnerCalculator = {ambangDm: KASTNER_AMBANG_DM, hitung: hitungKastner} as const;
