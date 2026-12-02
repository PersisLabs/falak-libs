import {MathFunction} from "../math/math-utils";
import {DynamicalTime} from "./dynamical-time";
import {JulianDay} from "./julian-day";
import {NutationCalculator} from "./nutation-meeus";

/** Port `SunCalculator` (persis_times/lib/src/core/astronomy/sun_function_meeus.dart) — posisi Matahari VSOP87 tereduksi (Meeus bab 25 & 32). */
export class SunCalculator {
  readonly mf = new MathFunction();
  readonly nt = new NutationCalculator();
  readonly dt = new DynamicalTime();
  readonly julianDay = new JulianDay();

  // ═══════════════════════════════════════════════════════════════
  // ── CACHE ─────────────────────────────────────────────────────
  // earthHeliocentricLongitude, earthHeliocentricLatitude, dan
  // earthRadiusVector hanya bergantung pada `jd` (TIDAK ada deltaT
  // di versi Meeus ini — tau = (jd - 2451545)/365250 langsung dari
  // jd). Method2 lain (sunGeocentricLongitude, Latitude,
  // RightAscension, Declination, GreenwichHourAngle, equationOfTime,
  // Distance, Semidiameter, Parallax, dst) semuanya memanggil 1 atau
  // lebih dari 3 method ini dengan `jd` yang sama dalam satu iterasi
  // -> cache berbasis `jd` sudah cukup.
  // ═══════════════════════════════════════════════════════════════
  private cacheJdL: number | null = null;
  private cacheL: number | null = null;

  private cacheJdB: number | null = null;
  private cacheB: number | null = null;

  private cacheJdR: number | null = null;
  private cacheR: number | null = null;

