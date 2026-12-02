/** Port `MoonResult` (persis_times/lib/src/model/moon/moon_result.dart). Hasil `MoonService.calculate`. */
export interface MoonResult {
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

  geoPhaseAngle: number;
  geoIlluminatedFraction: number;
  geoBrightLimbAngle: number;

  geoSunElongation: number;

  // ── TOPOSENTRIK ──
  topoLongitudeApparent: number;
  topoLatitudeApparent: number;
  topoRightAscensionApparent: number;
  topoDeclinationApparent: number;
  topoGreenwichHourAngleApparent: number;
  topoLocalHourAngleApparent: number;
  topoSemidiameterApparent: number;
  topoPhaseAngleApparent: number;
  topoIlluminatedFractionApparent: number;
  topoBrightLimbAngleApparent: number;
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

  /** Elongasi Bulan–Matahari toposentrik (apparent). */
  topoSunElongationApparent: number;

  /** JD terbit/transit/terbenam Bulan; `null` bila `moonTransitRiseSet` = 0. */
  jdMoonRise?: number | null;
  jdMoonTransit?: number | null;
  jdMoonSet?: number | null;
}
