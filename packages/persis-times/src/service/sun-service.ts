import {DynamicalTime} from "../core/astronomy/dynamical-time";
import {JulianDay} from "../core/astronomy/julian-day";
import {SunFunction} from "../core/astronomy/sun-function";
import type {SunResult} from "../model/sun/sun-result";

/** Opsi `SunService.calculate` / `MoonService.calculate` (parameter bernama Dart). */
export interface EphemerisCalculateOptions {
  tglM: number;
  blnM: number;
  thnM: number;
  jam: number;
  menit: number;
  detik: number;
  gLon: number;
  gLat: number;
  elev: number;
  tmZn: number;
  /** Suhu (°C). */
  temp: number;
  /** Tekanan udara (mbar). */
  pres: number;
  /** ΔT (detik) pengganti; bila tidak diisi dihitung dari `DynamicalTime.deltaT`. */
  deltaTOverride?: number | null;
}

/** Port `SunService` (persis_times/lib/src/service/sun_service.dart): ephemeris Matahari. */
export class SunService {
  private readonly _julianDay = new JulianDay();
  private readonly _dynamicalTime = new DynamicalTime();
  private readonly _sunData = new SunFunction();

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
  }: EphemerisCalculateOptions): SunResult {
    const jamDes = jam + menit / 60.0 + detik / 3600.0;

    const jd = this._julianDay.kmjd(tglM, blnM, thnM, jamDes, tmZn);
    const dt = deltaTOverride ?? this._dynamicalTime.deltaT(jd);
    const s = this._sunData;

    return {
      jd,
      deltaT: dt,

      // ── GEOSENTRIK ──
      geoLongitudeTrue: s.sunGeocentricLongitude(jd, dt, "True"),
      geoLongitudeApparent: s.sunGeocentricLongitude(jd, dt, "Appa"),
      geoLatitudeTrue: s.sunGeocentricLatitude(jd, dt),
      // CATATAN: Dart mengisi lintang apparent dengan nilai yang sama dengan lintang true.
      geoLatitudeApparent: s.sunGeocentricLatitude(jd, dt),
      geoDistanceKm: s.sunGeocentricDistance(jd, dt, "KM"),
      geoDistanceAu: s.sunGeocentricDistance(jd, dt, "AU"),
      geoDistanceEr: s.sunGeocentricDistance(jd, dt, "ER"),
      geoRightAscensionApparent: s.sunGeocentricRightAscension(jd, dt),
      geoDeclinationApparent: s.sunGeocentricDeclination(jd, dt),
      geoGreenwichHourAngleApparent: s.sunGeocentricGreenwichHourAngle(jd, dt),
      geoLocalHourAngleApparent: s.sunGeocentricLocalHourAngle(jd, dt, gLon),
      geoAzimuthApparent: s.sunGeocentricAzimuth(jd, dt, gLon, gLat),
      geoAltitudeApparent: s.sunGeocentricAltitude(jd, dt, gLon, gLat),
      geoHorizontalParallax: s.sunEquatorialHorizontalParallax(jd, dt),
      geoSemidiameter: s.sunGeocentricSemidiameter(jd, dt),

      // ── TOPOSENTRIK ──
      topoLongitudeApparent: s.sunTopocentricLongitude(jd, dt, gLon, gLat, elev),
      topoLatitudeApparent: s.sunTopocentricLatitude(jd, dt, gLon, gLat, elev),
      topoRightAscensionApparent: s.sunTopocentricRightAscension(jd, dt, gLon, gLat, elev),
      topoDeclinationApparent: s.sunTopocentricDeclination(jd, dt, gLon, gLat, elev),
      topoGreenwichHourAngleApparent: s.sunTopocentricGreenwichHourAngle(jd, dt, gLon, gLat, elev),
      topoLocalHourAngleApparent: s.sunTopocentricLocalHourAngel(jd, dt, gLon, gLat, elev),
      topoSemidiameterApparent: s.sunTopocentricSemidiameter(jd, dt, gLon, gLat, elev),
      topoAzimuthApparent: s.sunTopocentricAzimuth(jd, dt, gLon, gLat, elev),

      // Tanpa atmosfer
      topoAltitudeUpperAirless: s.sunTopocentricAltitude(jd, dt, gLon, gLat, elev, pres, temp, "htu"),
      topoAltitudeCenterAirless: s.sunTopocentricAltitude(jd, dt, gLon, gLat, elev, pres, temp, "htc"),
      topoAltitudeLowerAirless: s.sunTopocentricAltitude(jd, dt, gLon, gLat, elev, pres, temp, "htl"),

      // Apparent
      topoAltitudeUpperApparent: s.sunTopocentricAltitude(jd, dt, gLon, gLat, elev, pres, temp, "htau"),
      topoAltitudeCenterApparent: s.sunTopocentricAltitude(jd, dt, gLon, gLat, elev, pres, temp, "htac"),
      topoAltitudeLowerApparent: s.sunTopocentricAltitude(jd, dt, gLon, gLat, elev, pres, temp, "htal"),

      // Observed
      topoAltitudeUpperObserved: s.sunTopocentricAltitude(jd, dt, gLon, gLat, elev, pres, temp, "htou"),
      topoAltitudeCenterObserved: s.sunTopocentricAltitude(jd, dt, gLon, gLat, elev, pres, temp, "htoc"),
      topoAltitudeLowerObserved: s.sunTopocentricAltitude(jd, dt, gLon, gLat, elev, pres, temp, "htol"),

      equationOfTime: s.equationOfTime(jd, dt),
    };
  }
}
