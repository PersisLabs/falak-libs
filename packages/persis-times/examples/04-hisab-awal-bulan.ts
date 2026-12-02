// Hisab awal bulan: data hilal Ramadhan 1448 H di Jakarta, saat ghurub hari ijtimak & sehari sesudahnya.
import {HisabAwalBulanService, JulianDay, MathFunction} from "@persislabs/persis-times";

const mf = new MathFunction();
const jd = new JulianDay();
const tmZn = 7;
const waktu = (x: number) => `${jd.jdkm(x, tmZn)} ${mf.dhhms(Number(jd.jdkm(x, tmZn, "JAMDES")), {secDecPlaces: 0})} WIB`;
const status = (s: number) => (s === 1 ? "memenuhi" : "tidak memenuhi");

for (const tbhHari of [0, 1]) {
  const h = new HisabAwalBulanService().hitung({
    blnH: 9, thnH: 1448,         // bulan yang dicari awalnya
    gLon: 106.8456, gLat: -6.2088, elev: 8, tmZn,
    pres: 1010, temp: 27,
    tbhHari,                     // 0 = ghurub hari ijtimak, 1 = sehari sesudahnya
    optKriteria: 1,
  });

  console.log(`Hilal awal Ramadhan 1448 H, Jakarta (tbhHari = ${tbhHari})`);
  console.log(`  Ijtimak (geosentris)   ${waktu(h.geojdIjtimak)}`);
  console.log(`  Ghurub Matahari        ${waktu(h.sunsetJD)}`);
  console.log(`  Terbenam Bulan         ${h.moonsetJD ? waktu(h.moonsetJD) : "-"}`);
  console.log(`  Umur hilal             ${mf.dhhm((h.sunsetJD - h.geojdIjtimak) * 24, {optResult: "HHMM"})}`);
  console.log(`  Tinggi hilal hakiki    ${mf.dddms(h.moonTopo.altitudeAirlessCenter, {sdp: 0})} (toposentris, pusat piringan)`);
  console.log(`  Tinggi hilal mar'i     ${mf.dddms(h.moonTopo.altitudeObservedUpper, {sdp: 0})} (+refraksi, piringan atas)`);
  console.log(`  Elongasi (geo / topo)  ${h.hilal.elongationGeo.toFixed(2)}° / ${h.hilal.elongationTopo.toFixed(2)}°`);
  console.log(`  q Odeh                 ${h.hilal.qOdeh.toFixed(3)}`);
  console.log(`  Kriteria MABIMS        ${status(h.imkanMabimsStatus)}`);
  console.log(`  Kriteria Turki/KHGT    ${status(h.imkanTurkiStatus)}`);
  console.log(`  Wujudul hilal          ${status(h.wujudHilalStatus)}\n`);
}
