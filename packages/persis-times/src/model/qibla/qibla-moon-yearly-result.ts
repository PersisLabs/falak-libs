import type {QiblaEventResult} from "./qibla-event-result";

/** Port `QiblaMoonYearlyEvent` (persis_times/lib/src/model/qibla/qibla_moon_yearly_result.dart). */
export interface QiblaMoonYearlyEvent {
  tahun: number;
  events: QiblaEventResult[];
}

/** Port `QiblaMoonYearlyResult`. */
export interface QiblaMoonYearlyResult {
  data: QiblaMoonYearlyEvent[];
}