  // ==========================================================================
  // EarthHeliocentricLongitude — DENGAN CACHE
  // ==========================================================================
  earthHeliocentricLongitude(jd: number): number {
    // ✅ Cek cache dulu
    if (this.cacheJdL === jd && this.cacheL !== null) {
      return this.cacheL!;
    }

    let tau = (jd - 2451545.0) / 365250.0;

    // L0
    let l0 = 0.0;
    l0 += 175347046 * Math.cos(0 + 0 * tau);
    l0 += 3341656 * Math.cos(4.6692568 + 6283.07585 * tau);
    l0 += 34894 * Math.cos(4.6261 + 12566.1517 * tau);
    l0 += 3497 * Math.cos(2.7441 + 5753.3849 * tau);
    l0 += 3418 * Math.cos(2.8289 + 3.5231 * tau);
    l0 += 3136 * Math.cos(3.6277 + 77713.7715 * tau);
    l0 += 2676 * Math.cos(4.4181 + 7860.4194 * tau);
    l0 += 2343 * Math.cos(6.1352 + 3930.2097 * tau);
    l0 += 1324 * Math.cos(0.7425 + 11506.7698 * tau);
    l0 += 1273 * Math.cos(2.0371 + 529.691 * tau);
    l0 += 1199 * Math.cos(1.1096 + 1577.3435 * tau);
    l0 += 990 * Math.cos(5.233 + 5884.927 * tau);
    l0 += 902 * Math.cos(2.045 + 26.298 * tau);
    l0 += 857 * Math.cos(3.508 + 398.149 * tau);
    l0 += 780 * Math.cos(1.179 + 5223.694 * tau);
    l0 += 753 * Math.cos(2.533 + 5507.553 * tau);
    l0 += 505 * Math.cos(4.583 + 18849.228 * tau);
    l0 += 492 * Math.cos(4.205 + 775.523 * tau);
    l0 += 357 * Math.cos(2.92 + 0.067 * tau);
    l0 += 317 * Math.cos(5.849 + 11790.629 * tau);
    l0 += 284 * Math.cos(1.899 + 796.298 * tau);
    l0 += 271 * Math.cos(0.315 + 10977.079 * tau);
    l0 += 243 * Math.cos(0.345 + 5486.778 * tau);
    l0 += 206 * Math.cos(4.806 + 2544.314 * tau);
    l0 += 205 * Math.cos(1.869 + 5573.143 * tau);
    l0 += 202 * Math.cos(2.458 + 6069.777 * tau);
    l0 += 156 * Math.cos(0.833 + 213.299 * tau);
    l0 += 132 * Math.cos(3.411 + 2942.463 * tau);
    l0 += 126 * Math.cos(1.083 + 20.775 * tau);
    l0 += 115 * Math.cos(0.645 + 0.98 * tau);
    l0 += 103 * Math.cos(0.636 + 4694.003 * tau);
    l0 += 102 * Math.cos(0.976 + 15720.839 * tau);
    l0 += 102 * Math.cos(4.267 + 7.114 * tau);
    l0 += 99 * Math.cos(6.21 + 2146.17 * tau);
    l0 += 98 * Math.cos(0.68 + 155.42 * tau);
    l0 += 86 * Math.cos(5.98 + 161000.69 * tau);
    l0 += 85 * Math.cos(1.3 + 6275.96 * tau);
    l0 += 85 * Math.cos(3.67 + 71430.7 * tau);
    l0 += 80 * Math.cos(1.81 + 17260.15 * tau);
    l0 += 79 * Math.cos(3.04 + 12036.46 * tau);
    l0 += 75 * Math.cos(1.76 + 5088.63 * tau);
    l0 += 74 * Math.cos(3.5 + 3154.69 * tau);
    l0 += 74 * Math.cos(4.68 + 801.82 * tau);
    l0 += 70 * Math.cos(0.83 + 9437.76 * tau);
    l0 += 62 * Math.cos(3.98 + 8827.39 * tau);
    l0 += 61 * Math.cos(1.82 + 7084.9 * tau);
    l0 += 57 * Math.cos(2.78 + 6286.6 * tau);
    l0 += 56 * Math.cos(4.39 + 14143.5 * tau);
    l0 += 56 * Math.cos(3.47 + 6279.55 * tau);
    l0 += 52 * Math.cos(0.19 + 12139.55 * tau);
    l0 += 52 * Math.cos(1.33 + 1748.02 * tau);
    l0 += 51 * Math.cos(0.28 + 5856.48 * tau);
    l0 += 49 * Math.cos(0.49 + 1194.45 * tau);
    l0 += 41 * Math.cos(5.37 + 8429.24 * tau);
    l0 += 41 * Math.cos(2.4 + 19651.05 * tau);
    l0 += 39 * Math.cos(6.17 + 10447.39 * tau);
    l0 += 37 * Math.cos(6.04 + 10213.29 * tau);
    l0 += 37 * Math.cos(2.57 + 1059.38 * tau);
    l0 += 36 * Math.cos(1.71 + 2352.87 * tau);
    l0 += 36 * Math.cos(1.78 + 6812.77 * tau);
    l0 += 33 * Math.cos(0.59 + 17789.85 * tau);
    l0 += 30 * Math.cos(0.44 + 83996.85 * tau);
    l0 += 30 * Math.cos(2.74 + 1349.87 * tau);
    l0 += 25 * Math.cos(3.16 + 4690.48 * tau);

    // L1
    let l1 = 0.0;
    l1 += 628331966747.0 * Math.cos(0 + 0 * tau);
    l1 += 206059 * Math.cos(2.678235 + 6283.07585 * tau);
    l1 += 4303 * Math.cos(2.6351 + 12566.1517 * tau);
    l1 += 425 * Math.cos(1.59 + 3.523 * tau);
    l1 += 119 * Math.cos(5.796 + 26.298 * tau);
    l1 += 109 * Math.cos(2.966 + 1577.344 * tau);
    l1 += 93 * Math.cos(2.59 + 18849.23 * tau);
    l1 += 72 * Math.cos(1.14 + 529.69 * tau);
    l1 += 68 * Math.cos(1.87 + 398.15 * tau);
    l1 += 67 * Math.cos(4.41 + 5507.55 * tau);
    l1 += 59 * Math.cos(2.89 + 5223.69 * tau);
    l1 += 56 * Math.cos(2.17 + 155.42 * tau);
    l1 += 45 * Math.cos(0.4 + 796.3 * tau);
    l1 += 36 * Math.cos(0.47 + 775.52 * tau);
    l1 += 29 * Math.cos(2.65 + 7.11 * tau);
    l1 += 21 * Math.cos(5.34 + 0.98 * tau);
    l1 += 19 * Math.cos(1.85 + 5486.78 * tau);
    l1 += 19 * Math.cos(4.97 + 213.3 * tau);
    l1 += 17 * Math.cos(2.99 + 6275.96 * tau);
    l1 += 16 * Math.cos(0.03 + 2544.31 * tau);
    l1 += 16 * Math.cos(1.43 + 2146.17 * tau);
    l1 += 15 * Math.cos(1.21 + 10977.08 * tau);
    l1 += 12 * Math.cos(2.83 + 1748.02 * tau);
    l1 += 12 * Math.cos(3.26 + 5088.63 * tau);
    l1 += 12 * Math.cos(5.27 + 1194.45 * tau);
    l1 += 12 * Math.cos(2.08 + 4694.0 * tau);
    l1 += 11 * Math.cos(0.77 + 553.57 * tau);
    l1 += 10 * Math.cos(1.3 + 6286.6 * tau);
    l1 += 10 * Math.cos(4.24 + 1349.87 * tau);
    l1 += 9 * Math.cos(2.7 + 242.73 * tau);
    l1 += 9 * Math.cos(5.64 + 951.72 * tau);
    l1 += 8 * Math.cos(5.3 + 2352.87 * tau);
    l1 += 6 * Math.cos(2.65 + 9437.76 * tau);
    l1 += 6 * Math.cos(4.67 + 4690.48 * tau);

    // L2
    let l2 = 0.0;
    l2 += 52919 * Math.cos(0 + 0 * tau);
    l2 += 8720 * Math.cos(1.0721 + 6283.0758 * tau);
    l2 += 309 * Math.cos(0.867 + 12566.152 * tau);
    l2 += 27 * Math.cos(0.05 + 3.52 * tau);
    l2 += 16 * Math.cos(5.19 + 26.3 * tau);
    l2 += 16 * Math.cos(3.68 + 155.42 * tau);
    l2 += 10 * Math.cos(0.76 + 18849.23 * tau);
    l2 += 9 * Math.cos(2.06 + 77713.77 * tau);
    l2 += 7 * Math.cos(0.83 + 775.52 * tau);
    l2 += 5 * Math.cos(4.66 + 1577.34 * tau);
    l2 += 4 * Math.cos(1.03 + 7.11 * tau);
    l2 += 4 * Math.cos(3.44 + 5573.14 * tau);
    l2 += 3 * Math.cos(5.14 + 796.3 * tau);
    l2 += 3 * Math.cos(6.05 + 5507.55 * tau);
    l2 += 3 * Math.cos(1.19 + 242.73 * tau);
    l2 += 3 * Math.cos(6.12 + 529.69 * tau);
    l2 += 3 * Math.cos(0.31 + 398.15 * tau);
    l2 += 3 * Math.cos(2.28 + 553.57 * tau);
    l2 += 2 * Math.cos(4.38 + 5223.69 * tau);
    l2 += 2 * Math.cos(3.75 + 0.98 * tau);

    // L3
    let l3 = 0.0;
    l3 += 289 * Math.cos(5.844 + 6283.076 * tau);
    l3 += 35 * Math.cos(0 + 0 * tau);
    l3 += 17 * Math.cos(5.49 + 12566.15 * tau);
    l3 += 3 * Math.cos(5.2 + 155.42 * tau);
    l3 += 1 * Math.cos(4.72 + 3.52 * tau);
    l3 += 1 * Math.cos(5.3 + 18849.23 * tau);
    l3 += 1 * Math.cos(5.97 + 242.73 * tau);

    // L4
    let l4 = 0.0;
    l4 += 114 * Math.cos(3.142 + 0 * tau);
    l4 += 8 * Math.cos(4.13 + 6283.08 * tau);
    l4 += 1 * Math.cos(3.84 + 12566.15 * tau);

    // L5
    let l5 = 0.0;
    l5 += 1 * Math.cos(3.14 + 0 * tau);

    let l =
        (l0 +
            l1 * tau +
            l2 * Math.pow(tau, 2) +
            l3 * Math.pow(tau, 3) +
            l4 * Math.pow(tau, 4) +
            l5 * Math.pow(tau, 5)) /
        100000000.0;
    l = this.mf.deg(l);
    l = this.mf.mod(l, 360.0);

    // ✅ Simpan ke cache sebelum return
    this.cacheJdL = jd;
    this.cacheL = l;
    return l;
  }

