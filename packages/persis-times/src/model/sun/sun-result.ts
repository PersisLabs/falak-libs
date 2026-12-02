/** Port `SunResult` (persis_times/lib/src/model/sun/sun_result.dart). Hasil `SunService.calculate`. */
export interface SunResult {
  jd: number;
  deltaT: number;

  // ── GEOSENTRIK ──
  geoLongitudeTrue: number;
  geoLongitudeApparent: number;
  geoLatitudeTrue: number;
  geoLatitudeApparent: number;

  geoDistanceKm: number;
  geoDistanceAu: number;
  geoDistanceEr: number;

  geoRightAscensionApparent: number;
  geoDeclinationApparent: number;

  geoGreenwichHourAngleApparent: number;
  geoLocalHourAngleApparent: number;

  geoAzimuthApparent: number;
  geoAltitudeApparent: number;

  geoHorizontalParallax: number;
  geoSemidiameter: number;

  equationOfTime: number;

  // ── TOPOSENTRIK ──
  topoLongitudeApparent: number;
  topoLatitudeApparent: number;
  topoRightAscensionApparent: number;
  topoDeclinationApparent: number;
  topoGreenwichHourAngleApparent: number;
  topoLocalHourAngleApparent: number;
  topoSemidiameterApparent: number;
  topoAzimuthApparent: number;

  // Tinggi toposentrik tanpa atmosfer
  topoAltitudeUpperAirless: number;
  topoAltitudeCenterAirless: number;
  topoAltitudeLowerAirless: number;

  // Tinggi toposentrik apparent
  topoAltitudeUpperApparent: number;
  topoAltitudeCenterApparent: number;
  topoAltitudeLowerApparent: number;

  // Tinggi toposentrik observed
  topoAltitudeUpperObserved: number;
  topoAltitudeCenterObserved: number;
  topoAltitudeLowerObserved: number;
}
