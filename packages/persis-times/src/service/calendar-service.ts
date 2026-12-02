import {DynamicalTime} from "../core/astronomy/dynamical-time";
import {JulianDay} from "../core/astronomy/julian-day";
import {MoonDistance} from "../core/astronomy/moon-distance";
import {MoonFunction} from "../core/astronomy/moon-function";
import {MoonLatitude} from "../core/astronomy/moon-latitude";
import {MoonLongitude} from "../core/astronomy/moon-longitude";
import {SunFunction} from "../core/astronomy/sun-function";
import {MathFunction} from "../core/math/math-utils";

/** Port `Lokasi` (calendar_service.dart): titik acuan hisab MABIMS. */
export class Lokasi {
  readonly gLat: number;
  readonly gLon: number;
  readonly tmZn: number;

  constructor(gLat: number, gLon: number, tmZn: number) {
    this.gLat = gLat;
    this.gLon = gLon;
    this.tmZn = tmZn;
  }
}

/** Port `Lokasi2` (calendar_service.dart): titik acuan hisab Turki/KHGT. */
export class Lokasi2 {
  readonly gLat: number;
  readonly gLon: number;
  readonly tmZn: number;

  constructor(gLat: number, gLon: number, tmZn: number) {
    this.gLat = gLat;
    this.gLon = gLon;
    this.tmZn = tmZn;
  }
}

/**
 * Port `CalendarService` (persis_times/lib/src/service/calendar_service.dart).
 *
 * `abq*` mengembalikan JD (pukul 00 lokal → dibulatkan ke atas) awal bulan Hijriah;
 * `serviceKalenderHijriah*` mengonversi tanggal Masehi → string
 * `"<Hari, tgl Bulan tahun> M | <tgl> <Bulan Hijriah> <tahun> H"`.
 */
export class CalendarService {
  readonly julDay = new JulianDay();
  readonly dyTme = new DynamicalTime();
  readonly sn = new SunFunction();
  readonly mf = new MathFunction();
  readonly ml = new MoonLongitude();
  readonly mb = new MoonLatitude();
  readonly md = new MoonDistance();
  readonly mo = new MoonFunction();

  /** Hisab awal bulan Hijriah menurut MABIMS (tinggi ≥ 3°, elongasi ≥ 6,4°) di 6 titik Indonesia. */
  abqMabims(blnH: number, thnH: number): number {
    const lokasi = [
      // A. Empat titik paling barat (utara–selatan)
      new Lokasi(5 + 54 / 60 + 26.32 / 3600, 95 + 13 / 60 + 1.01 / 3600, 7), // 1. Sabang, Banda Aceh
      new Lokasi(-(5 + 22 / 60 + 28.8 / 3600), 102 + 13 / 60 + 54.86 / 3600, 7), // 2. Enggano, Bengkulu Utara
      new Lokasi(4 + 47 / 60 + 45.14 / 3600, 108 + 1 / 60 + 16.46 / 3600, 7), // 3. Natuna, Kepulauan Riau
      new Lokasi(-(7 + 4 / 60 + 26.1 / 3600), 106 + 31 / 60 + 53.71 / 3600, 7), // 4. Cibeas, Jawa Barat
      // B. Poros tengah (selatan–utara)
      new Lokasi(-(8 + 50 / 60 + 59.7 / 3600), 115 + 9 / 60 + 41.73 / 3600, 8), // 5. Pecatu, Bali
      new Lokasi(4 + 9 / 60 + 9.62 / 3600, 117 + 42 / 60 + 3.47 / 3600, 8), // 6. Sebatik, Kalimantan Utara
    ];

    // Dart membuat instance lokal baru (membayangi field); hasilnya sama.
    const sn = new SunFunction();
    const mo = new MoonFunction();

    const jdNM = mo.geocentricConjunction(blnH, thnH, 0.0, "Ijtimak");
    const delT = this.dyTme.deltaT(jdNM);
    const jdNM2 = mo.geocentricConjunction(blnH, thnH, delT, "Ijtimak");

    let irMabims = 2; // default, diganti bila syarat terpenuhi
    let jdGSBase = sn.jdGhurubSyams(jdNM2, lokasi[0]!.gLat, lokasi[0]!.gLon, 10.0, lokasi[0]!.tmZn);
    let tmZnBase = lokasi[0]!.tmZn;

    for (const loc of lokasi) {
      const jdGS = sn.jdGhurubSyams(jdNM2, loc.gLat, loc.gLon, 10.0, loc.tmZn);
      const tHlal00 = mo.moonTopocentricAltitude(jdGS, delT, loc.gLon, loc.gLat, 10.0, 1010.0, 10.0, "htoc");
      const elong00 = mo.moonSunGeocentricElongation(jdGS, delT);

      if (elong00 >= 6.4 && tHlal00 >= 3) {
        irMabims = 1;
        jdGSBase = jdGS; // pakai ghurub lokasi yang memenuhi syarat
        tmZnBase = loc.tmZn;
        break;
      }
    }

    const jdAbqMabims = this.mf.floor(jdGSBase + 0.5 + tmZnBase / 24.0) - 0.5 + tmZnBase / 24.0 + irMabims;

    return Math.ceil(jdAbqMabims);
  }

