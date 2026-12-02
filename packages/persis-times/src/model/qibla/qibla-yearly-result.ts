import type {QiblaEventResult} from "./qibla-event-result";

/** Port `QiblaYearlyEvent` (persis_times/lib/src/model/qibla/qibla_yearly_result.dart). */
export interface QiblaYearlyEvent {
  tahun: number;
  event1: QiblaEventResult;
  event2: QiblaEventResult;
}

/** Port `QiblaYearlyResult`. */
export interface QiblaYearlyResult {
  data: QiblaYearlyEvent[];
}
