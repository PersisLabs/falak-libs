/** Port `SunDataGeo` (persis_times/lib/src/model/sun/sun_data_geo.dart). Data geosentrik Matahari. */
export interface SunDataGeo {
  longitudeTrue: number;
  longitudeApparent: number;
  latitudeTrue: number;
  latitudeApparent: number;

  rightAscension: number;
  declination: number;

  greenwichApparentSiderealTime: number;
  localApparentSiderealTime: number;

  greenwichHourAngle: number;
  localHourAngle: number;

  azimuth: number;
  altitude: number;

  distanceAU: number;
  distanceKm: number;
  distanceER: number;

  semidiameter: number;
  horizontalParallax: number;
}
