/** Port `SunDataTopo` (persis_times/lib/src/model/sun/sun_data_topo.dart). Data toposentrik Matahari. */
export interface SunDataTopo {
  longitudeApparent: number;
  latitudeApparent: number;

  rightAscension: number;
  declination: number;

  azimuth: number;

  altitudeAirlessUpper: number;
  altitudeAirlessCenter: number;
  altitudeAirlessLower: number;

  altitudeApparentUpper: number;
  altitudeApparentCenter: number;
  altitudeApparentLower: number;

  // CATATAN: ejaan "Observered" dipertahankan sesuai Dart.
  altitudeObserveredUpper: number;
  altitudeObserveredCenter: number;
  altitudeObserveredLower: number;

  semidiameter: number;

  greenwichHourAngle: number;
  localHourAngle: number;
}
