/** Port `PetaVisibilitasHilalResult` (persis_times/lib/src/model/awal_bulan/peta_visibilitas_hilal_result.dart). */
export interface PetaVisibilitasHilalResult {
  geojdIjtimak: number;
  sunsetJD: number;

  // Parameter dasar
  elongGeo: number;
  elongasi: number;
  arcv: number;
  daz: number;
  crescentWidth: number;
  moonAltitude: number;
  moonTopoAltitudeObsCenter: number;
  moonGeoAltitude: number;
  moonLowerLimbAltitude: number;

  // Kriteria Odeh
  qOdeh: number;
  zonaOdeh: string;

  // Kriteria Yallop
  wPrime: number;
  qYallop: number;
  zonaYallop: string;

  // Kriteria SAAO
  dalt1: number;
  dalt2: number;
  saaoStatus: string;

  // Kriteria Maunder
  maunderMinimum: number;
  maunderVisible: boolean;

  // Kriteria Bruin
  bruinMinimum: number;
  bruinVisible: boolean;

  // Kriteria IR MABIMS
  mabimsVisible: boolean;
  mabimsStatus: string;

  // Kriteria Turki/KHGT
  turkiVisible: boolean;
  turkiStatus: string;
}
