// Arah & jarak kiblat, bayangan kiblat harian, rashdul kiblat.
import {ArahKiblat, JulianDay, MathFunction, QiblaService} from "@persislabs/persis-times";

const mf = new MathFunction();
const jd = new JulianDay();

const q = new QiblaService().getQibla({tglM: 2, blnM: 12, thnM: 2026, gLon: 106.8456, gLat: -6.2088, tmZn: 7});
console.log("Kiblat dari Jakarta:");
console.log(`  arah (bola)      ${mf.dddms(q.arahSpherical, {sdp: 2})}`);
console.log(`  arah (ellipsoid) ${mf.dddms(q.arahEllipsoid, {sdp: 2})}`);
console.log(`  arah (Vincenty)  ${mf.dddms(q.arahVincenty, {sdp: 2})}  = ${q.arahVincenty.toFixed(4)}° dari utara`);
console.log(`  jarak (Vincenty) ${q.jarakVincentyKm.toFixed(1)} km`);
console.log(`  bayangan kiblat 2 Des 2026: ${q.bayangan1 == null ? "-" : mf.dhhms(q.bayangan1, {secDecPlaces: 0})} WIB`);

// Rashdul kiblat: Matahari tepat di atas Ka'bah (bayangan benda tegak mengarah kiblat).
const fmt = (e: {jd: number}) => `${jd.jdkm(e.jd, 7)} pukul ${mf.dhhms(Number(jd.jdkm(e.jd, 7, "JAMDES")), {secDecPlaces: 0})} WIB`;
console.log("\nRashdul kiblat 2026 (tahun dari thnM):");
console.log(`  ${fmt(q.rashdul1)}`);
console.log(`  ${fmt(q.rashdul2)}`);

// Kota lain, langsung lewat ArahKiblat.
const ak = new ArahKiblat();
console.log("\nArah kiblat (Vincenty) & jarak:");
for (const [kota, lon, lat] of [["London", -0.1276, 51.5072], ["New York", -74.006, 40.7128], ["Tokyo", 139.6917, 35.6895]] as const) {
  const arah = ak.arahQiblaVincenty(lon, lat, "PtoQ");
  const jarak = ak.arahQiblaVincenty(lon, lat, "Dist") / 1000;
  console.log(`  ${kota.padEnd(9)} ${arah.toFixed(2).padStart(6)}°  ${jarak.toFixed(0)} km`);
}
