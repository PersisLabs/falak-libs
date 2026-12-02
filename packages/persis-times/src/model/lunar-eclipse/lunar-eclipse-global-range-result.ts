import type {EclipseEphemerisBody} from "../helper-eclipse/helper-eclipse";
import type {LunarBesselianResult} from "./lunar-besselian-result";

/** Port `LunarEclipseGlobalSummary` (persis_times/lib/src/model/lunar_eclipse/lunar_eclipse_global_range_result.dart). */
export interface LunarEclipseGlobalSummary {
  readonly tahunHijri: number;
  readonly bulanHijri: number;
  readonly p1?: number | null;
  readonly u1?: number | null;
  readonly u2?: number | null;
  readonly mx?: number | null;
  readonly u3?: number | null;
  readonly u4?: number | null;
  readonly p4?: number | null;
  readonly durasiPenumbral?: number | null;
  readonly durasiUmbral?: number | null;
  readonly durasiTotal?: number | null;

  readonly besselian?: LunarBesselianResult | null;

  readonly sun?: EclipseEphemerisBody | null;
  readonly moon?: EclipseEphemerisBody | null;

  readonly jenis: string;
}
