// Posisi Matahari & Bulan (VSOP87D + ELPMPP02), ringkasan efemeris, dan format sudut/jam.
import {
  DynamicalTime, JulianDay, MathFunction, MoonFunction, MoonService, SunCalculator, SunFunction, SunService,
} from "@persislabs/persis-times";

const mf = new MathFunction();
const jdc = new JulianDay();
const lokasi = {gLon: 106.8456, gLat: -6.2088, elev: 8, tmZn: 7, temp: 27, pres: 1010};
const saat = {tglM: 2, blnM: 12, thnM: 2026, jam: 6, menit: 0, detik: 0}; // 06:00 WIB

// 1) Ringkasan efemeris siap pakai (geosentris & toposentris).
const sun = new SunService().calculate({...saat, ...lokasi});
const moon = new MoonService().calculate({...saat, ...lokasi});
console.log(`2 Des 2026 06:00 WIB, Jakarta (JD ${sun.jd}, ΔT ${sun.deltaT.toFixed(2)} s)`);
console.log(`  Matahari: deklinasi ${mf.dddms(sun.geoDeclinationApparent, {sdp: 1})}, jarak ${sun.geoDistanceAu.toFixed(6)} AU`);
console.log(`  Bulan   : RA ${mf.dhhms(moon.geoRightAscensionApparent / 15, {secDecPlaces: 1})}, deklinasi ${mf.dddms(moon.geoDeclinationApparent, {sdp: 1})}`);
console.log(`            jarak ${moon.geoDistanceKm.toFixed(0)} km, iluminasi ${moon.geoIlluminatedFraction.toFixed(1)}%`);
console.log(`            tinggi ${moon.topoAltitudeCenterObserved.toFixed(2)}°, azimut ${moon.topoAzimuthApparent.toFixed(2)}°`);
const jamLokal = (x?: number | null) => (x ? mf.dhhm(Number(jdc.jdkm(x, 7, "JAMDES"))) : "-");
console.log(`            terbit ${jamLokal(moon.jdMoonRise)}, transit ${jamLokal(moon.jdMoonTransit)}, terbenam ${jamLokal(moon.jdMoonSet)} WIB`);

// 2) Fungsi tingkat rendah: argumen (jd UT, deltaT, bujur, lintang, elevasi, ...).
const jd = jdc.kmjd(2, 12, 2026, 6.0, 7);
const dT = new DynamicalTime().deltaT(jd);
const sf = new SunFunction();
const mo = new MoonFunction();
console.log("\nFungsi tingkat rendah:");
console.log(`  bujur ekliptika Matahari (apparent) ${sf.sunGeocentricLongitude(jd, dT, "Appa").toFixed(6)}°`);
console.log(`  equation of time                   ${mf.dhhms(sf.equationOfTime(jd, dT), {optResult: "MMSS", secDecPlaces: 1, posNegSign: "+-"})}`);
console.log(`  tinggi Bulan toposentris (htc)     ${mo.moonTopocentricAltitude(jd, dT, lokasi.gLon, lokasi.gLat, lokasi.elev, 1010, 27, "htc").toFixed(4)}°`);
console.log(`  elongasi Bulan–Matahari (geo)      ${mo.moonSunGeocentricElongation(jd, dT).toFixed(4)}°`);

// 3) Algoritma Meeus (lebih ringan, presisi sedikit di bawah VSOP87/ELP).
console.log(`  deklinasi Matahari Meeus vs VSOP   ${new SunCalculator().sunGeocentricDeclination(jd, dT).toFixed(6)}° vs ${sf.sunGeocentricDeclination(jd, dT).toFixed(6)}°`);

// 4) Format sudut & jam.
console.log("\nFormat:");
console.log(`  dddms(-6.2088, LINTANG)  ${mf.dddms(-6.2088, {posNegSign: "L", sdp: 2})}`);
console.log(`  dddms(106.8456, BUJUR)   ${mf.dddms(106.8456, {posNegSign: "B", sdp: 2})}`);
console.log(`  dhhms(17.9333)           ${mf.dhhms(17.9333)}`);
console.log(`  dhhm(17.9333)            ${mf.dhhm(17.9333)}`);
