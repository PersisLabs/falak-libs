import type {EclipseEphemerisBodyGlobal} from "../helper-eclipse/helper-eclipse";
import type {SolarBesselianResult} from "./solar-besselian-result";

/** Port `SolarEclipseGlobalSummary` (persis_times/lib/src/model/solar_eclipse/solar_eclipse_global_range_result.dart). Ringkasan gerhana Matahari global per bulan Hijriah (hasil `solarEclipseGlobalRangeHijri`). */
export interface SolarEclipseGlobalSummary {
  readonly tahunHijri: number;
  readonly bulanHijri: number;
  readonly p1TD?: number | null;
  readonly u1TD?: number | null;
  readonly c1TD?: number | null;
  readonly u2TD?: number | null;
  readonly p2TD?: number | null;
  readonly mxTD?: number | null;
  readonly p3TD?: number | null;
  readonly u3TD?: number | null;
  readonly c2TD?: number | null;
  readonly u4TD?: number | null;
  readonly p4TD?: number | null;
  readonly p1UT?: number | null;
  readonly u1UT?: number | null;
  readonly c1UT?: number | null;
  readonly u2UT?: number | null;
  readonly p2UT?: number | null;
  readonly mxUT?: number | null;
  readonly p3UT?: number | null;
  readonly u3UT?: number | null;
  readonly c2UT?: number | null;
  readonly u4UT?: number | null;
  readonly p4UT?: number | null;

  // === LONGITUDE & LATITUDE ===
  readonly lonP1?: number | null;
  readonly lonU1?: number | null;
  readonly lonC1?: number | null;
  readonly lonU2?: number | null;
  readonly lonP2?: number | null;
  readonly lonMx?: number | null;
  readonly lonP3?: number | null;
  readonly lonU3?: number | null;
  readonly lonC2?: number | null;
  readonly lonU4?: number | null;
  readonly lonP4?: number | null;
  readonly latP1?: number | null;
  readonly latU1?: number | null;
  readonly latC1?: number | null;
  readonly latU2?: number | null;
  readonly latP2?: number | null;
  readonly latMx?: number | null;
  readonly latP3?: number | null;
  readonly latU3?: number | null;
  readonly latC2?: number | null;
  readonly latU4?: number | null;
  readonly latP4?: number | null;

  // === AZIMUTH & ALTITUDE ===
  readonly azmP1?: number | null;
  readonly azmU1?: number | null;
  readonly azmC1?: number | null;
  readonly azmU2?: number | null;
  readonly azmP2?: number | null;
  readonly azmMx?: number | null;
  readonly azmP3?: number | null;
  readonly azmU3?: number | null;
  readonly azmC2?: number | null;
  readonly azmU4?: number | null;
  readonly azmP4?: number | null;
  readonly altP1?: number | null;
  readonly altU1?: number | null;
  readonly altC1?: number | null;
  readonly altU2?: number | null;
  readonly altP2?: number | null;
  readonly altMx?: number | null;
  readonly altP3?: number | null;
  readonly altU3?: number | null;
  readonly altC2?: number | null;
  readonly altU4?: number | null;
  readonly altP4?: number | null;

  // === PARAMETER GERHANA ===
  readonly magnitude?: number | null;
  readonly durasiTotalitas?: number | null;
  readonly lebar?: number | null;
  readonly jenis: string;

  // === BESSELIAN ELEMENT ===
  readonly besselian?: SolarBesselianResult | null;

  // === EPHEMERIS PUNCAK ===
  readonly sunEphemeris?: EclipseEphemerisBodyGlobal | null;
  readonly moonEphemeris?: EclipseEphemerisBodyGlobal | null;
}
