import {dround} from "../core/dart";
import {DynamicalTime} from "../core/astronomy/dynamical-time";
import {JulianDay} from "../core/astronomy/julian-day";
import {MathFunction} from "../core/math/math-utils";
import {MoonFunction} from "../core/astronomy/moon-function";
import {SunFunction} from "../core/astronomy/sun-function";
import {TimeScale} from "../core/astronomy/time-scale";

import {LunarBesselianResult} from "../model/lunar-eclipse/lunar-besselian-result";
import type {LunarEclipseGlobalResult} from "../model/lunar-eclipse/lunar-eclipse-global-result";
import type {LunarEclipseLocalResult} from "../model/lunar-eclipse/lunar-eclipse-local-result";
import type {LunarEclipseGlobalSummary} from "../model/lunar-eclipse/lunar-eclipse-global-range-result";
import type {LunarEclipseLocalSummary} from "../model/lunar-eclipse/lunar-eclipse-local-range-result";
import type {EclipseEphemerisBody} from "../model/helper-eclipse/helper-eclipse";

/** Port `LunarEclipseService` (persis_times/lib/src/service/lunar_eclipse_service.dart). Hisab gerhana Bulan dengan elemen Besselian. */
export class LunarEclipseService {
  readonly julDay = new JulianDay();
  readonly dyTme = new DynamicalTime();

  readonly sn = new SunFunction();
  readonly mf = new MathFunction();
  readonly mo = new MoonFunction();

