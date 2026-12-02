/**
 * Port rumus jarak dari `jarak_safar_page.dart` (aplikasi PERSIS TIMES, lib/pages/lainnya_page/):
 * Vincenty inverse pada ellipsoid WGS84 (pola `arahQiblaVincenty` persis_times dengan titik acuan
 * = lokasi 1), jarak km, dan parser koordinat teks (DMS / desimal).
 */
import {MathFunction} from "../core/math/math-utils";

const _mf = new MathFunction();

/**
 * Port 1:1 `_vincentyLokasi1(gLon, gLat, lat1, lon1, optResult)`.
 * (gLat, gLon) = lokasi 2 (tujuan), (lat1, lon1) = lokasi 1 (asal).
 *
 * `optResult`: `"Dist"` (default) = jarak meter; `"QtoP"` = azimut awal di lokasi 1 menuju lokasi 2;
 * `"PtoQ"` = azimut di lokasi 2 menuju lokasi 1 (back azimuth). Titik identik → 0.
 */
export function vincentyLokasi1(gLon: number, gLat: number, lat1: number, lon1: number, optResult = "Dist"): number {
  const gLatLokasi1 = lat1;
  const gLonLokasi1 = lon1;

  const f = 1.0 / 298.257223563;
  const ae = 6378137.0;
  const be = 6356752.31424518;

  const u1 = Math.atan((1 - f) * Math.tan(_mf.rad(gLatLokasi1)));
  const u2 = Math.atan((1 - f) * Math.tan(_mf.rad(gLat)));
  const l0 = _mf.rad(gLon - gLonLokasi1);

  // Titik identik → jarak 0 (hindari NaN dari pembagian oleh sSigma = 0)
  if (gLat === gLatLokasi1 && gLon === gLonLokasi1) {
    return 0.0;
  }

  let lambda = l0;
  let lambda0 = 0.0;
  let sigma = 0.0;
  let sAlpha = 0.0;
  let c2Alpha = 0.0;
  let c2SigmaM = 0.0;
  let cSigma = 0.0;
  let sSigma = 0.0;
  let iterlimit = 0;

  do {
    iterlimit++;
    lambda0 = lambda;
    cSigma = Math.sin(u1) * Math.sin(u2) + Math.cos(u1) * Math.cos(u2) * Math.cos(lambda);
    sSigma = Math.sqrt(
      Math.pow(Math.cos(u2) * Math.sin(lambda), 2.0) +
        Math.pow(Math.cos(u1) * Math.sin(u2) - Math.sin(u1) * Math.cos(u2) * Math.cos(lambda), 2.0),
    );
    sigma = Math.atan2(sSigma, cSigma);
    sAlpha = (Math.cos(u1) * Math.cos(u2) * Math.sin(lambda)) / sSigma;
    c2Alpha = 1.0 - Math.pow(sAlpha, 2.0);
    c2SigmaM = cSigma - (2.0 * Math.sin(u1) * Math.sin(u2)) / c2Alpha;
    const c = (f / 16.0) * c2Alpha * (4.0 + f * (4.0 - 3.0 * c2Alpha));
    lambda = l0 +
      (1.0 - c) * f * sAlpha *
        (sigma + c * sSigma * (c2SigmaM + c * cSigma * (-1.0 + 2.0 * Math.pow(c2SigmaM, 2.0))));
  } while (Math.abs(lambda - lambda0) > 1e-12 && iterlimit < 100);

  const alpha1 = Math.atan2(
    Math.cos(u2) * Math.sin(lambda),
    Math.cos(u1) * Math.sin(u2) - Math.sin(u1) * Math.cos(u2) * Math.cos(lambda),
  );
  const alpha2 = Math.atan2(
    Math.cos(u1) * Math.sin(lambda),
    -Math.sin(u1) * Math.cos(u2) + Math.cos(u1) * Math.sin(u2) * Math.cos(lambda),
  );

  const up2 = (c2Alpha * (Math.pow(ae, 2.0) - Math.pow(be, 2.0))) / Math.pow(be, 2.0);
  const a = 1 + (up2 / 16384) * (4096 + up2 * (-768 + up2 * (320 - 175 * up2)));
  const b = (up2 / 1024) * (256 + up2 * (-128 + up2 * (74 - 47 * up2)));

  const dSigma = b * sSigma *
    (c2SigmaM +
      0.25 * b *
        (cSigma * (-1 + 2 * Math.pow(c2SigmaM, 2.0)) -
          (1 / 6) * b * c2SigmaM * (-3 + 4 * Math.pow(sSigma, 2.0)) * (-3 + 4 * Math.pow(c2SigmaM, 2.0))));
  const s = be * a * (sigma - dSigma);

  switch (optResult) {
    case "PtoQ":
      return _mf.mod(180 + _mf.deg(alpha2), 360.0);
    case "QtoP":
      return _mf.mod(_mf.deg(alpha1), 360.0);
    case "Dist":
      return s;
    default:
      return s;
  }
}