  // ==========================================================================
  // EarthHeliocentricLatitude — DENGAN CACHE
  // ==========================================================================
  earthHeliocentricLatitude(jd: number): number {
    // ✅ Cek cache dulu
    if (this.cacheJdB === jd && this.cacheB !== null) {
      return this.cacheB!;
    }

    let tau = (jd - 2451545.0) / 365250.0;

    // B0
    let b0 = 0.0;
    b0 += 280 * Math.cos(3.199 + 84334.662 * tau);
    b0 += 102 * Math.cos(5.422 + 5507.553 * tau);
    b0 += 80 * Math.cos(3.88 + 5223.69 * tau);
    b0 += 44 * Math.cos(3.7 + 2352.87 * tau);
    b0 += 32 * Math.cos(4.0 + 1577.34 * tau);

    // B1
    let b1 = 0.0;
    b1 += 9 * Math.cos(3.9 + 5507.55 * tau);
    b1 += 6 * Math.cos(1.73 + 5223.69 * tau);

    let b = (b0 + b1 * tau) / 100000000.0;
    b = this.mf.deg(b);

    // ✅ Simpan ke cache sebelum return
    this.cacheJdB = jd;
    this.cacheB = b;
    return b;
  }

  // ==========================================================================
  // EarthRadiusVector — DENGAN CACHE
  // ==========================================================================
  earthRadiusVector(jd: number): number {
    // ✅ Cek cache dulu
    if (this.cacheJdR === jd && this.cacheR !== null) {
      return this.cacheR!;
    }

    let tau = (jd - 2451545.0) / 365250.0;

    // R0
    let r0 = 0.0;
    r0 += 100013989 * Math.cos(0 + 0 * tau);
    r0 += 1670700 * Math.cos(3.0984635 + 6283.07585 * tau);
    r0 += 13956 * Math.cos(3.05525 + 12566.1517 * tau);
    r0 += 3084 * Math.cos(5.1985 + 77713.7715 * tau);
    r0 += 1628 * Math.cos(1.1739 + 5753.3849 * tau);
    r0 += 1576 * Math.cos(2.8469 + 7860.4194 * tau);
    r0 += 925 * Math.cos(5.453 + 11506.77 * tau);
    r0 += 542 * Math.cos(4.564 + 3930.21 * tau);
    r0 += 472 * Math.cos(3.661 + 5884.927 * tau);
    r0 += 346 * Math.cos(0.964 + 5507.553 * tau);
    r0 += 329 * Math.cos(5.9 + 5223.694 * tau);
    r0 += 307 * Math.cos(0.299 + 5573.143 * tau);
    r0 += 243 * Math.cos(4.273 + 11790.629 * tau);
    r0 += 212 * Math.cos(5.847 + 1577.344 * tau);
    r0 += 186 * Math.cos(5.022 + 10977.079 * tau);
    r0 += 175 * Math.cos(3.012 + 18849.228 * tau);
    r0 += 110 * Math.cos(5.055 + 5486.778 * tau);
    r0 += 98 * Math.cos(0.89 + 6069.78 * tau);
    r0 += 86 * Math.cos(5.69 + 15720.84 * tau);
    r0 += 86 * Math.cos(1.27 + 161000.69 * tau);
    r0 += 65 * Math.cos(0.27 + 17260.15 * tau);
    r0 += 63 * Math.cos(0.92 + 529.69 * tau);
    r0 += 57 * Math.cos(2.01 + 83996.85 * tau);
    r0 += 56 * Math.cos(5.24 + 71430.7 * tau);
    r0 += 49 * Math.cos(3.25 + 2544.31 * tau);
    r0 += 47 * Math.cos(2.58 + 775.52 * tau);
    r0 += 45 * Math.cos(5.54 + 9437.76 * tau);
    r0 += 43 * Math.cos(6.01 + 6275.96 * tau);
    r0 += 39 * Math.cos(5.36 + 4694.0 * tau);
    r0 += 38 * Math.cos(2.39 + 8827.39 * tau);
    r0 += 37 * Math.cos(0.83 + 19651.05 * tau);
    r0 += 37 * Math.cos(4.9 + 12139.55 * tau);
    r0 += 36 * Math.cos(1.67 + 12036.46 * tau);
    r0 += 35 * Math.cos(1.84 + 2942.46 * tau);
    r0 += 33 * Math.cos(0.24 + 7084.9 * tau);
    r0 += 32 * Math.cos(0.18 + 5088.63 * tau);
    r0 += 32 * Math.cos(1.78 + 398.15 * tau);
    r0 += 28 * Math.cos(1.21 + 6286.6 * tau);
    r0 += 28 * Math.cos(1.9 + 6279.55 * tau);
    r0 += 26 * Math.cos(4.59 + 10447.39 * tau);

    // R1
    let r1 = 0.0;
    r1 += 103019 * Math.cos(1.10749 + 6283.07585 * tau);
    r1 += 1721 * Math.cos(1.0644 + 12566.1517 * tau);
    r1 += 702 * Math.cos(3.142 + 0 * tau);
    r1 += 32 * Math.cos(1.02 + 18849.23 * tau);
    r1 += 31 * Math.cos(2.84 + 5507.55 * tau);
    r1 += 25 * Math.cos(1.32 + 5223.69 * tau);
    r1 += 18 * Math.cos(1.42 + 1577.34 * tau);
    r1 += 10 * Math.cos(5.91 + 10977.08 * tau);
    r1 += 9 * Math.cos(1.42 + 6275.96 * tau);
    r1 += 9 * Math.cos(0.27 + 5486.78 * tau);

    // R2
    let r2 = 0.0;
    r2 += 4359 * Math.cos(5.7846 + 6283.0758 * tau);
    r2 += 124 * Math.cos(5.579 + 12566.152 * tau);
    r2 += 12 * Math.cos(3.14 + 0 * tau);
    r2 += 9 * Math.cos(3.63 + 77713.77 * tau);
    r2 += 6 * Math.cos(1.87 + 5573.14 * tau);
    r2 += 3 * Math.cos(5.47 + 18849.23 * tau);

    // R3
    let r3 = 0.0;
    r3 += 145 * Math.cos(4.273 + 6283.076 * tau);
    r3 += 7 * Math.cos(3.92 + 12566.15 * tau);

    // R4
    let r4 = 0.0;
    r4 += 4 * Math.cos(2.56 + 6283.08 * tau);

    let r =
        (r0 +
            r1 * tau +
            r2 * Math.pow(tau, 2) +
            r3 * Math.pow(tau, 3) +
            r4 * Math.pow(tau, 4)) /
        100000000.0;

    // ✅ Simpan ke cache sebelum return
    this.cacheJdR = jd;
    this.cacheR = r;
    return r;
  }