  /** Elemen Besselian gerhana Bulan untuk bulan Hijriah `blnH`/`thnH`; `null` bila tidak ada gerhana. */
  lBesselian(blnH: number, thnH: number): LunarBesselianResult | null {
    const mf = this.mf;
    const sn = this.sn;
    const mo = this.mo;

    const jdEclipse1 = mo.jdeEclipseModified(blnH, thnH, 2);
    if (jdEclipse1 <= 0) return null;

    const jdEclipse2 =
      mf.floor(jdEclipse1) + dround((jdEclipse1 - mf.floor(jdEclipse1)) * 24) / 24.0;

    const t0 = mf.mod(dround(((jdEclipse2 + 0.5) - mf.floor(jdEclipse2 + 0.5)) * 24), 24.0);

    const dT = this.dyTme.deltaT(jdEclipse2);

    // ---------------- Data Matahari ----------------
    const aRsM2 = sn.sunGeocentricRightAscension(jdEclipse2 - 2 / 24, 0);
    const aRsM1 = sn.sunGeocentricRightAscension(jdEclipse2 - 1 / 24, 0);
    const aRs00 = sn.sunGeocentricRightAscension(jdEclipse2, 0);
    const aRsP1 = sn.sunGeocentricRightAscension(jdEclipse2 + 1 / 24, 0);
    const aRsP2 = sn.sunGeocentricRightAscension(jdEclipse2 + 2 / 24, 0);

    const dsM2 = sn.sunGeocentricDeclination(jdEclipse2 - 2 / 24, 0);
    const dsM1 = sn.sunGeocentricDeclination(jdEclipse2 - 1 / 24, 0);
    const ds00 = sn.sunGeocentricDeclination(jdEclipse2, 0);
    const dsP1 = sn.sunGeocentricDeclination(jdEclipse2 + 1 / 24, 0);
    const dsP2 = sn.sunGeocentricDeclination(jdEclipse2 + 2 / 24, 0);

    const ssM2 = sn.sunGeocentricSemidiameter(jdEclipse2 - 2 / 24, 0);
    const ssM1 = sn.sunGeocentricSemidiameter(jdEclipse2 - 1 / 24, 0);
    const ss00 = sn.sunGeocentricSemidiameter(jdEclipse2, 0);
    const ssP1 = sn.sunGeocentricSemidiameter(jdEclipse2 + 1 / 24, 0);
    const ssP2 = sn.sunGeocentricSemidiameter(jdEclipse2 + 2 / 24, 0);

    const hpsM2 = sn.sunEquatorialHorizontalParallax(jdEclipse2 - 2 / 24, 0);
    const hpsM1 = sn.sunEquatorialHorizontalParallax(jdEclipse2 - 1 / 24, 0);
    const hps00 = sn.sunEquatorialHorizontalParallax(jdEclipse2, 0);
    const hpsP1 = sn.sunEquatorialHorizontalParallax(jdEclipse2 + 1 / 24, 0);
    const hpsP2 = sn.sunEquatorialHorizontalParallax(jdEclipse2 + 2 / 24, 0);

    // ---------------- Data Bulan ----------------
    const aRmM2 = mo.moonGeocentricRightAscension(jdEclipse2 - 2 / 24, 0);
    const aRmM1 = mo.moonGeocentricRightAscension(jdEclipse2 - 1 / 24, 0);
    const aRm00 = mo.moonGeocentricRightAscension(jdEclipse2, 0);
    const aRmP1 = mo.moonGeocentricRightAscension(jdEclipse2 + 1 / 24, 0);
    const aRmP2 = mo.moonGeocentricRightAscension(jdEclipse2 + 2 / 24, 0);

    const dmM2 = mo.moonGeocentricDeclination(jdEclipse2 - 2 / 24, 0);
    const dmM1 = mo.moonGeocentricDeclination(jdEclipse2 - 1 / 24, 0);
    const dm00 = mo.moonGeocentricDeclination(jdEclipse2, 0);
    const dmP1 = mo.moonGeocentricDeclination(jdEclipse2 + 1 / 24, 0);
    const dmP2 = mo.moonGeocentricDeclination(jdEclipse2 + 2 / 24, 0);

    const smM2 = mo.moonGeocentricSemidiameter(jdEclipse2 - 2 / 24, 0);
    const smM1 = mo.moonGeocentricSemidiameter(jdEclipse2 - 1 / 24, 0);
    const sm00 = mo.moonGeocentricSemidiameter(jdEclipse2, 0);
    const smP1 = mo.moonGeocentricSemidiameter(jdEclipse2 + 1 / 24, 0);
    const smP2 = mo.moonGeocentricSemidiameter(jdEclipse2 + 2 / 24, 0);

    const muM2 = mo.moonGeocentricGreenwichHourAngle(jdEclipse2 - 2 / 24, 0);
    const muM1 = mo.moonGeocentricGreenwichHourAngle(jdEclipse2 - 1 / 24, 0);
    const mu00 = mo.moonGeocentricGreenwichHourAngle(jdEclipse2, 0);
    const muP1 = mo.moonGeocentricGreenwichHourAngle(jdEclipse2 + 1 / 24, 0);
    const muP2 = mo.moonGeocentricGreenwichHourAngle(jdEclipse2 + 2 / 24, 0);

    const hpmM2 = mo.moonEquatorialHorizontalParallax(jdEclipse2 - 2 / 24, 0);
    const hpmM1 = mo.moonEquatorialHorizontalParallax(jdEclipse2 - 1 / 24, 0);
    const hpm00 = mo.moonEquatorialHorizontalParallax(jdEclipse2, 0);
    const hpmP1 = mo.moonEquatorialHorizontalParallax(jdEclipse2 + 1 / 24, 0);
    const hpmP2 = mo.moonEquatorialHorizontalParallax(jdEclipse2 + 2 / 24, 0);

    // -----Transformasi Equatorial ke Rektangular/Kartesius 3d: (x,y,z)-----
    const aM2 = mf.mod(aRsM2 + 180, 360);
    const aM1 = mf.mod(aRsM1 + 180, 360);
    const a00 = mf.mod(aRs00 + 180, 360);
    const aP1 = mf.mod(aRsP1 + 180, 360);
    const aP2 = mf.mod(aRsP2 + 180, 360);

    const dM2 = -dsM2;
    const dM1 = -dsM1;
    const d00 = -ds00;
    const dP1 = -dsP1;
    const dP2 = -dsP2;

    const e = (aRm: number, a: number, d: number): number =>
      0.25 * (aRm - a) * Math.sin(mf.rad(2 * d)) * Math.sin(mf.rad(aRm - a));

    const eM2 = e(aRmM2, aM2, dM2);
    const eM1 = e(aRmM1, aM1, dM1);
    const e00 = e(aRm00, a00, d00);
    const eP1 = e(aRmP1, aP1, dP1);
    const eP2 = e(aRmP2, aP2, dP2);

    const f1 = (hpm: number, hps: number, ss: number): number => 1.01 * hpm + hps + ss;
    const f2 = (hpm: number, hps: number, ss: number): number => 1.01 * hpm + hps - ss;

    const f1M2 = f1(hpmM2, hpsM2, ssM2);
    const f1M1 = f1(hpmM1, hpsM1, ssM1);
    const f100 = f1(hpm00, hps00, ss00);
    const f1P1 = f1(hpmP1, hpsP1, ssP1);
    const f1P2 = f1(hpmP2, hpsP2, ssP2);

    const f2M2 = f2(hpmM2, hpsM2, ssM2);
    const f2M1 = f2(hpmM1, hpsM1, ssM1);
    const f200 = f2(hpm00, hps00, ss00);
    const f2P1 = f2(hpmP1, hpsP1, ssP1);
    const f2P2 = f2(hpmP2, hpsP2, ssP2);

    const x = (aRm: number, a: number, dm: number): number => (aRm - a) * Math.cos(mf.rad(dm));

    const y = (dm: number, d: number, e: number): number => dm - d + e;

    const xM2 = x(aRmM2, aM2, dmM2);
    const xM1 = x(aRmM1, aM1, dmM1);
    const x00 = x(aRm00, a00, dm00);
    const xP1 = x(aRmP1, aP1, dmP1);
    const xP2 = x(aRmP2, aP2, dmP2);

    const yM2 = y(dmM2, dM2, eM2);
    const yM1 = y(dmM1, dM1, eM1);
    const y00 = y(dm00, d00, e00);
    const yP1 = y(dmP1, dP1, eP1);
    const yP2 = y(dmP2, dP2, eP2);

    const i5 = (m2: number, m1: number, z0: number, p1: number, p2: number): number[] => [
      mf.interp5(m2, m1, z0, p1, p2, 0),
      mf.interp5(m2, m1, z0, p1, p2, 1),
      mf.interp5(m2, m1, z0, p1, p2, 2),
      mf.interp5(m2, m1, z0, p1, p2, 3),
      mf.interp5(m2, m1, z0, p1, p2, 4),
    ];

    return new LunarBesselianResult({
      jde: jdEclipse2,
      deltaT: dT,
      t0: t0,
      x: i5(xM2, xM1, x00, xP1, xP2),
      y: i5(yM2, yM1, y00, yP1, yP2),
      f1: i5(f1M2, f1M1, f100, f1P1, f1P2),
      f2: i5(f2M2, f2M1, f200, f2P1, f2P2),
      sm: i5(smM2, smM1, sm00, smP1, smP2),
      mu: i5(muM2, muM1, mu00, muP1, muP2),
      hp: i5(hpmM2, hpmM1, hpm00, hpmP1, hpmP2),
      d: i5(dM2, dM1, d00, dP1, dP2),
      dm: i5(dmM2, dmM1, dm00, dmP1, dmP2),
    });
  }