/** Hasil `vincentyDistance`. */
export interface VincentyResult {
  /** Jarak geodesik (meter). */
  jarakMeter: number;
  /** Jarak geodesik (km). */
  jarakKm: number;
  /** Azimut awal di titik 1 menuju titik 2 (derajat dari utara, searah jarum jam). */
  azimutAwal: number;
  /** Azimut di titik 2 menuju titik 1 (derajat). */
  azimutBalik: number;
}

/**
 * Vincenty inverse WGS84 dari titik 1 (lat1, lon1) ke titik 2 (lat2, lon2).
 * Nilai identik dengan `_vincentyLokasi1` aplikasi (opsi "Dist", "QtoP", "PtoQ").
 */
export function vincentyDistance(lat1: number, lon1: number, lat2: number, lon2: number): VincentyResult {
  const jarakMeter = vincentyLokasi1(lon2, lat2, lat1, lon1, "Dist");
  return {
    jarakMeter,
    jarakKm: jarakMeter / 1000.0,
    azimutAwal: vincentyLokasi1(lon2, lat2, lat1, lon1, "QtoP"),
    azimutBalik: vincentyLokasi1(lon2, lat2, lat1, lon1, "PtoQ"),
  };
}

/** Jarak lokasi 1 → lokasi 2 dalam km (`_hitungKm`); `null` bila hasil NaN/∞ (mis. titik antipodal tak konvergen). */
export function hitungJarakKm(lat1: number, lon1: number, lat2: number, lon2: number): number | null {
  const meter = vincentyLokasi1(lon2, lat2, lat1, lon1, "Dist");
  if (!Number.isFinite(meter)) return null;
  return meter / 1000.0;
}

/**
 * Baca koordinat dari teks (`_parseKoordinat`): format DMS (`6° 58′ 15.87″ LS | 107° 31′ 2.77″ BT`,
 * juga N/S/E/W) atau desimal (`-6.971087, 107.517437`). Hasil `[lintang, bujur]` atau `null`.
 * Rentang tidak divalidasi (aplikasi memeriksa |lat| ≤ 90, |lon| ≤ 180 terpisah).
 */
export function parseKoordinat(teks: string): [number, number] | null {
  const dms = [
    ...teks.matchAll(
      /(\d+(?:\.\d+)?)\s*°\s*(?:(\d+(?:\.\d+)?)\s*['′]\s*)?(?:(\d+(?:\.\d+)?)\s*["″]\s*)?(LU|LS|BT|BB|N|S|E|W)/gi,
    ),
  ];

  if (dms.length >= 2) {
    let lat: number | null = null;
    let lon: number | null = null;
    for (const m of dms) {
      const d = Number.parseFloat(m[1]!);
      const mn = m[2] === undefined ? 0.0 : Number.parseFloat(m[2]);
      const sc = m[3] === undefined ? 0.0 : Number.parseFloat(m[3]);
      const h = m[4]!.toUpperCase();
      let v = d + mn / 60 + sc / 3600;
      if (h === "S" || h === "LS" || h === "W" || h === "BB") v = -v;
      const isLat = h === "N" || h === "S" || h === "LU" || h === "LS";
      if (isLat && lat === null) {
        lat = v;
      } else if (!isLat && lon === null) {
        lon = v;
      }
    }
    if (lat !== null && lon !== null) return [lat, lon];
  }

  const angka = [...teks.matchAll(/-?\d+(?:\.\d+)?/g)].map((m) => Number.parseFloat(m[0]));
  if (angka.length < 2) return null;
  return [angka[0]!, angka[1]!];
}