  // ==========================================================================
  // SunGeocentricLongitude
  // ==========================================================================
  // CATATAN: parameter `deltaT` di method Meeus ini tidak dipakai (tau/T langsung dari `jd`), sama seperti Dart.
  sunGeocentricLongitude(jd: number, deltaT: number, optional: string): number {
    let l = this.earthHeliocentricLongitude(jd);
    let b = this.earthHeliocentricLatitude(jd);
    let theta = l + 180.0;
    theta = this.mf.mod(theta, 360.0);
    let beta = -b;

    // To True (Geometric) Geocentric Longitude with FK5 System
    let t = (jd - 2451545.0) / 36525.0;
    let lambdaPrime = theta - 1.397 * t - 0.00031 * Math.pow(t, 2);
    let deltaTheta =
        (-0.09033 +
            0.03916 *
                (Math.cos(this.mf.rad(lambdaPrime)) + Math.sin(this.mf.rad(lambdaPrime))) *
                Math.tan(this.mf.rad(beta))) /
        3600.0;
    let thetaFK5 = theta + deltaTheta;

    // To Apparent Geocentric Longitude
    let deltaPsi = this.nt.nutationInLongitude(jd);
    let aberration = (-20.489 / this.earthRadiusVector(jd)) / 3600.0;
    let lambda = thetaFK5 + deltaPsi + aberration;
    lambda = this.mf.mod(lambda, 360.0);

    switch (optional) {
      case "True":
        return thetaFK5;
      case "Appa":
        return lambda;
      default:
        return lambda;
    }
  }

  // ==========================================================================
  // SunGeocentricLatitude
  // ==========================================================================
  sunGeocentricLatitude(jd: number, deltaT: number, optional: string): number {
    let l = this.earthHeliocentricLongitude(jd);
    let b = this.earthHeliocentricLatitude(jd);
    let theta = l + 180.0;
    theta = this.mf.mod(theta, 360.0);
    let beta = -b;

    // To True (Geometric) Geocentric Latitude with FK5 System
    let t = (jd - 2451545.0) / 36525.0;
    let lambdaPrime = theta - 1.397 * t - 0.00031 * Math.pow(t, 2);
    let deltaBeta =
        (0.03916 * (Math.cos(this.mf.rad(lambdaPrime)) - Math.sin(this.mf.rad(lambdaPrime)))) /
        3600.0;
    let betaFK5 = beta + deltaBeta;

    switch (optional) {
      case "True":
        return betaFK5;
      case "Appa":
        return betaFK5;
      default:
        return betaFK5;
    }
  }

