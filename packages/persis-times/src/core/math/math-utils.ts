import {dround, dstr} from "../dart";
import {SafeMath} from "./safe-math";

/** Port `MathFunction` (persis_times/lib/src/core/math/math_utils.dart). */
export class MathFunction {
  /** Radian → derajat. */
  deg(x: number): number {
    return (x * 180.0) / Math.PI;
  }

  /** Derajat → radian. */
  rad(x: number): number {
    return (x * Math.PI) / 180.0;
  }

  /** Modulus ala `a - m * floor(a / m)`; 0 bila input tidak valid. */
  mod(a: number, m: number): number {
    if (!SafeMath.isValid(a) || !SafeMath.isValid(m) || m === 0) return 0.0;
    const quotient = SafeMath.safeDiv(a, m);
    return a - m * Math.floor(quotient);
  }

  floor(value: number): number {
    if (!SafeMath.isValid(value)) return 0.0;
    return Math.floor(value);
  }

  abs(x: number): number {
    return Math.abs(x);
  }

  sign(x: number): number {
    return x > 0 ? 1 : x < 0 ? -1 : 0;
  }

  roundDouble(value: number, decimals: number): string {
    return value.toFixed(decimals);
  }

  trunc(value: number, decimals = 2): number {
    const mod = Math.pow(10.0, decimals);
    return Math.trunc(value * mod) / mod;
  }

  /** Pembulatan manual ala RoundTo; hasil berupa string ala `double.toString()` Dart. */
  roundTo(xDec: number, {place = 2}: {place?: number} = {}): string {
    const A = Math.pow(10.0, place);
    const H = xDec >= 0 ? this.floor(xDec * A + 0.5) / A : -this.floor(this.abs(xDec) * A + 0.5) / A;
    return dstr(H);
  }

  roundUp(value: number, decimals: number): number {
    const mod = Math.pow(10.0, decimals);
    return Math.ceil(value * mod) / mod;
  }

  /** Format jam desimal → `HH:MM:SS` (atau `HHMMSS`, `MMSS`, `HH:MM`). */
  dhhms(
    dHrs: number,
    {
      optResult = "HH:MM:SS",
      secDecPlaces = 2,
      posNegSign = "",
    }: {optResult?: string; secDecPlaces?: number; posNegSign?: string} = {},
  ): string {
    const uDHrs = this.abs(dHrs);
    let uHrs = this.floor(uDHrs);
    const uDMin = (uDHrs - uHrs) * 60.0;
    let uMin = this.floor(uDMin);
    const uDSec = (uDMin - uMin) * 60.0;

    let uSec = uDSec.toFixed(secDecPlaces);

    if (Number.parseFloat(uSec) === 60.0) {
      uSec = (0.0).toFixed(secDecPlaces);
      uMin += 1.0;
    }

    if (uMin === 60.0) {
      uMin = 0.0;
      uHrs += 1.0;
    }

    const h = Math.trunc(uHrs);
    const m = Math.trunc(uMin);
    const sHrs = h < 10 ? `0${h}` : `${h}`;
    const sMin = m < 10 ? `0${m}` : `${m}`;
    const sSec = Number.parseFloat(uSec) < 10.0 ? `0${uSec}` : uSec;

    let pns: string;
    if (posNegSign === "+-") {
      pns = dHrs > 0.0 ? "+" : dHrs < 0.0 ? "-" : "";
    } else {
      pns = dHrs < 0.0 ? "-" : "";
    }

    switch (optResult) {
      case "HH:MM:SS":
        return `${pns}${sHrs}:${sMin}:${sSec}`;
      case "HHMMSS":
        return `${pns}${sHrs}h ${sMin}m ${sSec}s`;
      case "MMSS":
        return `${pns}${sMin}m ${sSec}s`;
      case "HH:MM":
        return `${pns}${sHrs}:${sMin}`;
      default:
        return `${pns}${sHrs}:${sMin}:${sSec}`;
    }
  }