  /** Hisab awal bulan Hijriah menurut Wujudul Hilal (Yogyakarta). */
  abqWujudulHilal(blnH: number, thnH: number): number {
    const gLon = 110 + 21 / 60;
    const gLat = -(7 + 48 / 60);
    const tmZn = 7;
    const elev = 30;

    const jdNM = this.mo.geocentricConjunction(blnH, thnH, 0.0, "Ijtimak");
    const delT = this.dyTme.deltaT(jdNM);
    const jdNM2 = this.mo.geocentricConjunction(blnH, thnH, delT, "Ijtimak");

    const jdGS = this.sn.jdGhurubSyams(jdNM2, gLat, gLon, elev, tmZn);
    // CATATAN: ghurub memakai elev 30 m, tetapi tinggi hilal memakai elev 10 m (sesuai Dart).
    const tHlal00 = this.mo.moonTopocentricAltitude(jdGS, delT, gLon, gLat, 10.0, 1010.0, 10.0, "htou");

    let wh = 2;

    if (tHlal00 > 0 && jdNM2 < jdGS) {
      wh = 1;
    }

    const jdAbqWH = this.mf.floor(jdGS + 0.5 + tmZn / 24.0) - 0.5 + tmZn / 24.0 + wh;

    return Math.ceil(jdAbqWH);
  }

  /** Hisab awal bulan Hijriah menurut kalender Ummul Qura (Makkah: Bulan terbenam setelah Matahari). */
  abqUmmulQura(blnH: number, thnH: number): number {
    const gLon = 39 + 49 / 60 + 34.27 / 3600;
    const gLat = 21 + 25 / 60 + 21.02 / 3600;
    const tmZn = 3;
    const elev = 304;

    const jdNM = this.mo.geocentricConjunction(blnH, thnH, 0.0, "Ijtimak");
    const delT = this.dyTme.deltaT(jdNM);
    const jdNM2 = this.mo.geocentricConjunction(blnH, thnH, delT, "Ijtimak");
    const jdGS = this.sn.jdGhurubSyams(jdNM2, gLat, gLon, elev, tmZn);

    const tglM = Number.parseInt(this.julDay.jdkm(jdGS, tmZn, "TGLM"), 10); // tanggal LCT
    const blnM = Number.parseInt(this.julDay.jdkm(jdGS, tmZn, "BLNM"), 10); // bulan LCT
    const thnM = Number.parseInt(this.julDay.jdkm(jdGS, tmZn, "THNM"), 10); // tahun LCT

    const moonSet = this.mo.moonTransitRiseSet(tglM, blnM, thnM, gLon, gLat, elev, tmZn, "SET", 2);

    const sunSet = Number.parseFloat(this.julDay.jdkm(jdGS, tmZn, "JAMDES"));

    // CATATAN: bila Bulan tidak terbenam, moonTransitRiseSet = 0 → dianggap "terbenam sebelum Matahari".
    const uQ = moonSet > sunSet && jdNM2 < jdGS ? 1 : 2;

    const jdAbqUQ = this.mf.floor(jdGS + 0.5 + tmZn / 24.0) - 0.5 + tmZn / 24.0 + uQ;

    return Math.ceil(jdAbqUQ);
  }