  // ==========================================================================
  // SunGeocentricDistance
  // ==========================================================================
  sunGeocentricDistance(jd: number, {optResult = ""}: {optResult?: string} = {}): number {
    let r = this.earthRadiusVector(jd);
    let result: number;

    const cleanOpt = optResult.replace(/ /g, "").toUpperCase();
    switch (cleanOpt) {
      case "AU":
        result = r;
        break;
      case "KM":
        result = r * 149597870.7;
        break;
      case "ER":
        result = r * 149597870.7 / 6371.0;
        break;
      default:
        result = r;
    }

    return result;
  }

  sunGeocentricRightAscension(jd: number, deltaT: number): number {
    const lambda = this.sunGeocentricLongitude(jd, deltaT, "Appa");
    const beta = this.sunGeocentricLatitude(jd, deltaT, "Appa");
    const epsilon = this.nt.obliquityOfEcliptic(jd);

    const alphaFK5 = this.mf.mod(
      this.mf.deg(
        Math.atan2(
          Math.sin(this.mf.rad(lambda)) * Math.cos(this.mf.rad(epsilon)) -
              Math.tan(this.mf.rad(beta)) * Math.sin(this.mf.rad(epsilon)),
          Math.cos(this.mf.rad(lambda)),
        ),
      ),
      360,
    );

    return alphaFK5;
  }

  sunGeocentricDeclination(jd: number, deltaT: number): number {
    const lambda = this.sunGeocentricLongitude(jd, deltaT, "Appa");
    const beta = this.sunGeocentricLatitude(jd, deltaT, "Appa");
    const epsilon = this.nt.obliquityOfEcliptic(jd);

    const deltaFK5 = this.mf.deg(
      Math.asin(
        Math.sin(this.mf.rad(beta)) * Math.cos(this.mf.rad(epsilon)) +
            Math.cos(this.mf.rad(beta)) * Math.sin(this.mf.rad(epsilon)) * Math.sin(this.mf.rad(lambda)),
      ),
    );

    return deltaFK5;
  }

  greenwichMeanSiderialTime(jd: number): number {
    const t = this.julianDay.jc(jd);
    const gmst = this.mf.mod(
      280.46061837 +
          360.98564736629 * (jd - 2451545.0) +
          0.000387933 * Math.pow(t, 2.0) -
          (Math.pow(t, 3) / 38710000),
      360,
    );
    return gmst;
  }

  greenwichApparentSiderialTime(jd: number, deltaT: number): number {
    let gmst = this.greenwichMeanSiderialTime(jd);
    let dPsi = this.nt.nutationInLongitude(jd);
    let eps = this.nt.obliquityOfEcliptic(jd);
    let gast = this.mf.mod(gmst + dPsi * Math.cos(this.mf.rad(eps)), 360.0);
    return gast;
  }

  localApparentSiderialTime(jd: number, deltaT: number, gLon: number): number {
    let gast = this.greenwichApparentSiderialTime(jd, deltaT);
    let last = this.mf.mod(gast + gLon, 360.0);
    return last;
  }

  sunGeocentricGreenwichHourAngle(jd: number, deltaT: number): number {
    const gast = this.greenwichApparentSiderialTime(jd, deltaT);
    const alpha = this.sunGeocentricRightAscension(jd, deltaT);
    const gha = this.mf.mod(gast - alpha, 360.0);
    return gha;
  }

  sunGeocentricLocalHourAngle(jd: number, deltaT: number, gLon: number): number {
    const gast = this.greenwichApparentSiderialTime(jd, deltaT);
    const alpha = this.sunGeocentricRightAscension(jd, deltaT);
    const lhaFK5 = this.mf.mod(gast + gLon - alpha, 360.0);
    return lhaFK5;
  }

  sunGeocentricAzimuth(jd: number, deltaT: number, gLon: number, gLat: number): number {
    const lha = this.sunGeocentricLocalHourAngle(jd, deltaT, gLon);
    const dec = this.sunGeocentricDeclination(jd, deltaT);
    const azm = this.mf.mod(
      this.mf.deg(
            Math.atan2(
              Math.sin(this.mf.rad(lha)),
              Math.cos(this.mf.rad(lha)) * Math.sin(this.mf.rad(gLat)) -
                  Math.tan(this.mf.rad(dec)) * Math.cos(this.mf.rad(gLat)),
            ),
          ) +
          180,
      360,
    );
    return azm;
  }

  sunGeocentricAltitude(jd: number, deltaT: number, gLon: number, gLat: number): number {
    const lha = this.sunGeocentricLocalHourAngle(jd, deltaT, gLon);
    const dec = this.sunGeocentricDeclination(jd, deltaT);
    const alt = this.mf.deg(
      Math.asin(
        Math.sin(this.mf.rad(gLat)) * Math.sin(this.mf.rad(dec)) +
            Math.cos(this.mf.rad(gLat)) * Math.cos(this.mf.rad(dec)) * Math.cos(this.mf.rad(lha)),
      ),
    );
    return alt;
  }

  sunGeocentricSemidiameter(jd: number, deltaT: number): number {
    let r = this.earthRadiusVector(jd);
    let s0 = 15 + 59.63 / 60; // 15'59.63" dalam menit
    let s = (s0 / r) / 60; // hasil dalam derajat
    return s;
  }

