import type {SalatValue} from "./salat-value";

/** Port `SalatDailyResult` (persis_times/lib/src/model/salat/salat_daily_result.dart). */
export interface SalatDailyResult {
  subuh: SalatValue;
  syuruk: SalatValue;
  duha: SalatValue;
  zuhur: SalatValue;
  asar: SalatValue;
  magrib: SalatValue;
  isya: SalatValue;
  nisfuLail: SalatValue;
}
