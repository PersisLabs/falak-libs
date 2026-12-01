import {describe, expect, test} from "bun:test";

import {
  createMoon,
  dateToJD,
  Eclipse,
  GST,
  Globe,
  hijriDate,
  Hilal,
  jdToDate,
  moonPhases,
  prayerTimes,
  R2D,
  Solar,
  solarEclipsesInDecade,
  strToJD,
} from "../src/index";
import {ALL_CITIES, INDONESIA_CITIES, nearestCity, TIMEZONES} from "../src/data/index";

/** Jakarta Pusat & kriteria/koreksi default aplikasi Falak. */
const JAKARTA = {lat: -6.170167, lon: 106.831, height: 10};
const CRITERIA = {alt: 2, elongation: 3, age: 8};
const PRAYER_CONFIG = {
  alt_subuh: -20,
  alt_isya: -18,
  alt_dhuha: 4.5,
  alt_ashar: 1,
  subuh: 2,
  terbit: -2,
  dhuha: 2,
  dzuhur: 2,
  ashar: 2,
  maghrib: 2,
  isya: 2,
};

/** Jam:menit WIB dari epoch ms. */
function wib(ms: number) {
  return new Date(ms + 7 * 3600e3).toISOString().slice(11, 16);
}

describe("waktu", () => {
  test("J2000.0 = JD 2451545.0", () => {
    expect(dateToJD(new Date("2000-01-01T12:00:00Z"))).toBeCloseTo(2451545.0, 9);
    expect(strToJD("2000-01-01 12:00:00")).toBeCloseTo(2451545.0, 9);
    // jdToDate sengaja menambah 1 ms agar pembulatan ke bawah tidak jatuh ke detik sebelumnya.
    expect(Math.abs(jdToDate(2451545.0).getTime() - Date.UTC(2000, 0, 1, 12))).toBeLessThanOrEqual(1);
  });

  test("GST pada J2000.0 ≈ 280.46°", () => {
    expect(GST(2451545.0) * R2D).toBeCloseTo(280.46, 1);
  });
});

describe("waktu shalat", () => {
  test("Jakarta Pusat, 2 Desember 2026 (sama dengan aplikasi Falak)", () => {
    const times = Object.fromEntries(
      prayerTimes({year: 2026, month: 12, day: 2}, JAKARTA, PRAYER_CONFIG).map((t) => [t.name, wib(t.time)]),
    );
    expect(times).toMatchObject({
      subuh: "04:05",
      terbit: "05:25",
      dzuhur: "11:43",
      ashar: "15:09",
      maghrib: "17:58",
      isya: "19:13",
    });
  });

  test("berjalan tanpa config dan urutannya benar", () => {
    const times = prayerTimes({year: 2026, month: 6, day: 15}, JAKARTA);
    const order = ["subuh", "terbit", "dhuha", "dzuhur", "ashar", "maghrib", "isya"];
    const list = order.map((n) => times.find((t) => t.name === n)!.time);
    expect(list).toEqual([...list].sort((a, b) => a - b));
  });
});

describe("kalender Hijriah & hilal", () => {
  test("1 Muharram 1447 = Jumat 27 Juni 2025", () => {
    expect(hijriDate(new Date("2025-06-27T03:00:00Z"), JAKARTA, CRITERIA)).toEqual({
      year: 1447,
      month: 1,
      day: 1,
      monthName: "Muharram",
    });
  });

  test("2 Desember 2026 = 22 Jumadil Akhir 1448", () => {
    const d = hijriDate(new Date("2026-12-02T03:00:00Z"), JAKARTA, CRITERIA);
    expect([d.year, d.month, d.day]).toEqual([1448, 6, 22]);
  });

  test("konjungsi Ramadhan 1447 = 17 Feb 2026 ≈ 12:01 UT", () => {
    const hilal = Hilal.create(1447, 9);
    expect(jdToDate(hilal.conjunction).toISOString().slice(0, 16)).toBe("2026-02-17T12:01");
    const obs = hilal.calc(Globe.fromLoc(JAKARTA), 1, {alt: "a"});
    expect(obs.alt * R2D).toBeGreaterThan(3);
  });

  test("fase bulan 1447: semua fase berada di lunasi yang sama", () => {
    const [muharram] = moonPhases(1447);
    const dates = muharram!.phases.map((jde) => jdToDate(jde - muharram!.deltaT / 86400).toISOString().slice(0, 10));
    // konjungsi, kuarter I, purnama, kuarter III (USNO)
    expect(dates).toEqual(["2025-06-25", "2025-07-02", "2025-07-10", "2025-07-18"]);
  });
});

describe("posisi matahari & bulan", () => {
  test("matahari: deklinasi ≈ -23.44° saat solstis Desember 2026", () => {
    const sun = new Solar().calc(strToJD("2026-12-21 20:50:00") as number);
    expect(sun.dec * R2D).toBeCloseTo(-23.44, 1);
  });

  test("bulan: jarak 356.000–407.000 km dan fraksi 0..1", () => {
    const pos = createMoon().calc(strToJD("2026-12-02") as number);
    expect(pos.range).toBeGreaterThan(356000);
    expect(pos.range).toBeLessThan(407000);
    expect(pos.fraction).toBeGreaterThanOrEqual(0);
    expect(pos.fraction).toBeLessThanOrEqual(1);
  });
});

describe("gerhana matahari", () => {
  test("daftar gerhana 2020–2029 sesuai NASA", () => {
    const dates = solarEclipsesInDecade(2020).map((e) => e.date);
    expect(dates).toContain("2023-04-20");
    expect(dates).toContain("2024-04-08");
    expect(dates).toContain("2027-08-02");
  });

  test("elemen Besselian 8 April 2024 mendekati nilai NASA", () => {
    const eclipse = new Eclipse("2024-04-08");
    expect(eclipse.isValid()).toBe(true);
    const info = eclipse.info();
    expect(info.T0).toBe(18);
    expect(info.x[0]).toBeCloseTo(-0.318244, 3);
    expect(info.y[0]).toBeCloseTo(0.219764, 3);
    expect(info.l1[0]).toBeCloseTo(0.535814, 3);
  });
});

describe("data kota", () => {
  test("berisi kota Indonesia & dunia serta timezone", () => {
    expect(INDONESIA_CITIES.length).toBeGreaterThan(400);
    expect(ALL_CITIES.length).toBeGreaterThan(INDONESIA_CITIES.length);
    expect(TIMEZONES.find((t) => t.id === "Asia/Jakarta")?.offset).toBe(420);
  });

  test("kota terdekat dari Bojongsoang adalah di Bandung", () => {
    expect(nearestCity(-6.981637, 107.636571)?.name).toContain("Bandung");
  });
});