  /** Hisab awal bulan Hijriah menurut Turki/KHGT (tinggi ≥ 5°, elongasi ≥ 8° sebelum 00 UT). */
  abqTurki(blnH: number, thnH: number): number {
    const lokasi = [
      new Lokasi2(65, -166.7, -9),
      new Lokasi2(54.47, -164.91, -9),
      new Lokasi2(60, -139.6304, -9),
      new Lokasi2(55.9182, -133.8442, -8),
      new Lokasi2(50, -127.45, -8),
      new Lokasi2(47, -124.21, -8),
      new Lokasi2(34, -118.92, -8),
      new Lokasi2(33, -117.33, -8),
      new Lokasi2(20, -105.5555, -6),
      new Lokasi2(14, -91.557, -6),
      new Lokasi2(13, -87.62, -6),
      new Lokasi2(9, -83.65, -6),
      new Lokasi2(7.25, -80.9333, -5),
      new Lokasi2(7, -77.692, -5),
      new Lokasi2(3, -77.674, -5),
      new Lokasi2(0, -80.1, -5),
      new Lokasi2(-3, -79.83, -5),
      new Lokasi2(-8, -79.235, -5),
      new Lokasi2(-16, -74.0254, -4),
      new Lokasi2(-24, -70.5235, -4),
      new Lokasi2(-32, -71.5397, -4),
      new Lokasi2(-40, -73.726, -4),
      new Lokasi2(-44, -73.2683, -3),
      new Lokasi2(-49, -75.6755, -3),
      new Lokasi2(-55.9385, -67.2877, -3),
    ];

    // 1. Ijtimak
    const jdNM = this.mo.geocentricConjunction(blnH, thnH, 0.0, "Ijtimak"); // UT
    const dT = this.dyTme.deltaT(jdNM);
    const jdNM2 = this.mo.geocentricConjunction(blnH, thnH, dT, "Ijtimak"); // UT + ΔT

    // 2. Batas 00 UT hari berikutnya
    const jd0UTNextDay = Math.floor(jdNM2 + 0.5) - 0.5 + 1.0;

    // 3. Loop lokasi
    let irTurki = 2;
    let isBefore00UT = false;
    let isAfter00UT = false;

    for (const loc of lokasi) {
      // CATATAN: ghurub dihitung dari jdNM (tanpa ΔT), bukan jdNM2 — sesuai Dart.
      const jdGS = this.sn.jdGhurubSyams2(jdNM, loc.gLat, loc.gLon, 0, loc.tmZn);
      const tHlal = this.mo.moonGeocentricAltitude(jdGS, dT, loc.gLon, loc.gLat);
      const elong = this.mo.moonSunGeocentricElongation(jdGS, dT);

      if (elong >= 8 && tHlal >= 5) {
        if (jdGS < jd0UTNextDay) {
          // Terpenuhi sebelum 00 UT → langsung keluar
          isBefore00UT = true;
          irTurki = 1;
          break;
        } else {
          // Terpenuhi setelah 00 UT → catat, lanjut loop
          isAfter00UT = true;
        }
      }
    }

    // 4. Cadangan: cek fajar New Zealand
    if (!isBefore00UT && isAfter00UT) {
      const jdFP = Math.floor(jdNM2 + 0.5) - 0.5 + 17.0 / 24.0;

      const lonNZ = 174 + 48 / 60.0; // 174.8°
      const latNZ = -(41 + 19 / 60.0); // -41.317°
      const tzNZ = 12.0;

      const kwd = (lonNZ - tzNZ * 15) / 15.0;

      const dek = this.sn.sunGeocentricDeclination(jdFP, 0);
      const eqt = this.sn.equationOfTime(jdFP, 0);

      const hmF = -18.0;

      const mf = this.mf;
      const hAm = mf.deg(
        Math.acos(
          (Math.sin(mf.rad(hmF)) - Math.sin(mf.rad(latNZ)) * Math.sin(mf.rad(dek))) /
            (Math.cos(mf.rad(latNZ)) * Math.cos(mf.rad(dek))),
        ),
      );

      const awf = 12.0 - eqt - hAm / 15.0 - kwd;

      const awfUTC = mf.mod(awf - 12.0, 24.0);

      const jdFUTC = Math.floor(jdNM2 + 0.5) - 0.5 + awfUTC / 24.0;

      irTurki = jdNM2 < jdFUTC ? 1 : 2;
    }

    // 5. ABQ akhir
    const abq = Math.floor(jdNM2 + 0.5) + irTurki;

    return abq;
  }

