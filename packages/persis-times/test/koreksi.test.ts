/**
 * Opsi koreksi (opt-in) untuk perilaku Dart `persis_times` 1.0.47 yang menyimpang dari rujukan (falak-libs#21).
 * Perilaku bawaan tetap identik dengan Dart (diuji paritas di test lain); di sini hanya jalur koreksinya.
 */
import {afterEach, expect, test} from "bun:test";

import {
  ArahKiblat,
  CalendarService,
  DynamicalTime,
  HisabAwalBulanService,
  JulianDay,
  MoonFunction,
  PrayerMethod,
  QiblaService,
  R_RATA_RATA_KM,
} from "../src/index";

const jd = new JulianDay();
const dt = new DynamicalTime();

afterEach(() => DynamicalTime.setModel("persis"));

test("ΔT bawaan tetap model Dart, termasuk nilai 1857 yang keliru", () => {
  expect(DynamicalTime.model).toBe("persis");
  expect(dt.deltaT(jd.kmjd(1, 4, 1857))).toBeLessThan(-50000);
});

test("ΔT koreksi: koefisien NASA Espenak–Meeus yang benar + IERS", () => {
  DynamicalTime.setModel("koreksi");
  // Nilai acuan NASA (deltatpoly2004) untuk awal tahun.
  const at = (y: number) => dt.deltaT2(jd.kmjd(1, 1, y));
  expect(at(1830)).toBeCloseTo(7.6, 0); // 1800–1860 (Dart: suku t⁶ ×10)
  expect(at(1890)).toBeCloseTo(-6.2, 0); // 1860–1900 (Dart: suku t⁵ ×10)
  expect(at(1915)).toBeCloseTo(17.3, 0); // 1900–1920 (Dart: suku t⁴ hilang)
  // Rentang tabel IERS: 2026 = 32,184 + 37 − (UT1−UTC) ≈ 69,2 s.
  expect(dt.deltaT(jd.kmjd(1, 7, 2026))).toBeCloseTo(69.2, 1);
  // Tanpa lompatan saat keluar dari tabel dan di ujung peralihan 2050.
  expect(Math.abs(dt.deltaT(jd.kmjd(1, 12, 2027)) - dt.deltaT(jd.kmjd(1, 2, 2028)))).toBeLessThan(0.5);
  expect(Math.abs(dt.deltaT(jd.kmjd(1, 11, 2049)) - dt.deltaT(jd.kmjd(1, 2, 2050)))).toBeLessThan(0.5);
  // Di luar 1600–2005 (dan di luar tabel) sama dengan polinomial Dart.
  const far = jd.kmjd(1, 1, 1500);
  DynamicalTime.setModel("persis");
  const dart = dt.deltaT(far);
  expect(new DynamicalTime().deltaTKoreksi(far)).toBe(dart);
});

test("kalender: panjang bulan 1246–1276 H wajar dengan ΔT koreksi", () => {
  DynamicalTime.setModel("koreksi");
  const c = new CalendarService();
  const kriteria = [
    (m: number, y: number) => c.abqMabims(m, y),
    (m: number, y: number) => c.abqWujudulHilal(m, y),
    (m: number, y: number) => c.abqUmmulQura(m, y),
    (m: number, y: number) => c.abqTurki(m, y),
  ];
  for (const abq of kriteria) {
    let prev = Math.floor(abq(12, 1245) + 0.5);
    for (let y = 1246; y <= 1276; y++) {
      for (let m = 1; m <= 12; m++) {
        const s = Math.floor(abq(m, y) + 0.5);
        expect([29, 30]).toContain(s - prev);
        prev = s;
      }
    }
  }
}, 120_000);

test("ISNA 15°: metode terpisah, predefined tetap seperti Dart", () => {
  expect(PrayerMethod.islamicSocietyNorthAmerica15.hmSubuh).toBe(-15);
  expect(PrayerMethod.islamicSocietyNorthAmerica15.hmIsya).toBe(-15);
  expect(PrayerMethod.islamicSocietyNorthAmerica.hmSubuh).toBe(-18);
  expect(PrayerMethod.predefined).not.toContain(PrayerMethod.islamicSocietyNorthAmerica15);
});

test("hisab: koreksiTrue mengisi longitudeTrue Bulan dengan nilai geometris", () => {
  const h = new HisabAwalBulanService();
  const o = {blnH: 9, thnH: 1447, gLon: 106.8456, gLat: -6.2088, tmZn: 7, elev: 8, pres: 1010, temp: 27, tbhHari: 0, optKriteria: 0};
  const dart = h.hitung(o).moonGeo;
  const fix = h.hitung({...o, koreksiTrue: true}).moonGeo;
  expect(dart.longitudeTrue).toBe(dart.longitudeApparent);
  expect(fix.longitudeApparent).toBe(dart.longitudeApparent);
  // Apparent − True = Δψ (+ aberasi kecil), beberapa detik busur.
  const diff = Math.abs(fix.longitudeApparent - fix.longitudeTrue) * 3600;
  expect(diff).toBeGreaterThan(1);
  expect(diff).toBeLessThan(20);
});

test("kiblat: jarak spherical dengan jari-jari rata-rata", () => {
  const ak = new ArahKiblat();
  const eq = ak.jarakQiblatSpherical(106.8456, -6.2088);
  expect(ak.jarakQiblatSphericalRataRata(106.8456, -6.2088)).toBeCloseTo((eq * R_RATA_RATA_KM) / 6378.137, 9);
  expect(ak.jarakQiblatSphericalRataRata(106.8456, -6.2088, 6371)).toBeCloseTo((eq * 6371) / 6378.137, 9);
  // Lebih dekat ke jarak elipsoid Vincenty daripada versi jari-jari ekuator.
  const vincenty = ak.arahQiblaVincenty(106.8456, -6.2088, "Dist") / 1000;
  expect(Math.abs(ak.jarakQiblatSphericalRataRata(106.8456, -6.2088) - vincenty)).toBeLessThan(Math.abs(eq - vincenty));
});

test("rashdul kiblat Bulan: koreksi = kulminasi atas, bawaan = kulminasi bawah (seperti Dart)", () => {
  const ak = new ArahKiblat();
  const mo = new MoonFunction();
  const lonK = 39.0 + 49.0 / 60.0 + 34.27 / 3600.0;
  const lha = (t: number) => {
    const v = (((mo.moonGeocentricGreenwichHourAngle(t, dt.deltaT(t)) + lonK) % 360) + 360) % 360;
    return v > 180 ? v - 360 : v;
  };
  const fix = ak.rashdulQiblatBulan(2026, 7, {koreksi: true});
  const dart = ak.rashdulQiblatBulan(2026, 7);
  expect(fix.length).toBe(5);
  for (const e of fix) {
    expect(Math.abs(lha(e.jd))).toBeLessThan(1e-3);
    expect(Math.abs(e.deklinasi - 21.4225)).toBeLessThanOrEqual(0.5);
  }
  for (const e of dart) {
    expect(Math.abs(lha(e.jd))).toBeGreaterThan(160);
  }
  // Lewat QiblaService.
  const r = new QiblaService().getRashdulBulanRange({tahunAwal: 2026, tahunAkhir: 2026, tmZn: 7, koreksi: true});
  expect(r.data[0]!.events.map((e) => e.jd)).toEqual(fix.map((e) => e.jd));
}, 60_000);
