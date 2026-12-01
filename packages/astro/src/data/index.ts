/**
 * Data lokasi kota (Indonesia & dunia) dan zona waktu.
 * Entry terpisah (`@persislabs/falak-astro/data`) karena ukurannya besar.
 */
import globalLocations from "./global-location.js";
import indonesiaLocations from "./location.js";
import timezones from "./timezone.js";

export type City = {
  id: number;
  /** Mis. `"Bandung, JAWA BARAT"`. */
  name: string;
  lat: number;
  /** Bujur timur positif. */
  lon: number;
  /** Offset zona waktu, mis. `"+07"` atau `"+0330"`. */
  zone: string;
  /** Nama zona IANA, mis. `"Asia/Jakarta"`. */
  zone_name: string;
  /** Hanya untuk kota Indonesia. */
  propinsi?: string;
  ibukota?: boolean;
};

export type Timezone = {
  /** Nama zona IANA. */
  id: string;
  /** Offset dalam menit. */
  offset: number;
};

/** Kota/kabupaten di Indonesia. */
export const INDONESIA_CITIES = indonesiaLocations as unknown as City[];

/** Kota-kota dunia (di luar Indonesia). */
export const WORLD_CITIES = globalLocations as unknown as City[];

/** Indonesia + dunia. */
export const ALL_CITIES: City[] = [...INDONESIA_CITIES, ...WORLD_CITIES];

export const TIMEZONES = timezones as unknown as Timezone[];

/** Kota terdekat dari koordinat (derajat, bujur timur positif). */
export function nearestCity(lat: number, lon: number, cities: City[] = ALL_CITIES): City | undefined {
  let best: City | undefined;
  let bestD = Infinity;
  const cosLat = Math.cos((lat * Math.PI) / 180);
  for (const c of cities) {
    const dLat = c.lat - lat;
    const dLon = (c.lon - lon) * cosLat;
    const d = dLat * dLat + dLon * dLon;
    if (d < bestD) {
      bestD = d;
      best = c;
    }
  }
  return best;
}