  /**
   * Gerhana Bulan untuk lokasi pengamat (kontak, azimut & altitude Bulan toposentrik).
   * CATATAN: `tmZn` tidak dipakai di Dart, dan `ada` selalu `true` walaupun Bulan di bawah ufuk.
   */
  lunarEclipseLocal({
    blnH,
    thnH,
    gLon,
    gLat,
    elev,
    pres,
    temp,
    tmZn: _tmZn,
  }: {
    blnH: number;
    thnH: number;
    gLon: number;
    gLat: number;
    elev: number;
    pres: number;
    temp: number;
    tmZn: number;
  }): LunarEclipseLocalResult | null {
    const mf = this.mf;
    const bessel = this.lBesselian(blnH, thnH);
    if (bessel === null || !bessel.isValid) return null;

    const dt = bessel.deltaT;
    const jdE2 = bessel.jde;
    const t0 = bessel.t0;

    const x = bessel.x;
    const y = bessel.y;
    const f1c = bessel.f1;
    const f2c = bessel.f2;
    const smc = bessel.sm;

    let t = 0.0;
    let tx = 0.0;

    let xVal: number | null = null;
    let yVal: number | null = null;
    let xDer: number | null = null;
    let yDer: number | null = null;
    let f1: number | null = null;
    let f2: number | null = null;
    let sm: number | null = null;

    // =====================================
    // ITERASI TENGAH GERHANA
    // =====================================

    for (let i = 0; i < 3; i++) {
      t += tx;

      const t2 = t * t;
      const t3 = t2 * t;
      const t4 = t2 * t2;

      xVal = x[0]! + x[1]! * t + x[2]! * t2 + x[3]! * t3 + x[4]! * t4;
      yVal = y[0]! + y[1]! * t + y[2]! * t2 + y[3]! * t3 + y[4]! * t4;

      xDer = x[1]! + 2 * x[2]! * t + 3 * x[3]! * t2 + 4 * x[4]! * t3;
      yDer = y[1]! + 2 * y[2]! * t + 3 * y[3]! * t2 + 4 * y[4]! * t3;

      f1 = f1c[0]! + f1c[1]! * t + f1c[2]! * t2 + f1c[3]! * t3 + f1c[4]! * t4;
      f2 = f2c[0]! + f2c[1]! * t + f2c[2]! * t2 + f2c[3]! * t3 + f2c[4]! * t4;
      sm = smc[0]! + smc[1]! * t + smc[2]! * t2 + smc[3]! * t3 + smc[4]! * t4;

      const n2 = xDer * xDer + yDer * yDer;
      if (n2 === 0.0) return null;

      tx = -(xVal * xDer + yVal * yDer) / n2;
    }

    if (xVal === null || yVal === null || xDer === null || yDer === null || f1 === null || f2 === null || sm === null) {
      return null;
    }

    const n = Math.sqrt(xDer * xDer + yDer * yDer);
    if (n === 0.0) return null;

    const d = Math.sqrt(xVal * xVal + yVal * yVal);

    const l1 = f1 + sm;
    const l2 = f2 + sm;
    const l3 = f2 - sm;

    const testP = l1 * l1 - d * d;
    if (testP <= 0) return null;

    const testU = l2 * l2 - d * d;
    const testT = l3 * l3 - d * d;

    const hasUmbral = testU > 0;
    const hasTotal = testT > 0;

    const tm1: number | null = testP > 0 ? Math.sqrt(testP) / n : null;
    const tm2 = hasUmbral ? Math.sqrt(testU) / n : null;
    const tm3 = hasTotal ? Math.sqrt(testT) / n : null;

    // =====================================
    // KONVERSI JD
    // =====================================

    const jdBase = mf.floor(jdE2 + 0.5) - 0.5;
    const mx = jdBase + (t0 + t) / 24 - dt / 86400;

    let p1: number | null = null;
    let p4: number | null = null;
    let u1: number | null = null;
    let u2: number | null = null;
    let u3: number | null = null;
    let u4: number | null = null;

    if (tm1 !== null) {
      p1 = jdBase + (t0 + t - tm1) / 24 - dt / 86400;
      p4 = jdBase + (t0 + t + tm1) / 24 - dt / 86400;
    }

    if (tm2 !== null) {
      u1 = jdBase + (t0 + t - tm2) / 24 - dt / 86400;
      u4 = jdBase + (t0 + t + tm2) / 24 - dt / 86400;
    }

    if (tm3 !== null) {
      u2 = jdBase + (t0 + t - tm3) / 24 - dt / 86400;
      u3 = jdBase + (t0 + t + tm3) / 24 - dt / 86400;
    }

    // =====================================
    // DURASI
    // =====================================

    const durP = tm1 !== null ? 2 * tm1 : null;
    const durU = tm2 !== null ? 2 * tm2 : null;
    const durT = tm3 !== null ? 2 * tm3 : null;

    // =====================================
    // MAGNITUDE
    // =====================================

    const magPen = (l1 - d) / (2 * sm);
    const magUmb = hasUmbral ? (l2 - d) / (2 * sm) : null;

    const radPen = l1 - sm;
    const radUmb = hasUmbral ? l2 - sm : null;

    const jenis = hasTotal
      ? "GERHANA BULAN TOTAL"
      : hasUmbral
        ? "GERHANA BULAN SEBAGIAN"
        : "GERHANA BULAN PENUMBRAL";

    // Dart membuat instance lokal baru (menutupi field kelas).
    const mo = new MoonFunction();
    const sn = new SunFunction();

    // =====================================
    // AZIMUTH & ALTITUDE (pakai pres & temp)
    // =====================================

    const alt = (jd: number | null): number | null =>
      jd === null ? null : mo.moonTopocentricAltitude(jd, dt, gLon, gLat, elev, pres, temp, "htoc");

    const az = (jd: number | null): number | null =>
      jd === null ? null : mo.moonTopocentricAzimuth(jd, dt, gLon, gLat, elev);

    const azmP1 = az(p1);
    const azmU1 = az(u1);
    const azmU2 = az(u2);
    const azmMax = az(mx);
    const azmU3 = az(u3);
    const azmU4 = az(u4);
    const azmP4 = az(p4);

    const altP1 = alt(p1);
    const altU1 = alt(u1);
    const altU2 = alt(u2);
    const altMax = alt(mx);
    const altU3 = alt(u3);
    const altU4 = alt(u4);
    const altP4 = alt(p4);

    // =====================================
    // DATA EPHEMERIS SAAT PUNCAK
    // =====================================

    const {sunData, moonData} = this.ephemerisAtMax(mx, sn, mo);

    // =====================================
    // RETURN
    // =====================================

    return {
      isValid: true,
      ada: true,

      p1,
      u1,
      u2,
      mx,
      u3,
      u4,
      p4,

      azmP1,
      azmU1,
      azmU2,
      azmMx: azmMax,
      azmU3,
      azmU4,
      azmP4,

      altP1,
      altU1,
      altU2,
      altMx: altMax,
      altU3,
      altU4,
      altP4,

      durasiPenumbral: durP,
      durasiUmbral: durU,
      durasiTotal: durT,
      magnitudePenumbral: magPen,
      magnitudeUmbral: magUmb,
      radiusPenumbral: radPen,
      radiusUmbral: radUmb,

      sun: sunData,
      moon: moonData,

      besselian: bessel,
      deltaT: dt,

      jenis,
    };
  }

