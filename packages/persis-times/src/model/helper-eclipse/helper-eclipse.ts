/** Port model pembantu gerhana (persis_times/lib/src/model/helper_eclipse/helper_eclipse.dart). */

/** Kontak gerhana lokal: JD beserta azimut & altitude. */
export interface EclipseContact {
  readonly jd?: number | null;
  readonly azimuth?: number | null;
  readonly altitude?: number | null;
}

/** Data ephemeris Matahari & Bulan. */
export interface EclipseEphemeris {
  readonly sun?: EclipseEphemerisBody | null;
  readonly moon?: EclipseEphemerisBody | null;
}

/** Ephemeris satu benda: asensiorekta, deklinasi, semidiameter, paralaks horizontal. */
export interface EclipseEphemerisBody {
  readonly ra?: number | null;
  readonly dec?: number | null;
  readonly sd?: number | null;
  readonly hp?: number | null;
}

/** Data ephemeris global Matahari & Bulan. */
export interface EclipseEphemerisGlobal {
  readonly sun?: EclipseEphemerisBodyGlobal | null;
  readonly moon?: EclipseEphemerisBodyGlobal | null;
}

/** Ephemeris global satu benda. */
export interface EclipseEphemerisBodyGlobal {
  readonly ra?: number | null;
  readonly dec?: number | null;
  readonly sd?: number | null;
  readonly hp?: number | null;
}

/** Kontak gerhana global: JD (dan JD kedua), koordinat geografis, azimut & altitude. */
export interface EclipseContactGlobal {
  readonly jd?: number | null;
  readonly jd2?: number | null;
  readonly longitude?: number | null;
  readonly latitude?: number | null;
  readonly azimuth?: number | null;
  readonly altitude?: number | null;
}