  /** Format jam desimal → `HH:MM` dengan menit dibulatkan. */
  dhhm(
    dHrs: number,
    {
      optResult = "HH:MM",
      minDecPlaces = 0,
      posNegSign = "",
    }: {optResult?: string; minDecPlaces?: number; posNegSign?: string} = {},
  ): string {
    const isNeg = dHrs < 0;
    const uDHrs = Math.abs(dHrs);

    const hrs = Math.floor(uDHrs);
    const decMin = (uDHrs - hrs) * 60.0;

    const minsRounded = minDecPlaces === 0 ? dround(decMin) : Number.parseFloat(decMin.toFixed(minDecPlaces));

    let hrs2 = hrs;
    let mins = minsRounded;
    if (mins >= 60) {
      mins -= 60;
      hrs2 += 1;
    }

    const sHrs = String(hrs2).padStart(2, "0");
    const sMin =
      minDecPlaces === 0
        ? String(Math.trunc(mins)).padStart(2, "0")
        : mins.toFixed(minDecPlaces).padStart(2 + 1 + minDecPlaces, "0");

    let pns = "";
    if (posNegSign === "+-") {
      if (dHrs > 0) pns = "+";
      if (dHrs < 0) pns = "-";
    } else if (isNeg) {
      pns = "-";
    }

    switch (optResult) {
      case "HH:MM":
        return `${pns}${sHrs}:${sMin}`;
      case "HHMM":
        return `${pns}${sHrs}h ${sMin}m`;
      default:
        return `${pns}${sHrs}:${sMin}`;
    }
  }

  /**
   * Derajat desimal → Derajat, Menit, Detik (DMS).
   *
   * @param optResult format: `DMMSS` (default), `DDMMSS`, `DDDMMSS`, `[D]`, `[M]`, `[S]`, `D`, `M`, `S`,
   *   `MSS`, `DMM`, `DDMM`, `DDDMM`, `DD`, `DDD`, `MM`, `MMSS`, `MS`, `SS`, `DM`, `DMS`.
   * @param sdp jumlah desimal detik (default 3).
   * @param posNegSign `''`, `'+/-'`, `'B'`/`'BUJUR'` (BT/BB), `'L'`/`'LINTANG'` (LU/LS), `'LON'` (E/W), `'LAT'` (N/S).
   */
  dddms(
    xDecDeg: number,
    {optResult = "", sdp, posNegSign = ""}: {optResult?: string; sdp?: number | null; posNegSign?: string} = {},
  ): string {
    const absDecDeg = Math.abs(xDecDeg);
    let absDeg = Math.floor(absDecDeg);
    const absDecMin = (absDecDeg - absDeg) * 60.0;
    let absMin = Math.floor(absDecMin);
    const absDecSec = (absDecMin - absMin) * 60.0;

    let places = sdp ?? 3;
    if (Math.abs(places) > 16) places = 3;
    places = Math.abs(places);

    const secStrFixed = absDecSec.toFixed(places);
    const absSec = Number.parseFloat(secStrFixed);

    if (absSec === 60.0) {
      absMin += 1;
    }
    if (absMin === 60.0) {
      absMin = 0.0;
      absDeg += 1;
    }

    let pns = "";
    let lls = "";
    const cleanPosNeg = posNegSign.replaceAll(" ", "").toUpperCase();

    switch (cleanPosNeg) {
      case "":
        pns = xDecDeg >= 0 ? "" : "-";
        break;
      case "+/-":
      case "-/+":
      case "+-":
      case "-+":
        pns = xDecDeg >= 0 ? "+" : "-";
        break;
      case "B":
      case "BUJUR":
        lls = xDecDeg >= 0 ? " BT" : " BB";
        break;
      case "L":
      case "LINTANG":
        lls = xDecDeg >= 0 ? " LU" : " LS";
        break;
      case "LON":
      case "LONG":
      case "LONGITUDE":
        lls = xDecDeg >= 0 ? "E" : "W";
        break;
      case "LAT":
      case "LATITUDE":
        lls = xDecDeg >= 0 ? "N" : "S";
        break;
      default:
        pns = xDecDeg >= 0 ? "" : "-";
    }

    const deg0 = String(Math.trunc(absDeg));
    const deg00 = deg0.padStart(2, "0");
    const deg000 = deg0.padStart(3, "0");
    const min0 = String(Math.trunc(absMin));
    const min00 = min0.padStart(2, "0");

    const secWidth = places === 0 ? 2 : places + 3;
    const sec00x = secStrFixed.padStart(secWidth, "0");

    const cleanOpt = optResult.replaceAll(" ", "").toUpperCase();

    switch (cleanOpt) {
      case "":
      case "DMMSS":
        return `${pns}${deg0}° ${min00}’ ${sec00x}”${lls}`;
      case "DDMMSS":
        return `${pns}${deg00}° ${min00}’ ${sec00x}”${lls}`;
      case "DDDMMSS":
        return `${pns}${deg000}° ${min00}’ ${sec00x}”${lls}`;
      case "[D]":
        return `${pns}${deg0}`;
      case "[M]":
        return `${pns}${min0}`;
      case "[S]":
        return `${pns}${secStrFixed}`;
      case "D":
        return `${pns}${deg0}° ${lls}`;
      case "M":
        return `${pns}${min0}’ ${lls}`;
      case "S":
        return `${pns}${secStrFixed}”${lls}`;
      case "MSS":
        return `${pns}${min0}’ ${sec00x}”${lls}`;
      case "DMM":
        return `${pns}${deg0}° ${min00}’ ${lls}`;
      case "DDMM":
        return `${pns}${deg00}° ${min00}’ ${lls}`;
      case "DDDMM":
        return `${pns}${deg000}° ${min00}’ ${lls}`;
      case "DD":
        return `${pns}${deg00}° ${lls}`;
      case "DDD":
        return `${pns}${deg000}° ${lls}`;
      case "MM":
        return `${pns}${min00}’ ${lls}`;
      case "MMSS":
        return `${pns}${min00}’ ${sec00x}”${lls}`;
      case "MS":
        return `${pns}${min0}’ ${secStrFixed}”${lls}`;
      case "SS":
        return `${pns}${sec00x}”${lls}`;
      case "DM":
        return `${pns}${deg0}° ${min0}’ ${lls}`;
      case "DMS":
        return `${pns}${deg0}° ${min0}’ ${secStrFixed}”${lls}`;
      default:
        return `${pns}${deg0}° ${min00}’ ${sec00x}”${lls}`;
    }
  }

