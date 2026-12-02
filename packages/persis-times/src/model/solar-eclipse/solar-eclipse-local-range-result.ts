import type {EclipseEphemerisBody} from "../helper-eclipse/helper-eclipse";
import type {SolarBesselianResult} from "./solar-besselian-result";

/** Port `SolarEclipseLocalSummary` (persis_times/lib/src/model/solar_eclipse/solar_eclipse_local_range_result.dart). Ringkasan gerhana Matahari lokal per bulan Hijriah (hasil `solarEclipseLocalRangeHijri`). */
export interface SolarEclipseLocalSummary {
  readonly tahunHijri: number;
  readonly bulanHijri: number;
  readonly u1TD?: number | null;
  readonly u2TD?: number | null;
  readonly mxTD?: number | null;
  readonly u3TD?: number | null;
  readonly u4TD?: number | null;
  readonly u1UT?: number | null;
  readonly u2UT?: number | null;
  readonly mxUT?: number | null;
  readonly u3UT?: number | null;
  readonly u4UT?: number | null;

  // === ALTITUDE & AZIMUTH ===
  readonly altU1?: number | null;
  readonly altU2?: number | null;
  readonly altMx?: number | null;
  readonly altU3?: number | null;
  readonly altU4?: number | null;
  readonly azmU1?: number | null;
  readonly azmU2?: number | null;
  readonly azmMx?: number | null;
  readonly azmU3?: number | null;
  readonly azmU4?: number | null;

  // === PARAMETER GERHANA ===
  readonly magnitude?: number | null;
  readonly obscuration?: number | null;
  readonly durasiTotalitas?: number | null;
  readonly durasiGerhana?: number | null;

  // === EPHEMERIS SAAT PUNCAK ===
  readonly sunEphemeris?: EclipseEphemerisBody | null;
  readonly moonEphemeris?: EclipseEphemerisBody | null;

  // === BESSELIAN ELEMENTS ===
  readonly besselian?: SolarBesselianResult | null;
  readonly jenis: string;
}