  /** Gerhana Bulan global (geosentrik) untuk bulan Hijriah `blnH`/`thnH`; `null` bila tidak ada gerhana. */
  lunarEclipseGlobal({blnH, thnH}: {blnH: number; thnH: number}): LunarEclipseGlobalResult | null {
    const mf = this.mf;
    const bessel = this.lBesselian(blnH, thnH);
    if (bessel === null || !bessel.isValid) return null;

    const dt = bessel.deltaT;
    const jdE2 = bessel.jde;
    const t0 = bessel.t0;

    const x = bessel.x;
    const y = bessel.y;
    const f1c = bessel.f1;
    const f2c = bessel.f2;
    const smc = bessel.sm;

    let t = 0.0;
    let tx = 0.0;

    let xVal: number | null = null;
    let yVal: number | null = null;
    let xDer: number | null = null;
    let yDer: number | null = null;
    let f1: number | null = null;
    let f2: number | null = null;
    let sm: number | null = null;

    // =====================================
    // ITERASI TENGAH GERHANA
    // =====================================

    for (let i = 0; i < 3; i++) {
      t += tx;

      const t2 = t * t;
      const t3 = t2 * t;
      const t4 = t2 * t2;

      xVal = x[0]! + x[1]! * t + x[2]! * t2 + x[3]! * t3 + x[4]! * t4;
      yVal = y[0]! + y[1]! * t + y[2]! * t2 + y[3]! * t3 + y[4]! * t4;

      xDer = x[1]! + 2 * x[2]! * t + 3 * x[3]! * t2 + 4 * x[4]! * t3;
      yDer = y[1]! + 2 * y[2]! * t + 3 * y[3]! * t2 + 4 * y[4]! * t3;

      f1 = f1c[0]! + f1c[1]! * t + f1c[2]! * t2 + f1c[3]! * t3 + f1c[4]! * t4;
      f2 = f2c[0]! + f2c[1]! * t + f2c[2]! * t2 + f2c[3]! * t3 + f2c[4]! * t4;
      sm = smc[0]! + smc[1]! * t + smc[2]! * t2 + smc[3]! * t3 + smc[4]! * t4;

      const n2 = xDer * xDer + yDer * yDer;
      if (n2 === 0.0) return null;

      tx = -(xVal * xDer + yVal * yDer) / n2;
    }

    if (xVal === null || yVal === null || xDer === null || yDer === null || f1 === null || f2 === null || sm === null) {
      return null;
    }

    const n = Math.sqrt(xDer * xDer + yDer * yDer);
    if (n === 0.0) return null;

    const d = Math.sqrt(xVal * xVal + yVal * yVal);

    const l1 = f1 + sm;
    const l2 = f2 + sm;
    const l3 = f2 - sm;

    const testP = l1 * l1 - d * d;
    if (testP <= 0) return null;

    const testU = l2 * l2 - d * d;
    const testT = l3 * l3 - d * d;

    const hasUmbral = testU > 0;
    const hasTotal = testT > 0;

    const tm1: number | null = testP > 0 ? Math.sqrt(testP) / n : null;
    const tm2 = hasUmbral ? Math.sqrt(testU) / n : null;
    const tm3 = hasTotal ? Math.sqrt(testT) / n : null;

    // =====================================
    // KONVERSI JD
    // =====================================

    const jdBase = mf.floor(jdE2 + 0.5) - 0.5;
    const mx = jdBase + (t0 + t) / 24 - dt / 86400;

    let p1: number | null = null;
    let p4: number | null = null;
    let u1: number | null = null;
    let u2: number | null = null;
    let u3: number | null = null;
    let u4: number | null = null;

    if (tm1 !== null) {
      p1 = jdBase + (t0 + t - tm1) / 24 - dt / 86400;
      p4 = jdBase + (t0 + t + tm1) / 24 - dt / 86400;
    }

    if (tm2 !== null) {
      u1 = jdBase + (t0 + t - tm2) / 24 - dt / 86400;
      u4 = jdBase + (t0 + t + tm2) / 24 - dt / 86400;
    }

    if (tm3 !== null) {
      u2 = jdBase + (t0 + t - tm3) / 24 - dt / 86400;
      u3 = jdBase + (t0 + t + tm3) / 24 - dt / 86400;
    }

    // =====================================
    // DURASI
    // =====================================

    const durP = tm1 !== null ? 2 * tm1 : null;
    const durU = tm2 !== null ? 2 * tm2 : null;
    const durT = tm3 !== null ? 2 * tm3 : null;

    // =====================================
    // MAGNITUDE
    // =====================================

    const magPen = (l1 - d) / (2 * sm);
    const magUmb = hasUmbral ? (l2 - d) / (2 * sm) : null;

    const radPen = l1 - sm;
    const radUmb = hasUmbral ? l2 - sm : null;

    let jenis: string;

    if (hasTotal) {
      jenis = "GERHANA BULAN TOTAL";
    } else if (hasUmbral) {
      jenis = "GERHANA BULAN SEBAGIAN";
    } else {
      jenis = "GERHANA BULAN PENUMBRAL";
    }

    // =====================================
    // DATA EPHEMERIS SAAT PUNCAK
    // =====================================

    const {sunData, moonData} = this.ephemerisAtMax(mx, this.sn, this.mo);

    // =====================================
    // RETURN
    // =====================================

    return {
      isValid: true,

      p1,
      u1,
      u2,
      mx,
      u3,
      u4,
      p4,

      durasiPenumbral: durP,
      durasiUmbral: durU,
      durasiTotal: durT,
      magnitudePenumbral: magPen,
      magnitudeUmbral: magUmb,
      radiusPenumbral: radPen,
      radiusUmbral: radUmb,

      besselian: bessel,

      sun: sunData,
      moon: moonData,

      jenis,
    };
  }