  sunEquatorialHorizontalParallax(jd: number, deltaT: number): number {
    let er = this.earthRadiusVector(jd);
    let phi = 8.794 / (er * 3600); // hasil dalam derajat
    return phi;
  }

  termU(gLat: number): number {
    let u = Math.atan(0.99664719 * Math.tan(this.mf.rad(gLat)));
    return u;
  }

  termX(gLat: number, elev: number): number {
    let u = this.termU(gLat);
    let x = Math.cos(u) + (elev / 6378140) * Math.cos(this.mf.rad(gLat));
    return x;
  }

  termY(gLat: number, elev: number): number {
    let u = this.termU(gLat);
    let y = 0.99664719 * Math.sin(u) + (elev / 6378140) * Math.sin(this.mf.rad(gLat));
    return y;
  }

  termN(jd: number, deltaT: number, gLon: number, gLat: number, elev: number): number {
    let lambda = this.sunGeocentricLongitude(jd, deltaT, "Appa");
    let beta = this.sunGeocentricLatitude(jd, deltaT, "Appa");
    let theta = this.localApparentSiderialTime(jd, deltaT, gLon);
    let x = this.termX(gLat, elev);
    let phi = this.sunEquatorialHorizontalParallax(jd, deltaT);
    let n =
        Math.cos(this.mf.rad(lambda)) * Math.cos(this.mf.rad(beta)) -
        x * Math.sin(this.mf.rad(phi)) * Math.cos(this.mf.rad(theta));
    return n;
  }

  parallaxInTheSunRightAscension(jd: number, deltaT: number, gLon: number, gLat: number, elev: number): number {
    let x = this.termX(gLat, elev);
    let phi = this.sunEquatorialHorizontalParallax(jd, deltaT);
    let ha = this.sunGeocentricLocalHourAngle(jd, deltaT, gLon);
    let dec = this.sunGeocentricDeclination(jd, deltaT);
    let dAlpha = this.mf.deg(
      Math.atan2(
        -x * Math.sin(this.mf.rad(phi)) * Math.sin(this.mf.rad(ha)),
        Math.cos(this.mf.rad(dec)) - x * Math.sin(this.mf.rad(phi)) * Math.cos(this.mf.rad(ha)),
      ),
    );
    return dAlpha;
  }

  parallaxInTheSunAltitude(jd: number, deltaT: number, gLon: number, gLat: number, elev: number): number {
    let h = this.sunGeocentricAltitude(jd, deltaT, gLon, gLat);
    let y = this.termY(gLat, elev);
    let x = this.termX(gLat, elev);
    let phi = this.sunEquatorialHorizontalParallax(jd, deltaT);
    // CATATAN: Meeus (dan versi Bulan) memakai asin; Dart memakai sin di sini — dipertahankan.
    let P = this.mf.deg(
      Math.sin(Math.sqrt(y * y + x * x) * Math.sin(this.mf.rad(phi)) * Math.cos(this.mf.rad(h))),
    );
    return P;
  }

  atmosphericRefractionFromAirlessAltitude(airlessAltitude: number, pressure: number, temperature: number): number {
    let h = airlessAltitude;
    let P = pressure;
    let t = temperature;
    return (1.02 /
                Math.tan(this.mf.rad(h + 10.3 / (h + 5.11))) *
                P /
                1010 *
                283 /
                (273 + t) +
            0.0019279204034639303) /
        60;
  }

  sunTopocentricLongitude(jd: number, deltaT: number, gLon: number, gLat: number, elev: number): number {
    let lambda = this.sunGeocentricLongitude(jd, deltaT, "Appa");
    let beta = this.sunGeocentricLatitude(jd, deltaT, "Appa");
    let phi = this.sunEquatorialHorizontalParallax(jd, deltaT);
    let theta = this.localApparentSiderialTime(jd, deltaT, gLon);
    let eps = this.nt.obliquityOfEcliptic(jd);
    let x = this.termX(gLat, elev);
    let y = this.termY(gLat, elev);
    let n = this.termN(jd, deltaT, gLon, gLat, elev);

    let lmbdP = this.mf.mod(
      this.mf.deg(
        Math.atan2(
          (Math.sin(this.mf.rad(lambda)) * Math.cos(this.mf.rad(beta)) -
              Math.sin(this.mf.rad(phi)) *
                  (y * Math.sin(this.mf.rad(eps)) +
                      x * Math.cos(this.mf.rad(eps)) * Math.sin(this.mf.rad(theta)))),
          n,
        ),
      ),
      360,
    );
    return lmbdP;
  }

  sunTopocentricLatitude(jd: number, deltaT: number, gLon: number, gLat: number, elev: number): number {
    let lmbdP = this.sunTopocentricLongitude(jd, deltaT, gLon, gLat, elev);
    let beta = this.sunGeocentricLatitude(jd, deltaT, "Appa");
    let phi = this.sunEquatorialHorizontalParallax(jd, deltaT);
    let theta = this.localApparentSiderialTime(jd, deltaT, gLon);
    let eps = this.nt.obliquityOfEcliptic(jd);
    let x = this.termX(gLat, elev);
    let y = this.termY(gLat, elev);
    let n = this.termN(jd, deltaT, gLon, gLat, elev);

    let btaP = this.mf.deg(
      Math.atan(
        Math.cos(this.mf.rad(lmbdP)) *
            (Math.sin(this.mf.rad(beta)) -
                Math.sin(this.mf.rad(phi)) *
                    (y * Math.cos(this.mf.rad(eps)) -
                        x * Math.sin(this.mf.rad(eps)) * Math.sin(this.mf.rad(theta)))) /
            n,
      ),
    );
    return btaP;
  }

