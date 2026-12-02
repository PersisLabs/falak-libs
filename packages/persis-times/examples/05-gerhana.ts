// Gerhana Matahari & Bulan: global, lokal, dan daftar per rentang tahun Hijriah.
import {JulianDay, LunarEclipseService, MathFunction, SolarEclipseService, TimeScale} from "@persislabs/persis-times";

const mf = new MathFunction();
const jd = new JulianDay();
const jam = (x: number | null | undefined, tz: number) =>
  x == null ? "-" : mf.dhhms(Number(jd.jdkm(x, tz, "JAMDES")), {secDecPlaces: 0});

// 1) Gerhana Matahari global. blnH/thnH = bulan Hijriah tempat gerhana terjadi (akhir bulan).
const solar = new SolarEclipseService();
const g = solar.solarEclipseGlobal({blnH: 9, thnH: 1445})!;
console.log("Gerhana Matahari Ramadhan 1445 H (global):");
console.log(`  jenis       ${g.jenis}`);
console.log(`  puncak      ${jd.jdkm(g.mxUT!)} ${jam(g.mxUT, 0)} UT`);
console.log(`  di          ${mf.dddms(g.latMx!, {sdp: 0, posNegSign: "LAT"})}, ${mf.dddms(g.lonMx!, {sdp: 0, posNegSign: "LON"})}`);
console.log(`  magnitudo   ${g.magnitude!.toFixed(4)}`);
console.log(`  totalitas   ${mf.dhhms(g.durasiTotalitas!, {optResult: "MMSS", secDecPlaces: 0})} (di titik puncak)`);
console.log(`  lebar jalur ${g.lebar!.toFixed(0)} km`);

// 2) Gerhana Matahari lokal: 20 April 2023 dilihat dari Jakarta.
const lokal = solar.solarEclipseLocal({
  blnH: 9, thnH: 1444, gLon: 106.8456, gLat: -6.2088, elev: 8, pres: 1010, temp: 27, tmZn: 7,
})!;
console.log("\nGerhana Matahari 20 April 2023 dari Jakarta:");
console.log(`  jenis       ${lokal.jenis}`);
console.log(`  mulai       ${jam(lokal.u1UT, 7)} WIB`);
console.log(`  puncak      ${jam(lokal.mxUT, 7)} WIB (tinggi Matahari ${lokal.altMx!.toFixed(1)}°)`);
console.log(`  selesai     ${jam(lokal.u4UT, 7)} WIB`);
console.log(`  magnitudo   ${lokal.magnitude!.toFixed(3)}, tertutup ${lokal.obscuration!.toFixed(1)}%`);

// 3) Daftar gerhana Bulan 1447–1448 H (waktu dalam UT; tampilkan dalam WIB).
console.log("\nGerhana Bulan 1447–1448 H (WIB):");
for (const e of new LunarEclipseService().lunarEclipseGlobalRangeHijri({tahunAwalH: 1447, tahunAkhirH: 1448})) {
  const total = e.durasiTotal ? `, total ${mf.dhhm(e.durasiTotal, {optResult: "HHMM"})}` : "";
  console.log(`  ${jd.jdkm(e.mx!, 7).padEnd(26)} puncak ${jam(e.mx, 7)}  ${e.jenis}${total}`);
}

// 4) Daftar gerhana Matahari global 1447–1450 H.
console.log("\nGerhana Matahari 1447–1450 H:");
for (const e of solar.solarEclipseGlobalRangeHijri({tahunAwalH: 1447, tahunAkhirH: 1450, timeScale: TimeScale.jdUT})) {
  console.log(`  ${jd.jdkm(e.mxUT!).padEnd(26)} ${e.jenis}`);
}