  // HISAB GERHANA BULAN GLOBAL PER RENTANG TAHUN

  /** Daftar gerhana Bulan global untuk tahun Hijriah `tahunAwalH`..`tahunAkhirH` (inklusif). */
  lunarEclipseGlobalRangeHijri({
    tahunAwalH,
    tahunAkhirH,
  }: {
    tahunAwalH: number;
    tahunAkhirH: number;
  }): LunarEclipseGlobalSummary[] {
    const hasil: LunarEclipseGlobalSummary[] = [];

    for (let thn = tahunAwalH; thn <= tahunAkhirH; thn++) {
      for (let bln = 1; bln <= 12; bln++) {
        const eclipse = this.lunarEclipseGlobal({blnH: bln, thnH: thn});

        if (eclipse === null || eclipse.isValid !== true) continue;

        hasil.push({
          tahunHijri: thn,
          bulanHijri: bln,
          p1: eclipse.p1,
          u1: eclipse.u1,
          u2: eclipse.u2,
          mx: eclipse.mx,
          u3: eclipse.u3,
          u4: eclipse.u4,
          p4: eclipse.p4,

          durasiUmbral: eclipse.durasiUmbral,
          durasiPenumbral: eclipse.durasiPenumbral,
          durasiTotal: eclipse.durasiTotal,

          besselian: eclipse.besselian ?? null,

          sun: eclipse.sun ?? null,
          moon: eclipse.moon ?? null,

          jenis: eclipse.jenis,
        });
      }
    }

    return hasil;
  }

