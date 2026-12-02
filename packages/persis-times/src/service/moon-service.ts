import {DynamicalTime} from "../core/astronomy/dynamical-time";
import {JulianDay} from "../core/astronomy/julian-day";
import {MoonDistance} from "../core/astronomy/moon-distance";
import {MoonFunction} from "../core/astronomy/moon-function";
import {MoonLatitude} from "../core/astronomy/moon-latitude";
import {MoonLongitude} from "../core/astronomy/moon-longitude";
import type {MoonResult} from "../model/moon/moon-result";
import type {EphemerisCalculateOptions} from "./sun-service";

/** Port `MoonService` (persis_times/lib/src/service/moon_service.dart): ephemeris Bulan. */
export class MoonService {
  private readonly _julianDay = new JulianDay();
  private readonly _dynamicalTime = new DynamicalTime();
  private readonly _moonLon = new MoonLongitude();
  private readonly _moonLat = new MoonLatitude();
  private readonly _moonDis = new MoonDistance();
  private readonly _moonData = new MoonFunction();

  calculate({
    tglM,
    blnM,
    thnM,
    jam,
    menit,
    detik,
    gLon,
    gLat,
    elev,
    tmZn,
    temp,
    pres,
    deltaTOverride,
  }: EphemerisCalculateOptions): MoonResult {
    const jamDes = jam + menit / 60.0 + detik / 3600.0;

    const jd = this._julianDay.kmjd(tglM, blnM, thnM, jamDes, tmZn);
    const dt = deltaTOverride ?? this._dynamicalTime.deltaT(jd);
    const m = this._moonData;

    const moonSet = m.moonTransitRiseSet(tglM, blnM, thnM, gLon, gLat, elev, tmZn, "SET", 2);
    const moonRise = m.moonTransitRiseSet(tglM, blnM, thnM, gLon, gLat, elev, tmZn, "RISE", 2);
    const moonTransit = m.moonTransitRiseSet(tglM, blnM, thnM, gLon, gLat, elev, tmZn, "TRANSIT", 2);

    const moonRiseJD =
      moonRise !== 0.0 ? this._julianDay.kmjd(tglM, blnM, thnM, 0.0, 0.0) + (moonRise - tmZn) / 24.0 : null;

    const moonTransitJD =
      moonTransit !== 0.0 ? this._julianDay.kmjd(tglM, blnM, thnM, 0.0, 0.0) + (moonTransit - tmZn) / 24.0 : null;

    const moonSetJD =
      moonSet !== 0.0 ? this._julianDay.kmjd(tglM, blnM, thnM, 0.0, 0.0) + (moonSet - tmZn) / 24.0 : null;

    return {
      jd,
      deltaT: dt,

      // ── GEOSENTRIK ──
      geoLongitudeTrue: this._moonLon.moonGeocentricLongitude(jd, dt, "True"),
      geoLongitudeApparent: this._moonLon.moonGeocentricLongitude(jd, dt, "Appa"),
      geoLatitudeTrue: this._moonLat.moonGeocentricLatitude(jd, dt, "True"),
      geoLatitudeApparent: this._moonLat.moonGeocentricLatitude(jd, dt, "Appa"),
      geoDistanceKm: this._moonDis.moonGeocentricDistance(jd, dt, "KM"),
      geoDistanceAu: this._moonDis.moonGeocentricDistance(jd, dt, "AU"),
      geoDistanceEr: this._moonDis.moonGeocentricDistance(jd, dt, "ER"),
      geoRightAscensionApparent: m.moonGeocentricRightAscension(jd, dt),
      geoDeclinationApparent: m.moonGeocentricDeclination(jd, dt),
      geoGreenwichHourAngleApparent: m.moonGeocentricGreenwichHourAngle(jd, dt),
      geoLocalHourAngleApparent: m.moonGeocentricLocalHourAngel(jd, dt, gLon),
      geoAzimuthApparent: m.moonGeocentricAzimuth(jd, dt, gLon, gLat),
      geoAltitudeApparent: m.moonGeocentricAltitude(jd, dt, gLon, gLat),
      geoHorizontalParallax: m.moonEquatorialHorizontalParallax(jd, dt),
      geoSemidiameter: m.moonGeocentricSemidiameter(jd, dt),
      geoPhaseAngle: m.moonGeocentricPhaseAngle(jd, dt),
      geoIlluminatedFraction: m.moonGeocentricDiskIlluminatedFraction(jd, dt),
      geoBrightLimbAngle: m.moonGeocentricBrightLimbAngle(jd, dt),
      geoSunElongation: m.moonSunGeocentricElongation(jd, dt),

      // ── TOPOSENTRIK ──
      topoLongitudeApparent: m.moonTopocentricLongitude(jd, dt, gLon, gLat, elev),
      topoLatitudeApparent: m.moonTopocentricLatitude(jd, dt, gLon, gLat, elev),
      topoRightAscensionApparent: m.moonTopocentricRightAscension(jd, dt, gLon, gLat, elev),
      topoDeclinationApparent: m.moonTopocentricDeclination(jd, dt, gLon, gLat, elev),
      topoGreenwichHourAngleApparent: m.moonTopocentricGreenwichHourAngle(jd, dt, gLon, gLat, elev),
      topoLocalHourAngleApparent: m.moonTopocentricLocalHourAngel(jd, dt, gLon, gLat, elev),
      topoSemidiameterApparent: m.moonTopocentricSemidiameter(jd, dt, gLon, gLat, elev),
      topoPhaseAngleApparent: m.moonTopocentricPhaseAngle(jd, dt, gLon, gLat, elev),
      topoIlluminatedFractionApparent: m.moonTopocentricDiskIlluminatedFraction(jd, dt, gLon, gLat, elev),
      topoBrightLimbAngleApparent: m.moonTopocentricBrightLimbAngle(jd, dt, gLon, gLat, elev),
      topoAzimuthApparent: m.moonTopocentricAzimuth(jd, dt, gLon, gLat, elev),

      // Tanpa atmosfer
      topoAltitudeUpperAirless: m.moonTopocentricAltitude(jd, dt, gLon, gLat, elev, pres, temp, "htu"),
      topoAltitudeCenterAirless: m.moonTopocentricAltitude(jd, dt, gLon, gLat, elev, pres, temp, "htc"),
      topoAltitudeLowerAirless: m.moonTopocentricAltitude(jd, dt, gLon, gLat, elev, pres, temp, "htl"),

      // Apparent
      topoAltitudeUpperApparent: m.moonTopocentricAltitude(jd, dt, gLon, gLat, elev, pres, temp, "htau"),
      topoAltitudeCenterApparent: m.moonTopocentricAltitude(jd, dt, gLon, gLat, elev, pres, temp, "htac"),
      topoAltitudeLowerApparent: m.moonTopocentricAltitude(jd, dt, gLon, gLat, elev, pres, temp, "htal"),

      // Observed
      topoAltitudeUpperObserved: m.moonTopocentricAltitude(jd, dt, gLon, gLat, elev, pres, temp, "htou"),
      topoAltitudeCenterObserved: m.moonTopocentricAltitude(jd, dt, gLon, gLat, elev, pres, temp, "htoc"),
      topoAltitudeLowerObserved: m.moonTopocentricAltitude(jd, dt, gLon, gLat, elev, pres, temp, "htol"),

      topoSunElongationApparent: m.moonSunTopocentricElongation(jd, dt, gLon, gLat, elev),

      jdMoonRise: moonRiseJD,
      jdMoonTransit: moonTransitJD,
      jdMoonSet: moonSetJD,
    };
  }
}
