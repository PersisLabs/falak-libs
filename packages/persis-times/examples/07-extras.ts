// Rumus tingkat aplikasi PERSIS TIMES: kriteria visibilitas hilal, peta visibilitas, Kastner,
// jarak Vincenty, hari raya & Ramadan, fase Bulan.
import {
  astroUntukAkurasi, bruin, computeVisibility, faseBulanSetahun, hariRayaBerikutnya, hitungKastner,
  KastnerMode, KastnerObserver, KastnerOptics, kriteriaMabims, kriteriaTurki, maunder, MathFunction,
  NAMA_FASE_BULAN, preHitungIjtimak, qOdeh, qYallop, RamadanHelper, saao, sunsetValues, vincentyDistance,
} from "@persislabs/persis-times";

const mf = new MathFunction();

// 1) Kriteria visibilitas hilal di satu titik (ghurub 7 Feb 2027, Jakarta).
const {sn, mo} = astroUntukAkurasi("Akurasi Sedang"); // Meeus; "Akurasi Tinggi" = VSOP87/ELPMPP02
const ijt = preHitungIjtimak(9, 1448);                // ijtimak menjelang Ramadhan 1448 H
const v = sunsetValues(7, 2, 2027, -6.2088, 106.8456, ijt.jdIjtimak, sn, mo)!;
const ya = (x: number) => (x >= 0 ? "ya" : "tidak");
console.log("Visibilitas hilal, ghurub 7 Feb 2027, Jakarta:");
console.log(`  tinggi topo ${v.moonAltTopo.toFixed(2)}°, mar'i ${v.moonAltMari.toFixed(2)}°, ARCV ${v.arcv.toFixed(2)}°, DAZ ${v.daz.toFixed(2)}°, W ${v.w.toFixed(3)}'`);
console.log(`  Odeh   q = ${qOdeh(v.arcv, v.w).toFixed(3)}   (≥ 5.65 mata telanjang, ≥ 2.00 alat bantu optik)`);
console.log(`  Yallop q = ${qYallop(v.arcvGeo, v.wYallop).toFixed(3)}   (> 0.216 mudah terlihat)`);
console.log(`  Maunder  = ${maunder(v.arcv, v.daz).toFixed(3)}   terpenuhi: ${ya(maunder(v.arcv, v.daz))}`);
console.log(`  Bruin    = ${bruin(v.arcv, v.w).toFixed(3)}   terpenuhi: ${ya(bruin(v.arcv, v.w))}`);
const s = saao(v.moonAltTopo, v.daz);
console.log(`  SAAO     = optik ${s.v1.toFixed(3)}, mata ${s.v2.toFixed(3)}`);
console.log(`  MABIMS   = ${kriteriaMabims(v.moonAltMari, v.eloGeo).toFixed(3)}   terpenuhi: ${ya(kriteriaMabims(v.moonAltMari, v.eloGeo))}`);
console.log(`  Turki    = ${kriteriaTurki(v.moonAltGeo, v.eloGeo).toFixed(3)}   terpenuhi: ${ya(kriteriaTurki(v.moonAltGeo, v.eloGeo))}`);

// 2) Peta zona visibilitas global (poligon [lat, lon] siap digambar di Leaflet/Mapbox/Google Maps).
const peta = computeVisibility({blnH: 9, thnH: 1448, tbhHari: 1, method: "Odeh", latStep: 5});
console.log(`\nPeta Odeh 1 Ramadhan 1448 H (ghurub ${peta.info.tglM}-${peta.info.blnM}-${peta.info.thnM}):`);
["A: mata telanjang", "B: alat optik, bisa mata", "C: alat optik saja", "merah: tidak mungkin"].forEach((nama, i) => {
  console.log(`  zona ${nama.padEnd(26)} poligon ${peta.polygons[i].length} titik`);
});
console.log(`  garis ketinggian 0°–5°: ${peta.altitudeLines.filter((l) => l.length).length} garis`);

// 3) Model Kastner: kecerahan hilal relatif terhadap langit senja (Dm ≥ 1 = berpeluang terlihat).
const k = hitungKastner({
  blnH: 9, thnH: 1448, tambahHari: 1, jumlahMenit: 40, mode: KastnerMode.kasatMata,
  obs: new KastnerObserver({name: "INDONESIA Jakarta", lat: -6.2088, lon: 106.8456, elev: 8, tz: 7}),
  sky: new KastnerOptics(), hilal: new KastnerOptics(),
});
console.log(`\nKastner ${k.namaBulan} ${k.thnH} H, ${k.lokasi}, ${k.masehi}, ghurub ${k.sunsetStr}:`);
["bersih (k=0.2)", "moderat (k=0.4)", "kotor (k=0.6)"].forEach((langit, i) =>
  console.log(`  langit ${langit.padEnd(16)} Dm maks ${Math.max(...k.dm[i]).toFixed(2)}, pertama terlihat ${k.firstStr[i]}`),
);

// 4) Jarak geodesik Vincenty (WGS84).
const d = vincentyDistance(-6.2088, 106.8456, -6.9175, 107.6191); // Jakarta → Bandung
console.log(`\nJakarta → Bandung: ${d.jarakKm.toFixed(2)} km, azimut ${d.azimutAwal.toFixed(2)}°`);

// 5) Hari raya berikutnya & malam Ramadhan (kalender "mabims" | "turki" | "ummulqura").
for (const key of ["mabims", "turki"]) {
  const h = hariRayaBerikutnya(key, {tahun: 2026, bulan: 12, tanggal: 2});
  console.log(`Hari raya (${key.padEnd(6)}): 1 Ramadhan ${h.ramadan!.iso.slice(0, 10)}, Idulfitri ${h.fitri!.iso.slice(0, 10)}, Iduladha ${h.adha!.iso.slice(0, 10)}`);
}
const rh = new RamadanHelper();
console.log(`Malam 7 Feb 2027 sudah Ramadhan? ${rh.isRamadanMalam(7, 2, 2027, "mabims")}; malam 6 Feb? ${rh.isRamadanMalam(6, 2, 2027, "mabims")}`);

// 6) Fase Bulan setahun (waktu lokal).
console.log("\nFase Bulan Januari–Februari 2027 (WIB):");
for (const f of faseBulanSetahun(2027, 7).filter((f) => f.bulan <= 2)) {
  console.log(`  ${String(f.tanggal).padStart(2, "0")}-${String(f.bulan).padStart(2, "0")}-${f.tahun} ${mf.dhhm(f.hour)}  ${NAMA_FASE_BULAN[f.kind]}`);
}