  /** Format derajat versi 2: `DDMMSS` (default), `MMSS`, `SS`, `BBBT`, `LULS`. */
  dddms2(
    dDeg: number,
    {optResult = "DDMMSS", sdp = 2, posNegSign = ""}: {optResult?: string; sdp?: number; posNegSign?: string} = {},
  ): string {
    const uDDeg = this.abs(dDeg);
    let uDeg = this.floor(uDDeg).toFixed(0);
    const uDMin = (uDDeg - Number.parseFloat(uDeg)) * 60.0;
    let uMin = this.floor(uDMin).toFixed(0);
    const uDSec = (uDMin - Number.parseFloat(uMin)) * 60.0;
    let uSec = uDSec.toFixed(sdp);

    if (Number.parseFloat(uSec) === 60.0) {
      uSec = (0.0).toFixed(sdp);
      uMin = (Number.parseFloat(uMin) + 1.0).toFixed(0);
    }

    if (Number.parseFloat(uMin) === 60.0) {
      uMin = "0";
      uDeg = (Number.parseFloat(uDeg) + 1.0).toFixed(0);
    }

    let pns: string;
    if (posNegSign === "+-") {
      pns = dDeg > 0.0 ? "+" : dDeg < 0.0 ? "-" : "";
    } else {
      pns = dDeg < 0.0 ? "-" : "";
    }

    const bbbt = dDeg > 0.0 ? "BT" : "BB";
    const luls = dDeg > 0.0 ? "LU" : "LS";

    switch (optResult) {
      case "DDMMSS":
        return `${pns}${uDeg}° ${uMin}’ ${uSec}”`;
      case "MMSS":
        return `${pns}${uMin}’ ${uSec}”`;
      case "SS":
        return `${pns}${uSec}”`;
      case "BBBT":
        return `${pns}${uDeg}° ${uMin}’ ${uSec}” ${bbbt}`;
      case "LULS":
        return `${pns}${uDeg}° ${uMin}’ ${uSec}” ${luls}`;
      default:
        return `${pns}${uDeg}° ${uMin}’ ${uSec}”`;
    }
  }

  /** Interpolasi dari lima nilai tabular (`optResult` 0..4). */
  interp5(xM2: number, xM1: number, x00: number, xP1: number, xP2: number, optResult: number): number {
    return interp5Core(xM1 - xM2, x00 - xM1, xP1 - x00, xP2 - xP1, x00, optResult);
  }

  /** Seperti {@link interp5} untuk sudut (selisih dimodulo 360). */
  interp5Angle(xM2: number, xM1: number, x00: number, xP1: number, xP2: number, optResult: number): number {
    return interp5Core(
      this.mod(xM1 - xM2, 360),
      this.mod(x00 - xM1, 360),
      this.mod(xP1 - x00, 360),
      this.mod(xP2 - xP1, 360),
      x00,
      optResult,
    );
  }

  safeNum(v: unknown): number | null {
    if (v === null || v === undefined) return null;
    if (typeof v === "number") return Number.isFinite(v) ? v : null;
    return null;
  }
}

function interp5Core(A: number, B: number, C: number, D: number, x00: number, optResult: number): number {
  const E = B - A;
  const F = C - B;
  const G = D - C;
  const H = F - E;
  const J = G - F;
  const K = J - H;
  switch (optResult) {
    case 0:
      return x00;
    case 1:
      return (B + C) / 2 - (H + J) / 12;
    case 2:
      return F / 2 - K / 24;
    case 3:
      return (H + J) / 12;
    case 4:
      return K / 24;
    default:
      return x00;
  }
}
