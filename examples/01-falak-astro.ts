// @persislabs/falak-astro: waktu shalat, tanggal Hijriah, data hilal.
import {Globe, Hilal, hijriDate, jdToDate, prayerTimes, R2D} from "@persislabs/falak-astro";

const wib = (d: Date | number) => new Date(+d + 7 * 3600e3).toISOString().slice(0, 16).replace("T", " ");

// 1) Waktu shalat Bojongsoang, Bandung (bujur timur positif, ketinggian meter).
const bojongsoang = {lat: -6.981637, lon: 107.636571, height: 665};
const times = prayerTimes({year: 2026, month: 12, day: 2}, bojongsoang, {
  alt_subuh: -20, alt_isya: -18, alt_ashar: 1, subuh: 2, maghrib: 2,
});
console.log("Waktu shalat Bojongsoang, 2 Desember 2026 (WIB):");
for (const t of times) console.log(`  ${t.name.padEnd(8)} ${wib(t.time).slice(11)}`);

// 2) Tanggal Hijriah dengan kriteria MABIMS (tinggi 3°, elongasi 6,4°), zona +420 menit.
const jakarta = {lat: -6.170167, lon: 106.831};
const h = hijriDate(new Date("2026-12-02T05:00:00Z"), jakarta, {alt: 3, elongation: 6.4}, 420);
console.log(`\n2 Desember 2026 = ${h.day} ${h.monthName} ${h.year} H`);

// 3) Data hilal Ramadhan 1448 H saat maghrib di Jakarta.
const hilal = Hilal.create(1448, 9);
console.log(`\nKonjungsi Ramadhan 1448 H: ${wib(jdToDate(hilal.conjunction))} WIB`);
const g = Globe.fromLoc(jakarta);
for (const hari of [0, 1]) {
  const o = hilal.calc(g, hari, {alt: "a"});
  console.log(`  maghrib +${hari} hari: tinggi ${(o.alt * R2D).toFixed(2)}°, elongasi ${(o.elongation * R2D).toFixed(2)}°`);
}
