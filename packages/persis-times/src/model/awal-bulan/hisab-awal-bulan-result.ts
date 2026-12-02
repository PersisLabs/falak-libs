import type {MoonDataGeo} from "../moon/moon-data-geo";
import type {MoonDataTopo} from "../moon/moon-data-topo";
import type {SunDataGeo} from "../sun/sun-data-geo";
import type {SunDataTopo} from "../sun/sun-data-topo";
import type {HilalData} from "./hilal-data";

/** Port `HisabAwalBulanResult` (persis_times/lib/src/model/awal_bulan/hisab_awal_bulan_result.dart). */
export interface HisabAwalBulanResult {
  jd: number;
  deltaT: number;

  geojdIjtimak: number;
  topojdIjtimak: number;

  sunsetJD: number;
  /** `null` bila Bulan tidak terbenam (moonTransitRiseSet = 0). */
  moonsetJD?: number | null;

  imkanMabimsStatus: number;
  imkanTurkiStatus: number;
  wujudHilalStatus: number;

  sunGeo: SunDataGeo;
  sunTopo: SunDataTopo;

  moonGeo: MoonDataGeo;
  moonTopo: MoonDataTopo;

  hilal: HilalData;
}
