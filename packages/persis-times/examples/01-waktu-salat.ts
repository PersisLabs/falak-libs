// Waktu salat harian & bulanan (Jakarta, metode Persatuan Islam).
import {MathFunction, PrayerMethod, SalatService} from "@persislabs/persis-times";

const mf = new MathFunction();
const salat = new SalatService();
const jakarta = {gLon: 106.8456, gLat: -6.2088, elev: 8, tmZn: 7};

// 1) Jadwal satu hari. Setiap waktu berupa SalatValue {time: jam desimal | null, status}.
const hari = salat.waktuSalatHarian({
  tglM: 2, blnM: 12, thnM: 2026,
  ...jakarta,
  prayerMethod: PrayerMethod.persatuanIslam,
});
console.log("Jakarta, 2 Desember 2026 (Persatuan Islam):");
for (const [nama, v] of Object.entries(hari)) {
  console.log(`  ${nama.padEnd(9)} ${v.isNormal ? mf.dhhm(v.time!) : v.status}`);
}

// 2) Bandingkan metode: sudut Subuh/Isya berbeda.
console.log("\nSubuh & Isya per metode:");
for (const m of [PrayerMethod.kemenagRI, PrayerMethod.muhammadiyah, PrayerMethod.muslimWorldLeague, PrayerMethod.ummulQura]) {
  const r = salat.waktuSalatHarian({tglM: 2, blnM: 12, thnM: 2026, ...jakarta, prayerMethod: m});
  console.log(`  ${m.name.padEnd(20)} subuh ${mf.dhhm(r.subuh.time!)}  isya ${mf.dhhm(r.isya.time!)}`);
}

// 3) Metode kustom + ihtiyath (menit pengaman) per waktu.
const kustom = salat.waktuSalatHarian({
  tglM: 2, blnM: 12, thnM: 2026, ...jakarta,
  prayerMethod: PrayerMethod.custom("Kustom -19/-17", -19, -17),
  ihtySubuh: 3, ihtyMagrib: 3,
});
console.log(`\nKustom -19/-17 (+3 menit): subuh ${mf.dhhm(kustom.subuh.time!)}, magrib ${mf.dhhm(kustom.magrib.time!)}`);

// 4) Jadwal rentang tanggal (mis. awal Ramadhan 1448 H). Nilai = jam desimal.
const rentang = salat.getSalatRange({
  tglAwal: 8, blnAwal: 2, thnAwal: 2027,
  tglAkhir: 12, blnAkhir: 2, thnAkhir: 2027,
  ...jakarta,
  prayerMethod: PrayerMethod.persatuanIslam,
});
console.log("\nTanggal      Subuh  Magrib Isya");
rentang.forEach((row, i) => {
  const t = (k: string) => mf.dhhm(row[k] as number);
  console.log(`  ${String(8 + i).padStart(2, "0")}-02-2027 ${t("subuh")}  ${t("magrib")}  ${t("isya")}`);
});

// 5) Lintang tinggi: status bukan "normal" ketika Matahari tidak cukup turun.
const oslo = salat.waktuSalatHarian({
  tglM: 21, blnM: 6, thnM: 2027, gLon: 10.75, gLat: 59.91, elev: 0, tmZn: 2,
  prayerMethod: PrayerMethod.muslimWorldLeague,
});
console.log(`\nOslo, 21 Juni 2027: subuh = ${oslo.subuh.status}, isya = ${oslo.isya.status}`);
