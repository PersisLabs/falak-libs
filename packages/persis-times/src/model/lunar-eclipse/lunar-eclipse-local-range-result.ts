import type {EclipseEphemerisBody} from "../helper-eclipse/helper-eclipse";
import type {LunarBesselianResult} from "./lunar-besselian-result";

/** Port `LunarEclipseLocalSummary` (persis_times/lib/src/model/lunar_eclipse/lunar_eclipse_local_range_result.dart). */
export interface LunarEclipseLocalSummary {
  readonly tahunHijri: number;
  readonly bulanHijri: number;

  // Kontak gerhana (JD)
  readonly p1?: number | null;
  readonly u1?: number | null;
  readonly u2?: number | null;
  readonly mx?: number | null;
  readonly u3?: number | null;
  readonly u4?: number | null;
  readonly p4?: number | null;

  // Altitude
  readonly altP1?: number | null;
  readonly altU1?: number | null;
  readonly altU2?: number | null;
  readonly altMx?: number | null;
  readonly altU3?: number | null;
  readonly altU4?: number | null;
  readonly altP4?: number | null;

  // Azimut
  readonly azmP1?: number | null;
  readonly azmU1?: number | null;
  readonly azmU2?: number | null;
  readonly azmMx?: number | null;
  readonly azmU3?: number | null;
  readonly azmU4?: number | null;
  readonly azmP4?: number | null;

  // Durasi
  readonly durasiPenumbral?: number | null;
  readonly durasiUmbral?: number | null;
  readonly durasiTotal?: number | null;

  // Magnitudo
  readonly magnitudePenumbral?: number | null;
  readonly magnitudeUmbral?: number | null;

  // Radius
  readonly radiusPenumbral?: number | null;
  readonly radiusUmbral?: number | null;

  // Delta T
  readonly deltaT?: number | null;

  // Elemen Besselian
  readonly besselian?: LunarBesselianResult | null;

  // Data ephemeris saat puncak
  readonly sunData?: EclipseEphemerisBody | null;
  readonly moonData?: EclipseEphemerisBody | null;

  // Jenis gerhana
  readonly jenis: string;
}
