import {dstr} from "../dart";
import {MathFunction} from "../math/math-utils";

const NM_HR_M = ["Senin", "Selasa", "Rabu", "Kamis", "Jum'at", "Sabtu", "Ahad"];
const NM_BLN_M = [
  "Januari",
  "Februari",
  "Maret",
  "April",
  "Mei",
  "Juni",
  "Juli",
  "Agustus",
  "September",
  "Oktober",
  "November",
  "Desember",
];
const NM_HR_H = ["Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu", "Ahad"];
const NM_PS_H = ["Legi", "Pahing", "Pon", "Wage", "Kliwon"];
/** Nama bulan Hijriah (ejaan kanonik library). */
export const NAMA_BULAN_HIJRIAH: readonly string[] = [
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

/** Port `JulianDay` (persis_times/lib/src/core/astronomy/julian_day.dart). */
export class JulianDay {
  readonly mf = new MathFunction();

  /** Kalender Masehi → Julian Day. `jamDes` = jam desimal lokal, `timeZone` = zona waktu (jam). */
  kmjd(tglM: number, blnM: number, thnM: number, jamDes = 0.0, timeZone = 0.0): number {
    const dd = tglM + (jamDes - timeZone) / 24.0;
    let mm: number;
    let yy: number;
    if (blnM > 2) {
      mm = blnM;
      yy = thnM;
    } else {
      mm = blnM + 12;
      yy = thnM - 1;
    }

    let bb: number;
    if (thnM + blnM / 100 + tglM / 10000 >= 1582.1015) {
      const aa = Math.floor(yy / 100);
      bb = 2 - aa + Math.floor(aa / 4);
    } else {
      bb = 0.0;
    }

    return Math.floor(365.25 * (yy + 4716)) + Math.floor(30.6001 * (mm + 1)) + dd + bb - 1524.5;
  }

  /**
   * Julian Day → Kalender Masehi.
   *
   * `optResult`: `TGLM`, `BLNM`, `THNM`, `NMBLNM`, `NMHRM`, `THNMHYNS`, `THNMAYNS`, `JAMDES`, `FRACDAY`;
   * default `"Hari, tgl Bulan tahun"`.
   */
  jdkm(jd: number, tmZn = 0.0, optResult = ""): string {
    const cjd = jd + 0.5 + tmZn / 24.0;
    const cjdn = Math.floor(cjd);
    const fracD = cjd - cjdn;

    const alpha = Math.floor((cjdn - 1867216.25) / 36524.25);
    const beta = 1 + alpha - Math.floor(alpha / 4);
    const gc = cjdn >= 2299161 ? beta : 0.0;

    const a = cjdn + gc;
    const b = a + 1524;
    const c = Math.floor((b - 122.1) / 365.25);
    const d = Math.floor(365.25 * c);
    const e = Math.floor((b - d) / 30.6001);

    const tglM = b - d - Math.floor(30.6001 * e);
    const blnM = e < 14 ? e - 1 : e - 13;
    const thnM = blnM > 2 ? c - 4716 : c - 4715;

    const jamDes = fracD * 24;

    const noHrM = cjdn - 7 * Math.floor(cjdn / 7);
    const nmHrM = NM_HR_M[Math.trunc(noHrM)];
    const nmBlnM = NM_BLN_M[Math.trunc(blnM) - 1];

    const tgl = Math.trunc(tglM);
    const thn = Math.trunc(thnM);
    let thnMHYNS: string;
    let thnMAYNS: string;
    if (thnM > 0) {
      thnMHYNS = `${nmHrM}, ${tgl} ${nmBlnM} ${thn} M`;
      thnMAYNS = `${nmHrM}, ${tgl} ${nmBlnM} +${thn}`;
    } else {
      thnMHYNS = `${nmHrM}, ${tgl} ${nmBlnM} ${Math.trunc(Math.abs(thnM)) + 1} SM`;
      thnMAYNS = `${nmHrM}, ${tgl} ${nmBlnM} ${thn}`;
    }

    switch (optResult.replaceAll(" ", "").toUpperCase()) {
      case "TGLM":
      case "TGL":
        return String(tgl);
      case "BLNM":
      case "BLN":
        return String(Math.trunc(blnM));
      case "THNM":
      case "THN":
        return String(thn);
      case "NMBLNM":
      case "BULAN":
        return nmBlnM;
      case "NMHRM":
      case "HARI":
      case "HR":
        return nmHrM;
      case "THNMHYNS":
        return thnMHYNS;
      case "THNMAYNS":
        return thnMAYNS;
      case "JAMDES":
      case "JAMDESIMAL":
      case "JAMD":
        return dstr(jamDes);
      case "FRACDAY":
      case "PECAHANHARI":
        return dstr(fracD);
      default:
        return `${nmHrM}, ${tgl} ${nmBlnM} ${thn}`;
    }
  }

  jde(jd: number, {deltaT = 0.0}: {deltaT?: number} = {}): number {
    return jd + deltaT / 86400.0;
  }

  jc(jd: number): number {
    return (jd - 2451545) / 36525;
  }

  jce(jde: number): number {
    return (jde - 2451545) / 36525;
  }

  jm(jc: number): number {
    return jc / 10.0;
  }

  jme(jce: number): number {
    return jce / 10.0;
  }

  /** 1 → epoch Kamis 15 Juli 622 M; 2 (default) → Jumat 16 Juli 622 M. */
  private epoch(hCalE: number): number {
    return hCalE === 1 ? 1948439.0 : 1948440.0;
  }

  /** Koreksi tahun kabisat Hijriah (pola 1..4). */
  private leapYearCorrection(hCalL: number): number {
    switch (hCalL) {
      case 1:
        return 15.0;
      case 2:
        return 14.0;
      case 3:
        return 11.0;
      case 4:
        return 9.0;
      default:
        return 14.0;
    }
  }

  /**
   * Julian Day → Kalender Hijriah (aritmetik/urfi).
   *
   * `optResult`: `''` (string lengkap), `HRH`/`NHRH`, `TGLH`, `BLNH`, `NMBLNH`, `THNH`.
   * Mengembalikan `number` untuk TGLH/BLNH/THNH, selain itu `string`.
   */
  jdkh(jd: number, timeZone: number, hCalE: number, hCalL: number, optResult = ""): string | number {
    const cjd = jd + 0.5 + timeZone / 24;
    const cjdn = Math.floor(cjd);

    const dltD = this.epoch(hCalE);
    const lyCor = this.leapYearCorrection(hCalL);

    const hCalDN = cjdn - dltD;
    const x2 = Math.floor((30 * hCalDN + 29 - lyCor) / 10631);
    const r2 = this.mf.mod(30 * hCalDN + 29 - lyCor, 10631.0);
    const x1 = Math.floor((11 * Math.floor(r2 / 30) + 5) / 325);
    const r1 = this.mf.mod(11 * Math.floor(r2 / 30) + 5, 325.0);

    const hCalD = Math.floor(r1 / 11) + 1;
    const hCalM = Math.trunc(x1) + 1;
    const hCalY = Math.trunc(x2) + 1;

    const noHrH = Math.trunc(this.mf.mod(cjdn, 7));
    const nmHrH = NM_HR_H[noHrH];
    const nmBlnH = NAMA_BULAN_HIJRIAH[hCalM - 1];

    switch (optResult.replaceAll(" ", "").toUpperCase()) {
      case "":
        return `${nmHrH}, ${hCalD} ${nmBlnH} ${hCalY}`;
      case "NHRH":
      case "HRH":
        return nmHrH;
      case "TGLH":
      case "TGL":
        return hCalD;
      case "BLNH":
      case "BLN":
        return hCalM;
      case "NMBLNH":
        return nmBlnH;
      case "THNH":
      case "THN":
        return hCalY;
      default:
        return `${nmHrH}, ${hCalD} ${nmBlnH} ${hCalY}`;
    }
  }

  /** Kalender Hijriah (aritmetik) → Chronological Julian Day Number. */
  khcjdn(hCalD: number, hCalM: number, hCalY: number, hCalE: number, hCalL: number): number {
    const dltD = this.epoch(hCalE);
    const lyCor = this.leapYearCorrection(hCalL);
    const hCalDN =
      Math.floor((10631 * hCalY - 10631 + lyCor) / 30) + Math.floor((325 * hCalM - 320) / 11) + (hCalD - 1);
    return Math.trunc(hCalDN + dltD);
  }

  /**
   * Chronological Julian Day Number → Kalender Hijriah (aritmetik).
   *
   * `optResult`: `TGLH`, `BLNH`, `THNH` (number), `NMBLNH`, `NMHRH`, `PASARAN` (string).
   */
  cjdnkh(
    cjdn: number,
    {hCalE = 2, hCalL = 2, optResult = " "}: {hCalE?: number; hCalL?: number; optResult?: string} = {},
  ): string | number {
    const dltD = this.epoch(hCalE);
    const lyCor = this.leapYearCorrection(hCalL);

    const hCalDN = cjdn - dltD;
    const x2 = Math.floor((30.0 * hCalDN + 29.0 - lyCor) / 10631);
    const r2 = this.mf.mod(30 * hCalDN + 29 - lyCor, 10631);
    const x1 = Math.floor((11 * Math.floor(r2 / 30) + 5) / 325);
    const r1 = this.mf.mod(11 * Math.floor(r2 / 30) + 5, 325);

    const hCalD = Math.floor(r1 / 11) + 1;
    const hCalM = Math.trunc(x1) + 1;
    const hCalY = Math.trunc(x2) + 1;

    const nmBlnH = NAMA_BULAN_HIJRIAH[hCalM - 1];
    const noHrH = cjdn - 7 * Math.floor(cjdn / 7);
    const noPsH = cjdn - 5 * Math.floor(cjdn / 5);
    const nmHrH = NM_HR_H[noHrH];
    const nmPsH = NM_PS_H[noPsH];

    switch (optResult.replaceAll(" ", "").toUpperCase()) {
      case "TGLH":
      case "TGL":
        return hCalD;
      case "BLNH":
      case "BLN":
        return hCalM;
      case "THNH":
      case "THN":
        return hCalY;
      case "NMBLNH":
      case "BULAN":
        return nmBlnH;
      case "NMHRH":
      case "HARI":
      case "HR":
        return nmHrH;
      case "NMPSM":
      case "PASARAN":
      case "PS":
        return nmPsH;
      default:
        return `${nmHrH}, ${hCalD}, ${nmBlnH}, ${hCalY}`;
    }
  }
}