  sunTopocentricRightAscension(jd: number, deltaT: number, gLon: number, gLat: number, elev: number): number {
    let alpha = this.sunGeocentricRightAscension(jd, deltaT);
    let dAlpha = this.parallaxInTheSunRightAscension(
      jd,
      deltaT,
      gLon,
      gLat,
      elev,
    );
    let alphP = alpha + dAlpha;
    return alphP;
  }

  sunTopocentricDeclination(jd: number, deltaT: number, gLon: number, gLat: number, elev: number): number {
    let dec = this.sunGeocentricDeclination(jd, deltaT);
    let y = this.termY(gLat, elev);
    let x = this.termX(gLat, elev);
    let phi = this.sunEquatorialHorizontalParallax(jd, deltaT);
    let dAlph = this.parallaxInTheSunRightAscension(jd, deltaT, gLon, gLat, elev);
    let ha = this.sunGeocentricLocalHourAngle(jd, deltaT, gLon);

    let dltP = this.mf.deg(
      Math.atan2(
        (Math.sin(this.mf.rad(dec)) - y * Math.sin(this.mf.rad(phi))) * Math.cos(this.mf.rad(dAlph)),
        Math.cos(this.mf.rad(dec)) - x * Math.sin(this.mf.rad(phi)) * Math.cos(this.mf.rad(ha)),
      ),
    );

    return dltP;
  }

  sunTopocentricGreenwichHourAngle(jd: number, deltaT: number, gLon: number, gLat: number, elev: number): number {
    let gast = this.greenwichApparentSiderialTime(jd, deltaT);
    let alpha = this.sunTopocentricRightAscension(jd, deltaT, gLon, gLat, elev);
    let gha = this.mf.mod(gast - alpha, 360.0);
    return gha;
  }

  sunTopocentricLocalHourAngel(jd: number, deltaT: number, gLon: number, gLat: number, elev: number): number {
    let lha = this.sunGeocentricLocalHourAngle(jd, deltaT, gLon);
    let dAlph = this.parallaxInTheSunRightAscension(jd, deltaT, gLon, gLat, elev);
    let lhaP = lha - dAlph;
    return lhaP;
  }

  sunTopocentricAzimuth(jd: number, deltaT: number, gLon: number, gLat: number, elev: number): number {
    let lhaP = this.sunTopocentricLocalHourAngel(jd, deltaT, gLon, gLat, elev);
    let dltP = this.sunTopocentricDeclination(jd, deltaT, gLon, gLat, elev);

    let azmP = this.mf.mod(
      this.mf.deg(
            Math.atan2(
              Math.sin(this.mf.rad(lhaP)),
              Math.cos(this.mf.rad(lhaP)) * Math.sin(this.mf.rad(gLat)) -
                  Math.tan(this.mf.rad(dltP)) * Math.cos(this.mf.rad(gLat)),
            ),
          ) +
          180,
      360,
    );

    return azmP;
  }

  sunTopocentricAltitude(jd: number, deltaT: number, gLon: number, gLat: number, elev: number, pres: number, temp: number, opt: string): number {
    let dec = this.sunTopocentricDeclination(jd, deltaT, gLon, gLat, elev);
    let lha = this.sunTopocentricLocalHourAngel(jd, deltaT, gLon, gLat, elev);
    let dip = 1.75 / 60 * Math.sqrt(elev);
    let sdm = this.sunTopocentricSemidiameter(jd, deltaT, gLon, gLat, elev);

    //double h = this.sunGeocentricAltitude(jd, deltaT, gLon, gLat);

    //Airless Altitude
    let htc = this.mf.deg(
      Math.asin(
        Math.sin(this.mf.rad(gLat)) * Math.sin(this.mf.rad(dec)) +
            Math.cos(this.mf.rad(gLat)) * Math.cos(this.mf.rad(dec)) * Math.cos(this.mf.rad(lha)),
      ),
    ); //center

    let htu = htc + sdm; //upper
    let htl = htc - sdm; //Lower

    //Refraksi Upper,Center dan Lower
    let rhtu = this.atmosphericRefractionFromAirlessAltitude(htu, pres, temp);
    let rhtc = this.atmosphericRefractionFromAirlessAltitude(htc, pres, temp);
    let rhtl = this.atmosphericRefractionFromAirlessAltitude(htl, pres, temp);

    //Apparent Altitude
    let htau = htu + rhtu;
    let htac = htc + rhtc;
    let htal = htl + rhtl;

    //observered Altitude

    let htou = htau + dip;
    let htoc = htac + dip;
    let htol = htal + dip;

    switch (opt) {
      case "htu":
        return htu;
      case "htc":
        return htc;
      case "htl":
        return htl;

      case "htau":
        return htau;
      case "htac":
        return htac;
      case "htal":
        return htal;

      case "htou":
        return htou;
      case "htoc":
        return htoc;
      case "htol":
        return htol;
      default:
        return htc;
    }
  }

  sunTopocentricSemidiameter(jd: number, deltaT: number, gLon: number, gLat: number, elev: number): number {
    let lmbdP = this.sunTopocentricLongitude(jd, deltaT, gLon, gLat, elev);
    let betaP = this.sunTopocentricLatitude(jd, deltaT, gLon, gLat, elev);
    let s = this.sunGeocentricSemidiameter(jd, deltaT);
    let n = this.termN(jd, deltaT, gLon, gLat, elev);

    let sP = this.mf.deg(
      Math.asin(Math.cos(this.mf.rad(lmbdP)) * Math.cos(this.mf.rad(betaP)) * Math.sin(this.mf.rad(s)) / n),
    );

    return sP;
  }

