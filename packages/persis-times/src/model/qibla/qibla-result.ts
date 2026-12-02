import type {QiblaEventResult} from "./qibla-event-result";

/** Port `QiblaResult` (persis_times/lib/src/model/qibla/qibla_result.dart). */
export interface QiblaResult {
  arahSpherical: number;
  arahEllipsoid: number;
  arahVincenty: number;

  jarakSphericalKm: number;
  jarakEllipsoidKm: number;
  jarakVincentyKm: number;

  bayangan1: number | null;
  bayangan2: number | null;

  rashdul1: QiblaEventResult;
  rashdul2: QiblaEventResult;

  antipoda1: QiblaEventResult;
  antipoda2: QiblaEventResult;
}
