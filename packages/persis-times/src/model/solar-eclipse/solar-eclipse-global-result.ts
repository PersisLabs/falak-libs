import type {EclipseEphemerisBodyGlobal} from "../helper-eclipse/helper-eclipse";
import type {SolarBesselianResult} from "./solar-besselian-result";

/** Port `SolarEclipseGlobalResult` (persis_times/lib/src/model/solar_eclipse/solar_eclipse_global_result.dart). Hasil hisab gerhana Matahari global (kontak P/U/C, koordinat, azimut/altitude, magnitudo, lebar jalur). Waktu dalam JD. */
export interface SolarEclipseGlobalResult {
  readonly ada: boolean;
  readonly keterangan?: string | null;

  // === BESSELIAN ELEMENTS ===
  readonly besselian?: SolarBesselianResult | null;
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

  // === LONGITUDE TIAP KONTAK ===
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

  // === LATITUDE TIAP KONTAK ===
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

  // === AZIMUTH TIAP KONTAK ===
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

  // === ALTITUDE TIAP KONTAK ===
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
  readonly jenis?: string | null;
  readonly durasiTotalitas?: number | null;
  readonly lebar?: number | null;
  readonly sunEphemeris?: EclipseEphemerisBodyGlobal | null;
  readonly moonEphemeris?: EclipseEphemerisBodyGlobal | null;
}
