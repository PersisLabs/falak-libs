// @persislabs/persis-times: waktu salat, kiblat, kalender Hijriah, hisab awal bulan, gerhana.
import {
  CalendarService, HisabAwalBulanService, JulianDay, MathFunction, PrayerMethod, QiblaService, SalatService,
  SolarEclipseService,
} from "@persislabs/persis-times";

const mf = new MathFunction();
const jd = new JulianDay();
const status = (s: number) => (s === 1 ? "memenuhi" : "tidak memenuhi");
const jakarta = {gLon: 106.8456, gLat: -6.2088, elev: 8, tmZn: 7}; // bujur timur positif, tmZn dalam jam

// 1) Waktu salat. Setiap waktu: {time: jam desimal | null, status}.
const salat = new SalatService().waktuSalatHarian({tglM: 2, blnM: 12, thnM: 2026, ...jakarta, prayerMethod: PrayerMethod.persatuanIslam});
console.log("Waktu salat Jakarta, 2 Desember 2026 (Persatuan Islam):");
for (const [nama, v] of Object.entries(salat)) console.log(`  ${nama.padEnd(9)} ${v.isNormal ? mf.dhhm(v.time!) : v.status}`);

// 2) Arah & jarak kiblat.
const q = new QiblaService().getQibla({tglM: 2, blnM: 12, thnM: 2026, ...jakarta});
console.log(`\nKiblat Jakarta: ${mf.dddms(q.arahVincenty, {sdp: 2})} dari utara, jarak ${q.jarakVincentyKm.toFixed(1)} km`);

// 3) Kalender Hijriah (Masehi → Hijriah, dan awal bulan Hijriah → Masehi).
const cal = new CalendarService();
console.log(`\n${cal.serviceKalenderHijriahMABIMS(2, 12, 2026)}`);
console.log(`1 Ramadhan 1448 H (MABIMS): ${jd.jdkm(cal.abqMabims(9, 1448), 7)}`);
console.log(`1 Syawal 1448 H   (MABIMS): ${jd.jdkm(cal.abqMabims(10, 1448), 7)}`);

// 4) Hisab awal bulan: data hilal saat ghurub sehari setelah ijtimak (tbhHari: 1).
const h = new HisabAwalBulanService().hitung({
  blnH: 9, thnH: 1448, gLon: jakarta.gLon, gLat: jakarta.gLat, tmZn: 7, elev: 8, pres: 1010, temp: 10,
  tbhHari: 1, optKriteria: 1,
});
console.log(`\nIjtimak Ramadhan 1448 H: ${jd.jdkm(h.geojdIjtimak, 7)} ${mf.dhhms(Number(jd.jdkm(h.geojdIjtimak, 7, "JAMDES")), {secDecPlaces: 0})} WIB`);
console.log(`Ghurub ${jd.jdkm(h.sunsetJD, 7)}: tinggi hilal ${mf.dddms(h.moonTopo.altitudeAirlessCenter, {sdp: 0})}, elongasi ${h.hilal.elongationGeo.toFixed(2)}°`);
console.log(`MABIMS ${status(h.imkanMabimsStatus)}, Turki/KHGT ${status(h.imkanTurkiStatus)}, wujudul hilal ${status(h.wujudHilalStatus)}`);

// 5) Gerhana Matahari global (blnH/thnH = bulan Hijriah tempat gerhana terjadi).
const g = new SolarEclipseService().solarEclipseGlobal({blnH: 9, thnH: 1445})!;
console.log(`\nGerhana ${jd.jdkm(g.mxUT!)}: ${g.jenis}, magnitudo ${g.magnitude!.toFixed(4)}, totalitas ${mf.dhhms(g.durasiTotalitas!, {optResult: "MMSS", secDecPlaces: 0})}`);
