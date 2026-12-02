/** Port `HilalData` (persis_times/lib/src/model/awal_bulan/hilal_data.dart). Parameter hilal saat ghurub. */
export interface HilalData {
  elongationGeo: number;
  elongationTopo: number;

  crescentWidthGeo: number;
  crescentWidthTopo: number;

  relativeAltitudeGeo: number;
  relativeAltitudeTopo: number;

  qOdeh: number;
  bestTime: number | null;

  /** 1.0 = memenuhi, 2.0 = tidak. */
  imkanMabimsStatus: number;
  imkanTurkiStatus: number;
  wujudHilalStatus: number;
}
