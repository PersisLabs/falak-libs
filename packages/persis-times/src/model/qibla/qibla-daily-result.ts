/** Port `QiblaDailyShadow` (persis_times/lib/src/model/qibla/qibla_daily_result.dart). */
export interface QiblaDailyShadow {
  tanggal: string;
  bayangan1: number;
  bayangan2: number;
}

/** Port `QiblaDailyResult`. */
export interface QiblaDailyResult {
  data: QiblaDailyShadow[];
}
