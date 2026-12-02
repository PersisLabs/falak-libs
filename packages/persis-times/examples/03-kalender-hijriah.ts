// Kalender Hijriah: konversi Masehi ↔ Hijriah dengan 4 kriteria + kalender aritmetik.
import {CalendarService, JulianDay} from "@persislabs/persis-times";

const cal = new CalendarService();
const jd = new JulianDay();

// 1) Masehi → Hijriah (tanggal sipil, Hijriah berganti saat ghurub tidak diperhitungkan di sini).
console.log("2 Desember 2026 menurut tiap kriteria:");
console.log(`  MABIMS         ${cal.serviceKalenderHijriahMABIMS(2, 12, 2026)}`);
console.log(`  Wujudul Hilal  ${cal.serviceKalenderHijriahWH(2, 12, 2026)}`);
console.log(`  Ummul Qura     ${cal.serviceKalenderHijriahUQ(2, 12, 2026)}`);
console.log(`  Turki / KHGT   ${cal.serviceKalenderHijriahTURKI(2, 12, 2026)}`);

// 2) Hijriah → Masehi: abq*(bulan, tahun) = JD tanggal 1 bulan Hijriah tersebut.
console.log("\nAwal bulan penting 1448 H:");
const kriteria = {
  "MABIMS": (b: number, t: number) => cal.abqMabims(b, t),
  "Wujudul Hilal": (b: number, t: number) => cal.abqWujudulHilal(b, t),
  "Ummul Qura": (b: number, t: number) => cal.abqUmmulQura(b, t),
  "Turki/KHGT": (b: number, t: number) => cal.abqTurki(b, t),
};
for (const [bulan, b] of [["1 Ramadhan", 9], ["1 Syawal", 10], ["1 Zulhijjah", 12]] as const) {
  console.log(`  ${bulan}`);
  for (const [nama, abq] of Object.entries(kriteria)) {
    console.log(`    ${nama.padEnd(14)} ${jd.jdkm(abq(b, 1448), 7)}`);
  }
}

// 3) Julian Day & kalender aritmetik (urfi).
const jdNow = jd.kmjd(2, 12, 2026, 19.5, 7); // 2 Des 2026 pukul 19.30 WIB
console.log(`\nJD 2 Des 2026 19:30 WIB = ${jdNow}`);
console.log(`Kembali ke Masehi       = ${jd.jdkm(jdNow, 7)} (jam ${jd.jdkm(jdNow, 7, "JAMDES")})`);
console.log(`Hijriah aritmetik       = ${jd.jdkh(jdNow, 7, 2, 2)}`);
const cjdn = Math.floor(jdNow + 0.5 + 7 / 24);
console.log(`Hari pasaran            = ${jd.cjdnkh(cjdn, {optResult: "HARI"})} ${jd.cjdnkh(cjdn, {optResult: "PASARAN"})}`);