  // GERHANA BULAN LOKAL PER RENTANG TAHUN

  /**
   * Daftar gerhana Bulan lokal untuk tahun Hijriah `tahunAwalH`..`tahunAkhirH` (inklusif).
   * Kontak dikonversi sesuai `timeScale`; azimut/altitude tidak ikut dikonversi.
   */
  lunarEclipseLocalRangeHijri({
    tahunAwalH,
    tahunAkhirH,
    gLon,
    gLat,
    elev,
    pres,
    temp,
    tmZn,
    timeScale,
  }: {
    tahunAwalH: number;
    tahunAkhirH: number;
    gLon: number;
    gLat: number;
    elev: number;
    pres: number;
    temp: number;
    tmZn: number;
    timeScale: TimeScale;
  }): LunarEclipseLocalSummary[] {
    const hasil: LunarEclipseLocalSummary[] = [];

    for (let thn = tahunAwalH; thn <= tahunAkhirH; thn++) {
      for (let bln = 1; bln <= 12; bln++) {
        const eclipse = this.lunarEclipseLocal({
          blnH: bln,
          thnH: thn,
          gLon,
          gLat,
          elev,
          pres,
          temp,
          tmZn,
        });

        if (eclipse === null || eclipse.ada !== true) continue;

        // ============================
        // Tentukan JD sesuai TimeScale
        // ============================
        // CATATAN: nilai kontak dari lunarEclipseLocal sudah dikurangi ΔT (UT), tetapi Dart
        // menganggapnya TD sehingga jdUT mengurangi ΔT sekali lagi. Dipertahankan demi paritas.
        const convert = (jd: number | null | undefined): number | null => {
          if (jd === null || jd === undefined) return null;
          switch (timeScale) {
            case TimeScale.jdTD:
              return jd; // sudah TD
            case TimeScale.jdUT:
              return jd - (eclipse.deltaT ?? 0) / 86400.0;
          }
        };

        const p1 = convert(eclipse.p1);
        const u1 = convert(eclipse.u1);
        const u2 = convert(eclipse.u2);
        const mx = convert(eclipse.mx);
        const u3 = convert(eclipse.u3);
        const u4 = convert(eclipse.u4);
        const p4 = convert(eclipse.p4);

        hasil.push({
          tahunHijri: thn,
          bulanHijri: bln,

          // Kontak (JD) - sudah dikonversi TimeScale
          p1,
          u1,
          u2,
          mx,
          u3,
          u4,
          p4,

          // Altitude (nilai sebenarnya, TIDAK ikut TimeScale)
          altP1: eclipse.altP1 ?? null,
          altU1: eclipse.altU1 ?? null,
          altU2: eclipse.altU2 ?? null,
          altMx: eclipse.altMx ?? null,
          altU3: eclipse.altU3 ?? null,
          altU4: eclipse.altU4 ?? null,
          altP4: eclipse.altP4 ?? null,

          // Azimuth (nilai sebenarnya, TIDAK ikut TimeScale)
          azmP1: eclipse.azmP1 ?? null,
          azmU1: eclipse.azmU1 ?? null,
          azmU2: eclipse.azmU2 ?? null,
          azmMx: eclipse.azmMx ?? null,
          azmU3: eclipse.azmU3 ?? null,
          azmU4: eclipse.azmU4 ?? null,
          azmP4: eclipse.azmP4 ?? null,

          // Durasi
          durasiUmbral: eclipse.durasiUmbral ?? null,
          durasiPenumbral: eclipse.durasiPenumbral ?? null,
          durasiTotal: eclipse.durasiTotal ?? null,

          // Magnitudo
          magnitudeUmbral: eclipse.magnitudeUmbral ?? null,
          magnitudePenumbral: eclipse.magnitudePenumbral ?? null,

          // Radius
          radiusUmbral: eclipse.radiusUmbral ?? null,
          radiusPenumbral: eclipse.radiusPenumbral ?? null,

          // Delta T
          deltaT: eclipse.deltaT ?? null,

          // Elemen Besselian
          besselian: eclipse.besselian ?? null,

          // Ephemeris saat puncak
          sunData: eclipse.sun ?? null,
          moonData: eclipse.moon ?? null,

          // Jenis gerhana
          jenis: eclipse.jenis,
        });
      }
    }
    return hasil;
  }

