/** Contoh-contoh di README, dijalankan lewat entry publik agar dokumentasi tetap benar. */
import {expect, test} from "bun:test";

import {
  CalendarService,
  DynamicalTime,
  HisabAwalBulanService,
  JulianDay,
  MathFunction,
  MoonFunction,
  PrayerMethod,
  QiblaService,
  SalatService,
  SolarEclipseService,
  vincentyDistance,
} from "../src/index";

const JAKARTA = {gLon: 106.8456, gLat: -6.2088, elev: 8, tmZn: 7};

test("README: waktu salat harian Jakarta", () => {
  const mf = new MathFunction();
  const r = new SalatService().waktuSalatHarian({
    tglM: 2,
    blnM: 12,
    thnM: 2026,
    ...JAKARTA,
    prayerMethod: PrayerMethod.persatuanIslam,
  });
  const out = Object.fromEntries(Object.entries(r).map(([k, v]) => [k, v.isNormal ? mf.dhhm(v.time!) : v.status]));
  expect(out).toEqual({
    subuh: "04:03",
    syuruk: "05:27",
    duha: "05:42",
    zuhur: "11:41",
    asar: "15:07",
    magrib: "17:56",
    isya: "19:11",
    nisfuLail: "22:59",
  });
});

test("README: kiblat, kalender, awal bulan", () => {
  const q = new QiblaService().getQibla({tglM: 2, blnM: 12, thnM: 2026, ...JAKARTA});
  expect(q.arahSpherical).toBeCloseTo(295.1517, 3);
  expect(q.jarakVincentyKm).toBeCloseTo(7922.24, 1);

  const cal = new CalendarService();
  expect(cal.serviceKalenderHijriahMABIMS(2, 12, 2026)).toBe("Rabu, 2 Desember 2026 M | 22 Jumadal Akhirah 1448 H");
  expect(new JulianDay().jdkm(cal.abqMabims(9, 1448), 7)).toBe("Senin, 8 Februari 2027");

  const h = new HisabAwalBulanService().hitung({
    blnH: 9,
    thnH: 1448,
    gLon: JAKARTA.gLon,
    gLat: JAKARTA.gLat,
    tmZn: 7,
    elev: 8,
    pres: 1010,
    temp: 10,
    tbhHari: 0,
    optKriteria: 1,
  });
  expect(h.geojdIjtimak).toBeGreaterThan(2461440);
  expect(h.hilal).toBeTruthy();
});

test("README: gerhana Matahari total 8 April 2024", () => {
  const g = new SolarEclipseService().solarEclipseGlobal({blnH: 9, thnH: 1445});
  expect(g?.jenis).toBe("Sentral Total");
  expect(new JulianDay().jdkm(g!.mxUT!)).toBe("Senin, 8 April 2024");
});

test("README: posisi Bulan & extras", () => {
  const jd = new JulianDay().kmjd(2, 12, 2026, 19.0, 7);
  const dT = new DynamicalTime().deltaT(jd);
  const alt = new MoonFunction().moonTopocentricAltitude(jd, dT, JAKARTA.gLon, JAKARTA.gLat, 8, 1010, 10, "htc");
  expect(alt).toBeLessThan(0);
  expect(vincentyDistance(-6.2088, 106.8456, 21.4225, 39.8262).jarakKm).toBeCloseTo(7922.2, 0);
});
