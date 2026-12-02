/** Port `MoonDataTopo` (persis_times/lib/src/model/moon/moon_data_topo.dart). Data toposentrik Bulan. */
export interface MoonDataTopo {
  longitudeApparent: number;
  latitudeApparent: number;

  rightAscension: number;
  declination: number;

  greenwichHourAngle: number;
  localHourAngle: number;
  horizontalParallax: number;
  semidiameter: number;

  azimuth: number;

  altitudeAirlessUpper: number;
  altitudeAirlessCenter: number;
  altitudeAirlessLower: number;

  altitudeApparentUpper: number;
  altitudeApparentCenter: number;
  altitudeApparentLower: number;

  altitudeObservedUpper: number;
  altitudeObservedCenter: number;
  altitudeObservedLower: number;

  phaseAngle: number;
  diskIlluminationFraction: number;
  brightLimbAngle: number;
}