  readonly namaBulanHijriah: string[] = [
    "Al-Muharram",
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

  /** Masehi → Hijriah menurut kriteria MABIMS. */
  serviceKalenderHijriahMABIMS(tglM: number, blnM: number, thnM: number): string {
    return this.serviceKalender(tglM, blnM, thnM, (b, t) => ab.abqMabims(b, t));
  }

  /** Masehi → Hijriah menurut Wujudul Hilal. */
  serviceKalenderHijriahWH(tglM: number, blnM: number, thnM: number): string {
    return this.serviceKalender(tglM, blnM, thnM, (b, t) => ab.abqWujudulHilal(b, t));
  }

  /** Masehi → Hijriah menurut Ummul Qura. */
  serviceKalenderHijriahUQ(tglM: number, blnM: number, thnM: number): string {
    return this.serviceKalender(tglM, blnM, thnM, (b, t) => ab.abqUmmulQura(b, t));
  }

  /** Masehi → Hijriah menurut Turki/KHGT. */
  serviceKalenderHijriahTURKI(tglM: number, blnM: number, thnM: number): string {
    return this.serviceKalender(tglM, blnM, thnM, (b, t) => ab.abqTurki(b, t));
  }

  /**
   * Badan bersama keempat `serviceKalenderHijriah*` (di Dart ditulis berulang, identik
   * kecuali fungsi `abq*` yang dipakai).
   */
  private serviceKalender(
    tglM: number,
    blnM: number,
    thnM: number,
    abq: (blnH: number, thnH: number) => number,
  ): string {
    const jd = this.julDay.kmjd(tglM, blnM, thnM);
    const jdTarget = this.jdToCJDN(jd);

    const thnH = Number.parseInt(
      String(this.julDay.cjdnkh(this.jdToCJDN(jd), {hCalE: 2, hCalL: 2, optResult: "THNH"})),
      10,
    );

    const abqList: number[] = [];

    // Buffer di awal dan akhir agar semua tanggal ter-cover
    abqList.push(abq(12, thnH - 1)); // Zulhijjah tahun lalu

    for (let blnH = 1; blnH <= 12; blnH++) {
      abqList.push(abq(blnH, thnH));
    }

    abqList.push(abq(1, thnH + 1)); // Muharram tahun depan
    abqList.push(abq(2, thnH + 1)); // Safar tahun depan (batas akhir)

    // Loop hari dari tiap ABQ ke ABQ berikutnya
    for (let i = 0; i < abqList.length - 1; i++) {
      const cjdnStart = this.jdToCJDN(abqList[i]!);
      const cjdnEnd = this.jdToCJDN(abqList[i + 1]!);

      // Pemetaan indeks ke bulan/tahun Hijriah
      const blnH = i === 0 ? 12 : i === 13 ? 1 : i === 14 ? 2 : i;
      const thnHij = i === 0 ? thnH - 1 : i >= 13 ? thnH + 1 : thnH;

      const namaBlnH = this.namaBulanHijriah[blnH - 1];

      let nomorUrut = 1;
      for (let cjdn = cjdnStart; cjdn < cjdnEnd; cjdn++) {
        if (cjdn === jdTarget) {
          return `${this.julDay.jdkm(this.cjdnToJD(cjdn))} M | ${nomorUrut} ${namaBlnH} ${thnHij} H`;
        }
        nomorUrut++;
      }
    }

    return "Tidak ditemukan";
  }

  /** JD → CJDN (Chronological Julian Day Number, hari kalender tengah malam–tengah malam). */
  private jdToCJDN(jd: number): number {
    return Math.floor(jd + 0.5);
  }

  /** CJDN → JD (untuk tampilan). */
  private cjdnToJD(cjdn: number): number {
    return cjdn - 0.5;
  }
}

/**
 * Port variabel top-level Dart `ab`. Method `serviceKalenderHijriah*` memanggil `abq*`
 * lewat instance global ini (bukan `this`), sama seperti Dart.
 */
export const ab = new CalendarService();
