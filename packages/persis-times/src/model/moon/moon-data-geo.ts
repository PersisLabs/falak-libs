/** Port `MoonDataGeo` (persis_times/lib/src/model/moon/moon_data_geo.dart). Data geosentrik Bulan. */
export interface MoonDataGeo {
  longitudeTrue: number;
  longitudeApparent: number;
  latitudeTrue: number;
  latitudeApparent: number;

  rightAscension: number;
  declination: number;

  distanceAU: number;
  distanceKm: number;
  distanceER: number;

  greenwichHourAngle: number;
  localHourAngle: number;
  horizontalParallax: number;
  semidiameter: number;

  azimuth: number;
  altitude: number;

  phaseAngle: number;
  diskIlluminationFraction: number;
  brightLimbAngle: number;
}