  equationOfTime(jd: number, deltaT: number): number {
    let jde = jd + deltaT / 86400;
    let t = this.julianDay.jc(jde);
    let tau = this.julianDay.jm(t);

    let alpha = this.sunGeocentricRightAscension(jd, deltaT);
    let dPsi = this.nt.nutationInLongitude(jd);
    let epsln = this.nt.obliquityOfEcliptic(jd);

    let lo = this.mf.mod(
      280.4664567 +
          360007.6982779 * tau +
          0.03032028 * Math.pow(tau, 2.0) +
          Math.pow(tau, 3.0) / 49931 -
          Math.pow(tau, 4.0) / 15300 -
          Math.pow(tau, 5.0) / 2000000,
      360,
    );

    let e = lo - 0.0057183 - alpha + dPsi * Math.cos(this.mf.rad(epsln));

    if ((Math.abs(e) * 4) < 20) {
      e = e / 15;
    } else if ((Math.abs(e) * 4 >= 20) && (e > 0)) {
      e = e / 15 - 24;
    } else if ((Math.abs(e) * 4 >= 20) && (e < 0)) {
      e = e / 15 + 24;
    } else {
      e = e / 15;
    }

    return e;
  }

  jdGhurubSyams(jdNM: number, gLat: number, gLon: number, gAlt: number, tmZn: number): number {
    let cjdn: number;
    let jdGS = 0.0;
    let jdEGS: number;
    let dltS: number, sdS: number, eot: number, rfS: number, dip: number, altTS: number, coshaS: number, haS: number, kwd: number;
    let jSunSet = 17.0;

    // ✅ FIX: Konversi jdNM ke local calendar day
    cjdn = Math.floor(jdNM + 0.5 + tmZn / 24.0);

    for (let itr = 1; itr <= 2; itr++) {
      // jdGS tetap dalam UT: LCT - tmZn
      jdGS = cjdn - 0.5 + (jSunSet - tmZn) / 24.0;
      jdEGS = jdGS + this.dt.deltaT(jdGS) / 86400.0;

      dltS = this.sunGeocentricDeclination(jdEGS, 0);
      sdS = this.sunGeocentricSemidiameter(jdEGS, 0);
      eot = this.equationOfTime(jdEGS, 0);

      rfS = 34.16 / 60.0;
      dip = 2.1 * Math.sqrt(gAlt) / 60.0;
      altTS = -(sdS + rfS + dip - 0.0024);

      coshaS =
          (Math.sin(this.mf.rad(altTS)) - Math.sin(this.mf.rad(gLat)) * Math.sin(this.mf.rad(dltS))) /
          (Math.cos(this.mf.rad(gLat)) * Math.cos(this.mf.rad(dltS)));

      if (Math.abs(coshaS) < 1) {
        haS = this.mf.deg(Math.acos(coshaS));
        kwd = gLon / 15.0 - tmZn;
        jSunSet = haS / 15.0 + 12.0 - eot - kwd;
        jdGS = cjdn - 0.5 + (jSunSet - tmZn) / 24.0;
      } else {
        jdGS = 0.0;
      }
    }

    return jdGS;
  }

  jdGhurubSyams2(jdNM: number, gLat: number, gLon: number, gAlt: number, tmZn: number): number {
    let cjdn: number;
    let jdGS = 0.0;
    let jdEGS: number;
    let dltS: number, sdS: number, eot: number, rfS: number, dip: number, altTS: number, coshaS: number, haS: number, kwd: number;
    let jSunSet = 17.0;

    // ✅ FIX: Konversi jdNM ke local calendar day
    // CATATAN: berbeda dari jdGhurubSyams, tanggal kalender diambil dari jdNM (UT) tanpa tmZn.
    cjdn = Math.floor(jdNM + 0.5 + 0.0 / 24.0);

    for (let itr = 1; itr <= 2; itr++) {
      // jdGS tetap dalam UT: LCT - tmZn
      jdGS = cjdn - 0.5 + (jSunSet - tmZn) / 24.0;
      jdEGS = jdGS + this.dt.deltaT(jdGS) / 86400.0;

      dltS = this.sunGeocentricDeclination(jdEGS, 0);
      sdS = this.sunGeocentricSemidiameter(jdEGS, 0);
      eot = this.equationOfTime(jdEGS, 0);

      rfS = 34.16 / 60.0;
      dip = 2.1 * Math.sqrt(gAlt) / 60.0;
      altTS = -(sdS + rfS + dip - 0.0024);

      coshaS =
          (Math.sin(this.mf.rad(altTS)) - Math.sin(this.mf.rad(gLat)) * Math.sin(this.mf.rad(dltS))) /
          (Math.cos(this.mf.rad(gLat)) * Math.cos(this.mf.rad(dltS)));

      if (Math.abs(coshaS) < 1) {
        haS = this.mf.deg(Math.acos(coshaS));
        kwd = gLon / 15.0 - tmZn;
        jSunSet = haS / 15.0 + 12.0 - eot - kwd;
        jdGS = cjdn - 0.5 + (jSunSet - tmZn) / 24.0;
      } else {
        jdGS = 0.0;
      }
    }

    return jdGS;
  }
}
