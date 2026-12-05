import {JulianDay} from "../core/astronomy/julian-day";
import {ArahKiblat} from "../core/qibla/arah-kiblat";
import type {QiblaEventResult} from "../model/qibla/qibla-event-result";
import type {QiblaMoonYearlyEvent, QiblaMoonYearlyResult} from "../model/qibla/qibla-moon-yearly-result";
import type {QiblaResult} from "../model/qibla/qibla-result";

/** Satu baris {@link QiblaService.getQiblaRange} (Dart: `Map<String, dynamic>`). */
export interface QiblaRangeItem {
  jd: number;
  bayangan1: number | null;
  bayangan2: number | null;
}

/** Satu baris {@link QiblaService.getRashdulRange} (Dart: `Map<String, dynamic>`). */
export interface RashdulRangeItem {
  tahun: number;
  rashdul1: QiblaEventResult;
  rashdul2: QiblaEventResult;
}

/** Satu baris {@link QiblaService.getAntipodaRange} (Dart: `Map<String, dynamic>`). */
export interface AntipodaRangeItem {
  tahun: number;
  antipoda1: QiblaEventResult;
  antipoda2: QiblaEventResult;
}

/** Port `QiblaService` (persis_times/lib/src/service/qibla_service.dart). */
export class QiblaService {
  private readonly _aq = new ArahKiblat();
  private readonly _jd = new JulianDay();

  /** Arah, jarak, bayangan kiblat harian, rashdul kiblat & antipoda untuk satu tanggal/lokasi. */
  getQibla({
    tglM,
    blnM,
    thnM,
    gLon,
    gLat,
    tmZn,
    azQiblat = "spherical",
  }: {
    tglM: number;
    blnM: number;
    thnM: number;
    gLon: number;
    gLat: number;
    tmZn: number;
    azQiblat?: string;
  }): QiblaResult {
    return {
      arahSpherical: this._aq.arahQiblatSpherical(gLon, gLat),
      arahEllipsoid: this._aq.arahQiblaWithEllipsoidCorrection(gLon, gLat),
      arahVincenty: this._aq.arahQiblaVincenty(gLon, gLat, "PtoQ"),
      jarakSphericalKm: this._aq.jarakQiblatSpherical(gLon, gLat),
      jarakEllipsoidKm: this._aq.jarakQiblatEllipsoid(gLon, gLat),
      jarakVincentyKm: this._aq.arahQiblaVincenty(gLon, gLat, "Dist") / 1000.0,

      bayangan1: this._aq.bayanganQiblatHarian(gLon, gLat, tglM, blnM, thnM, tmZn, azQiblat, 1),
      bayangan2: this._aq.bayanganQiblatHarian(gLon, gLat, tglM, blnM, thnM, tmZn, azQiblat, 2),

      rashdul1: this._aq.rashdulQiblat(thnM, tmZn, 1),
      rashdul2: this._aq.rashdulQiblat(thnM, tmZn, 2),
      antipoda1: this._aq.antipodaKabah(thnM, tmZn, 1),
      antipoda2: this._aq.antipodaKabah(thnM, tmZn, 2),
    };
  }

  /** Bayangan kiblat harian untuk rentang tanggal (inklusif). */
  getQiblaRange({
    tglAwal,
    blnAwal,
    thnAwal,
    tglAkhir,
    blnAkhir,
    thnAkhir,
    gLon,
    gLat,
    tmZn,
    azQiblat = "spherical",
  }: {
    tglAwal: number;
    blnAwal: number;
    thnAwal: number;
    tglAkhir: number;
    blnAkhir: number;
    thnAkhir: number;
    gLon: number;
    gLat: number;
    tmZn: number;
    azQiblat?: string;
  }): QiblaRangeItem[] {
    const results: QiblaRangeItem[] = [];

    const jdStart = this._jd.kmjd(tglAwal, blnAwal, thnAwal, 12.0, tmZn);
    const jdEnd = this._jd.kmjd(tglAkhir, blnAkhir, thnAkhir, 12.0, tmZn);

    for (let jd = jdStart; jd <= jdEnd; jd += 1.0) {
      const tgl = Number.parseInt(this._jd.jdkm(jd, tmZn, "TGL"), 10);
      const bln = Number.parseInt(this._jd.jdkm(jd, tmZn, "BLN"), 10);
      const thn = Number.parseInt(this._jd.jdkm(jd, tmZn, "THN"), 10);

      const bayangan1 = this._aq.bayanganQiblatHarian(gLon, gLat, tgl, bln, thn, tmZn, azQiblat, 1);
      const bayangan2 = this._aq.bayanganQiblatHarian(gLon, gLat, tgl, bln, thn, tmZn, azQiblat, 2);

      results.push({jd, bayangan1, bayangan2});
    }

    return results;
  }

  /** Rashdul kiblat Matahari (dua peristiwa) per tahun dalam rentang. */
  getRashdulRange({tahunAwal, tahunAkhir, tmZn}: {tahunAwal: number; tahunAkhir: number; tmZn: number}): RashdulRangeItem[] {
    const results: RashdulRangeItem[] = [];

    for (let tahun = tahunAwal; tahun <= tahunAkhir; tahun++) {
      const rashdul1 = this._aq.rashdulQiblat(tahun, tmZn, 1);
      const rashdul2 = this._aq.rashdulQiblat(tahun, tmZn, 2);

      results.push({tahun, rashdul1, rashdul2});
    }

    return results;
  }

  /** Antipoda Ka'bah (dua peristiwa) per tahun dalam rentang. */
  getAntipodaRange({tahunAwal, tahunAkhir, tmZn}: {tahunAwal: number; tahunAkhir: number; tmZn: number}): AntipodaRangeItem[] {
    const results: AntipodaRangeItem[] = [];

    for (let tahun = tahunAwal; tahun <= tahunAkhir; tahun++) {
      const antipoda1 = this._aq.antipodaKabah(tahun, tmZn, 1);
      const antipoda2 = this._aq.antipodaKabah(tahun, tmZn, 2);

      results.push({tahun, antipoda1, antipoda2});
    }

    return results;
  }

  // RASHDUL QIBLAT DENGAN BULAN PER-RANGE

  /** Rashdul kiblat Bulan per tahun dalam rentang. */
  getRashdulBulanRange({
    tahunAwal,
    tahunAkhir,
    tmZn,
    koreksi = false,
  }: {
    tahunAwal: number;
    tahunAkhir: number;
    tmZn: number;
    /** `true` = kulminasi atas (lihat `ArahKiblat.rashdulQiblatBulan`); bawaan identik dengan Dart. */
    koreksi?: boolean;
  }): QiblaMoonYearlyResult {
    const results: QiblaMoonYearlyEvent[] = [];

    for (let tahun = tahunAwal; tahun <= tahunAkhir; tahun++) {
      const events = this._aq.rashdulQiblatBulan(tahun, tmZn, {koreksi});

      results.push({tahun, events});
    }

    return {data: results};
  }
}
