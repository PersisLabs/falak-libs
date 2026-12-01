/**
 * Konversi waktu (Julian Day ⇄ Date) dan format angka.
 */
import julian from "astronomia/julian";

const {abs, floor} = Math;
const T0_GREGORIAN = -12219292800000; // 1582-10-15
const JD0_GREGORIAN = 2299160.5;
const MS_DAY = 86400000;

const ZONE_REGEX1 = /(\d+:\d+(:[\d.]+)?)\s*(GMT|UTC|Z)?((\+|-)(\d\d:?\d\d))$/;
const ZONE_REGEX2 = /(\d+:\d+(:[\d.]+)?)\s*(GMT|UTC|Z)$/;

const ARABS = ["٠", "١", "٢", "٣", "٤", "٥", "٦", "٧", "٨", "٩"];

/** Teks rata tengah dengan panjang tertentu. */
export function padMiddle(str: string, length: number, ch = " "): string {
  const s = String(str).trim();
  const n = (length + s.length) / 2;
  return s.padEnd(n, ch).padStart(length, ch);
}

/** format: 0 = 1h02m03s, 1 = 1°02'03", 2 = 1ʰ02ᵐ03ˢ, 3 = 1:02:03 */
function hmsFormat(value: number, format: 0 | 1 | 2 | 3, fixed = 2, compact = false): string {
  const neg = value < 0;
  value = abs(value);
  const d = floor(value);
  const m = floor((value - d) * 60);
  const s = ((value - d - m / 60) * 3600).toFixed(fixed);
  const s2 = parseFloat(s) < 10 ? "0" + s : s;

  let result: string;
  if (compact && d === 0 && m === 0) {
    result = `${s}s`;
  } else if (compact && d === 0) {
    result = `${m}m${s2}s`;
  } else {
    result = `${d}h${m < 10 ? "0" : ""}${m}m${s2}s`;
  }
  switch (format) {
    case 1:
      result = result.replace("h", "°").replace("m", "'").replace("s", '"');
      break;
    case 2:
      result = result.replace("h", "ʰ").replace("m", "ᵐ").replace("s", "ˢ");
      break;
    case 3:
      result = result.replace("h", ":").replace("m", ":").replace("s", "");
      break;
  }
  return (neg ? "-" : "") + result;
}

/** Derajat desimal → `12°34'56.78"`. */
export function dms(value: number, fixed = 2, compact = false): string {
  return hmsFormat(value, 1, fixed, compact);
}

/** Jam desimal → `1h02m03.45s`. */
export function hms(value: number, fixed = 2, compact = false): string {
  return hmsFormat(value, 0, fixed, compact);
}

/** Jam desimal → `1ʰ02ᵐ03.45ˢ`. */
export function hms2(value: number, fixed = 2, compact = false): string {
  return hmsFormat(value, 2, fixed, compact);
}

/** Jam desimal → `1:02:03.45`. */
export function asTime(value: number, fixed = 2, compact = false): string {
  return hmsFormat(value, 3, fixed, compact);
}

/** Angka → angka Arab (٠١٢٣...). */
export function toArab(value: number, fixed?: number): string {
  const s = fixed ? value.toFixed(fixed) : value.toString();
  return s.replace(/\d/g, (m) => ARABS[parseInt(m, 10)]!);
}

/** Format angka "ilmiah" mengikuti jumlah digit. */
export function toScientific(value: number, digit: number, f?: number): string {
  const n = Math.log10(Math.abs(value));
  if (n > digit) {
    return value.toExponential(digit);
  } else if (n < -3) {
    return value.toExponential(f || 6);
  } else if (n < 0) {
    return value.toFixed(Math.min(100, Math.floor((f || 6) - n)));
  }
  return value.toFixed(Math.max(0, Math.floor(digit - n)));
}

/** Date → Julian Day (UT). */
export function dateToJD(date: Date): number {
  const t = date.getTime();
  if (t >= T0_GREGORIAN) {
    return JD0_GREGORIAN + (t - T0_GREGORIAN) / MS_DAY;
  }
  return new julian.Calendar().fromDate(date).toJD();
}

/** Julian Day (UT) → Date. */
export function jdToDate(jd: number): Date {
  if (jd >= JD0_GREGORIAN) {
    return new Date((jd - JD0_GREGORIAN) * MS_DAY + T0_GREGORIAN + 1);
  }
  return new julian.Calendar().fromJD(jd + 1 / MS_DAY).toDate();
}

/** Julian Day → kalender Masehi (Julian sebelum 15 Okt 1582). */
export function jdToCalendar(jd: number): {year: number; month: number; day: number} {
  return julian.JDToCalendar(jd, jd < JD0_GREGORIAN);
}

/**
 * Parse string waktu UT → Date. Mendukung `"JD 2451545.0"`, `"YYYY-MM-DD"`,
 * `"YYYY-MM-DD HH:mm:ss"`, dan zona seperti `"+07:00"` / `"UTC"`.
 */
export function strToDate(value: string): Date | false {
  if (!value) {
    return false;
  }
  let str = String(value).trim();
  const m = str.match(/^JD\s+([\d.]+)/i);
  if (m && m[1]) {
    return jdToDate(parseFloat(m[1]));
  }
  if (/^\d{4}-\d{2}-\d{2}$/.test(str)) {
    str += "T00:00:00Z";
  } else if (ZONE_REGEX1.test(str)) {
    str = str.replace(ZONE_REGEX1, "$1$4");
  } else if (ZONE_REGEX2.test(str)) {
    str = str.replace(ZONE_REGEX2, "$1Z");
  } else {
    str += "Z";
  }
  str = str.replace(/^(\d{4}-\d{2}-\d{2})\s+/, "$1T");
  const date = new Date(str);
  return isNaN(date.getTime()) ? false : date;
}

/** Parse string waktu UT → Julian Day. */
export function strToJD(value: string): number | false {
  const date = strToDate(value);
  return date ? dateToJD(date) : false;
}