  /** Bagian "DATA EPHEMERIS SAAT PUNCAK" yang identik di Dart `lunarEclipseLocal` & `lunarEclipseGlobal`. */
  private ephemerisAtMax(
    mx: number,
    sn: SunFunction,
    mo: MoonFunction,
  ): {sunData: EclipseEphemerisBody | null; moonData: EclipseEphemerisBody | null} {
    const safe = (v: number | null): number | null => {
      if (v === null) return null;
      if (Number.isNaN(v) || !Number.isFinite(v)) return null;
      return v;
    };

    let sunData: EclipseEphemerisBody | null = null;
    let moonData: EclipseEphemerisBody | null = null;

    if (Number.isFinite(mx)) {
      const raS = safe(sn.sunGeocentricRightAscension(mx, 0));
      const dcS = safe(sn.sunGeocentricDeclination(mx, 0));
      const sdS = safe(sn.sunGeocentricSemidiameter(mx, 0));
      const hpS = safe(sn.sunEquatorialHorizontalParallax(mx, 0));

      const raM = safe(mo.moonGeocentricRightAscension(mx, 0));
      const dcM = safe(mo.moonGeocentricDeclination(mx, 0));
      const sdM = safe(mo.moonGeocentricSemidiameter(mx, 0));
      const hpM = safe(mo.moonEquatorialHorizontalParallax(mx, 0));

      sunData = {
        ra: raS !== null ? raS / 15.0 : null, // konversi ke jam
        dec: dcS,
        sd: sdS,
        hp: hpS,
      };

      moonData = {
        ra: raM !== null ? raM / 15.0 : null, // konversi ke jam
        dec: dcM,
        sd: sdM,
        hp: hpM,
      };
    }

    return {sunData, moonData};
  }
}
