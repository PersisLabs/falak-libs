import type {EclipseEphemerisBody} from "../helper-eclipse/helper-eclipse";
import type {LunarBesselianResult} from "./lunar-besselian-result";

/** Port `LunarEclipseLocalResult` (persis_times/lib/src/model/lunar_eclipse/lunar_eclipse_local_result.dart). */
export interface LunarEclipseLocalResult {
  readonly isValid: boolean;
  readonly ada: boolean;

  readonly p1?: number | null;
  readonly u1?: number | null;
  readonly u2?: number | null;
  readonly mx?: number | null;
  readonly u3?: number | null;
  readonly u4?: number | null;
  readonly p4?: number | null;

  readonly azmP1?: number | null;
  readonly azmU1?: number | null;
  readonly azmU2?: number | null;
  readonly azmMx?: number | null;
  readonly azmU3?: number | null;
  readonly azmU4?: number | null;
  readonly azmP4?: number | null;

  readonly altP1?: number | null;
  readonly altU1?: number | null;
  readonly altU2?: number | null;
  readonly altMx?: number | null;
  readonly altU3?: number | null;
  readonly altU4?: number | null;
  readonly altP4?: number | null;

  readonly durasiPenumbral?: number | null;
  readonly durasiUmbral?: number | null;
  readonly durasiTotal?: number | null;
  readonly magnitudePenumbral?: number | null;
  readonly magnitudeUmbral?: number | null;
  readonly radiusPenumbral?: number | null;
  readonly radiusUmbral?: number | null;

  readonly deltaT?: number | null;

  readonly besselian?: LunarBesselianResult | null;

  readonly sun?: EclipseEphemerisBody | null;
  readonly moon?: EclipseEphemerisBody | null;

  readonly jenis: string;
}
