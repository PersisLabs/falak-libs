/**
 * Port `lunar_eclipse_map_service.dart` (aplikasi PERSIS TIMES, lib/pages/gerhana_page/services/)
 * — lingkaran kontak gerhana Bulan pada peta: batas wilayah tempat Bulan berada di atas ufuk
 * pada saat tiap kontak (P1, U1, U2, Mx, U3, U4, P4).
 */
import {DynamicalTime} from "../core/astronomy/dynamical-time";
import {MoonCalculator} from "../core/astronomy/moon-function-meeus";
import {dmod} from "../core/dart";

/** Titik peta. */
export interface TitikPeta {
  lat: number;
  lon: number;
}

/** Satu lingkaran kontak (`ContactCircle`). */
export interface ContactCircle {
  /** `p1`, `u1`, `u2`, `mx`, `u3`, `u4`, `p4`. */
  key: string;
  points: TitikPeta[];
}

/** Urutan kunci kontak. */
export const kContactKeys: readonly string[] = ["p1", "u1", "u2", "mx", "u3", "u4", "p4"];

const _mc = new MoonCalculator();
const _dt = new DynamicalTime();

/**
 * Lingkaran kecil berpusat (latDeg, lonDeg) dengan jari-jari sudut `rhoDeg`, `steps + 1` titik
 * (titik pertama = terakhir). Bujur dinormalkan ke [−180, 180).
 */
export function generateSphericalCircle(latDeg: number, lonDeg: number, rhoDeg: number, steps = 360): TitikPeta[] {
  const lat0 = (latDeg * Math.PI) / 180;
  const lon0 = (lonDeg * Math.PI) / 180;
  const rho = (rhoDeg * Math.PI) / 180;
  const pts: TitikPeta[] = [];

  for (let i = 0; i <= steps; i++) {
    const bearing = (((i * 360) / steps) * Math.PI) / 180;
    const lat = Math.asin(Math.sin(lat0) * Math.cos(rho) + Math.cos(lat0) * Math.sin(rho) * Math.cos(bearing));
    const lon = lon0 +
      Math.atan2(Math.sin(bearing) * Math.sin(rho) * Math.cos(lat0), Math.cos(rho) - Math.sin(lat0) * Math.sin(lat));
    let lonOut = (lon * 180) / Math.PI;
    lonOut = dmod(lonOut + 540, 360) - 180;
    pts.push({lat: (lat * 180) / Math.PI, lon: lonOut});
  }
  return pts;
}

/**
 * Lingkaran kontak pada JD (UT) `jdUT`: pusat = titik sub-Bulan, jari-jari = 90° − h0
 * dengan h0 = −34′ + 0,7275·HP (tinggi baku Bulan). Memakai `MoonCalculator` (Meeus), 720 langkah.
 */
export function contactCircle(jdUT: number, steps = 720): TitikPeta[] {
  const deltaT = _dt.deltaT(jdUT);
  const jde = jdUT + deltaT / 86400.0;

  const ra = _mc.moonGeocentricRightAscension(jde, deltaT);
  const dec = _mc.moonGeocentricDeclination(jde, deltaT);
  const hp = _mc.moonEquatorialHorizontalParallax(jde, deltaT);
  const gast = _mc.sn.greenwichApparentSiderialTime(jde, deltaT);

  const subLat = dec;
  let subLon = ra - gast;
  subLon = dmod(dmod(subLon + 180, 360) + 360, 360) - 180;

  const h0 = -(34 / 60) + 0.7275 * hp;
  const rho = 90 - h0;

  return generateSphericalCircle(subLat, subLon, rho, steps);
}

/**
 * Bangun lingkaran untuk semua kontak (`buildContactCircles`). `getJdUT(key)` mengembalikan JD (UT)
 * kontak itu atau `null`/NaN bila tidak ada (mis. U2/U3 pada gerhana sebagian).
 */
export function buildContactCircles(getJdUT: (key: string) => number | null | undefined): ContactCircle[] {
  const result: ContactCircle[] = [];
  for (const key of kContactKeys) {
    const jdUT = getJdUT(key);
    if (jdUT === null || jdUT === undefined || !Number.isFinite(jdUT)) continue;
    result.push({key, points: contactCircle(jdUT)});
  }
  return result;
}

/** Pecah polyline di garis 180° (lompatan bujur > 180°) agar tidak ada garis yang melintang peta. */
export function splitAtAntimeridian(circle: TitikPeta[]): TitikPeta[][] {
  const segments: TitikPeta[][] = [];
  let current: TitikPeta[] = [circle[0]!];
  for (let i = 1; i < circle.length; i++) {
    if (Math.abs(circle[i]!.lon - circle[i - 1]!.lon) > 180) {
      segments.push(current);
      current = [];
    }
    current.push(circle[i]!);
  }
  segments.push(current);
  return segments;
}
