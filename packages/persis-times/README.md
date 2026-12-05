# @persislabs/persis-times

Port TypeScript dari library Dart [`persis_times`](https://pub.dev/packages/persis_times) **v1.0.47**, yaitu mesin
hisab aplikasi **PERSIS TIMES** (Dewan Hisab dan Rukyat PP Persatuan Islam). Web developer bisa memakai **rumus yang
sama persis** dengan aplikasi Android/iOS Flutter-nya:

- Posisi Matahari **VSOP87D** & Bulan **ELPMPP02** (38.326 suku koreksi), juga versi **Meeus**
- **Waktu salat** (9 metode bawaan + kustom, ihtiyath, status lintang tinggi)
- **Arah kiblat** (bola, ellipsoid, Vincenty), bayangan kiblat harian, **rashdul kiblat** & antipoda Ka'bah
- **Kalender Hijriah**: MABIMS, Wujudul Hilal, Ummul Qura, Turki/KHGT, juga kalender aritmetik
- **Hisab awal bulan** & data hilal, **peta visibilitas hilal**
- **Gerhana Bulan & Matahari**: elemen Besselian, global & lokal, daftar per rentang tahun Hijriah
- Rumus tingkat aplikasi (`extras`): kriteria Odeh, Yallop, Maunder, Bruin, SAAO, MABIMS, KHGT, peta zona
  visibilitas, model Kastner, jarak Vincenty, hari raya & Ramadan, fase Bulan

Tanpa dependency runtime. Bisa dipakai di browser, Node, Bun, Deno, dan worker. Tersedia ESM, CJS, dan `.d.ts`.

Port bahasa lain:

- PHP [`persislabs/persis-times`](https://github.com/PersisLabs/persis-times-php)
- Java/Kotlin [`io.github.persislabs:persis-times`](https://github.com/PersisLabs/persis-times-java)
- Go [`github.com/PersisLabs/persis-times-go`](https://github.com/PersisLabs/persis-times-go)
- Rust [`persis-times`](https://github.com/PersisLabs/persis-times-rust)
- Dart/Flutter [`persislabs_persis_times`](https://github.com/PersisLabs/persis-times-dart) (pelengkap `persis_times`: rumus tingkat aplikasi + API bertipe)

## Instalasi

```bash
npm install @persislabs/persis-times
pnpm add @persislabs/persis-times
yarn add @persislabs/persis-times
bun add @persislabs/persis-times
deno add npm:@persislabs/persis-times
```

Tanpa bundler, langsung dari CDN:

```html
<script type="module">
  import {SalatService, PrayerMethod} from "https://cdn.jsdelivr.net/npm/@persislabs/persis-times/+esm";
</script>
```

Butuh Node.js 18 ke atas, atau browser modern (ES2022).

## Akurasi: identik dengan versi Dart

Setiap modul diuji paritas terhadap package Dart asli. Fixture JSON dihasilkan dengan menjalankan `persis_times`
1.0.47 di Dart (repo [persis-times-fixtures](https://github.com/PersisLabs/persis-times-fixtures), dipakai bersama
port bahasa lain), lalu output TypeScript dibandingkan kasus per kasus. Total 16.073 kasus, dan untuk modul astronomi inti hasilnya **identik bit per bit**.

### Opsi koreksi (opt-in)

Beberapa perilaku Dart 1.0.47 menyimpang dari rujukan ([#21](https://github.com/PersisLabs/falak-libs/issues/21)).
Bawaannya dibiarkan identik dengan aplikasi PERSIS TIMES; koreksinya bisa dipilih:

```ts
import {ArahKiblat, DynamicalTime, PrayerMethod} from "@persislabs/persis-times";

// ΔT dengan koefisien NASA yang benar + observasi IERS. Berlaku untuk seluruh library
// (kalender, hisab, gerhana). Memperbaiki panjang bulan tidak wajar di 1246–1276 H.
DynamicalTime.setModel("koreksi");

PrayerMethod.islamicSocietyNorthAmerica15; // ISNA −15°/−15° (entri bawaan tetap −18°/−18°)
new ArahKiblat().jarakQiblatSphericalRataRata(106.8456, -6.2088); // jari-jari rata-rata 6.371,0088 km
// HisabAwalBulanService.hitung({..., koreksiTrue: true}): longitudeTrue Bulan bernilai geometris
// QiblaService.getRashdulBulanRange({..., koreksi: true}): rashdul Bulan pada kulminasi atas (bawaan: bawah)
```

## Konvensi

- Bujur **timur positif**, lintang **utara positif**, dalam derajat desimal.
- `tmZn` = zona waktu dalam jam (WIB = 7, WITA = 8, WIT = 9).
- `elev` = ketinggian tempat (meter), `pres` = tekanan udara (mbar), `temp` = suhu (°C).
- `jd` = Julian Day (UT), `deltaT` = ΔT dalam detik (`new DynamicalTime().deltaT(jd)`).
- Nama class dan method **sama dengan versi Dart**. Parameter bernama di Dart (`{required int blnH, ...}`) menjadi
  satu objek opsi, misalnya `service.hitung({blnH, thnH, ...})`.
- Waktu dikembalikan sebagai **jam desimal** lokal. Format dengan `new MathFunction().dhhm(jam)` → `"11:41"`,
  `dhhms(jam)` → `"11:41:07.12"`, sudut dengan `dddms(derajat)` → `"295° 09’ 06.258”"`.

## Cara pakai

Setiap contoh di bawah adalah file di [`examples/`](examples) yang bisa langsung dijalankan
(`bun examples/01-waktu-salat.ts`). Blok **Hasil** adalah output asli skrip tersebut: dibuat oleh
`bun run examples` dan diperiksa test, jadi selalu sesuai dengan versi library ini.

Lokasi contoh: Jakarta (106,8456° BT, 6,2088° LS, 8 m, WIB).

### Waktu salat

Jadwal harian, perbandingan metode, metode kustom + ihtiyath, jadwal rentang tanggal, dan status di lintang tinggi.

<!-- contoh:01-waktu-salat.ts -->
```ts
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
```

Hasil:

```text
Jakarta, 2 Desember 2026 (Persatuan Islam):
  subuh     04:03
  syuruk    05:27
  duha      05:42
  zuhur     11:41
  asar      15:07
  magrib    17:56
  isya      19:11
  nisfuLail 22:59

Subuh & Isya per metode:
  Kemenag RI           subuh 04:03  isya 19:11
  Muhammadiyah         subuh 04:12  isya 19:11
  Muslim World League  subuh 04:12  isya 19:06
  Ummul Qura           subuh 04:10  isya 19:26

Kustom -19/-17 (+3 menit): subuh 04:11, magrib 17:59

Tanggal      Subuh  Magrib Isya
  08-02-2027 04:35  18:17  19:28
  09-02-2027 04:36  18:17  19:28
  10-02-2027 04:36  18:17  19:28
  11-02-2027 04:36  18:16  19:28
  12-02-2027 04:37  18:16  19:27

Oslo, 21 Juni 2027: subuh = bright, isya = bright
```
<!-- /contoh -->

### Arah kiblat & rashdul kiblat

Arah (bola, ellipsoid, Vincenty), jarak, jam bayangan kiblat harian, dan tanggal rashdul kiblat.

<!-- contoh:02-kiblat.ts -->
```ts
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
```

Hasil:

```text
Kiblat dari Jakarta:
  arah (bola)      295° 09’ 06.26”
  arah (ellipsoid) 295° 00’ 20.56”
  arah (Vincenty)  295° 01’ 28.85”  = 295.0247° dari utara
  jarak (Vincenty) 7922.2 km
  bayangan kiblat 2 Des 2026: 08:49:02 WIB

Rashdul kiblat 2026 (tahun dari thnM):
  Kamis, 28 Mei 2026 pukul 16:17:58 WIB
  Rabu, 15 Juli 2026 pukul 16:26:42 WIB

Arah kiblat (Vincenty) & jarak:
  London    118.87°  4795 km
  New York   58.40°  10324 km
  Tokyo     293.09°  9491 km
```
<!-- /contoh -->

### Kalender Hijriah

Konversi Masehi ↔ Hijriah menurut MABIMS, Wujudul Hilal, Ummul Qura, dan Turki/KHGT, plus Julian Day dan kalender aritmetik.

<!-- contoh:03-kalender-hijriah.ts -->
```ts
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
```

Hasil:

```text
2 Desember 2026 menurut tiap kriteria:
  MABIMS         Rabu, 2 Desember 2026 M | 22 Jumadal Akhirah 1448 H
  Wujudul Hilal  Rabu, 2 Desember 2026 M | 22 Jumadal Akhirah 1448 H
  Ummul Qura     Rabu, 2 Desember 2026 M | 22 Jumadal Akhirah 1448 H
  Turki / KHGT   Rabu, 2 Desember 2026 M | 23 Jumadal Akhirah 1448 H

Awal bulan penting 1448 H:
  1 Ramadhan
    MABIMS         Senin, 8 Februari 2027
    Wujudul Hilal  Senin, 8 Februari 2027
    Ummul Qura     Senin, 8 Februari 2027
    Turki/KHGT     Senin, 8 Februari 2027
  1 Syawal
    MABIMS         Rabu, 10 Maret 2027
    Wujudul Hilal  Rabu, 10 Maret 2027
    Ummul Qura     Selasa, 9 Maret 2027
    Turki/KHGT     Selasa, 9 Maret 2027
  1 Zulhijjah
    MABIMS         Sabtu, 8 Mei 2027
    Wujudul Hilal  Sabtu, 8 Mei 2027
    Ummul Qura     Jum'at, 7 Mei 2027
    Turki/KHGT     Jum'at, 7 Mei 2027

JD 2 Des 2026 19:30 WIB = 2461377.0208333335
Kembali ke Masehi       = Rabu, 2 Desember 2026 (jam 19.5)
Hijriah aritmetik       = Rabu, 21 Jumadal Akhirah 1448
Hari pasaran            = Rabu Pon
```
<!-- /contoh -->

### Hisab awal bulan (data hilal)

Ijtimak, ghurub, umur, tinggi, elongasi, q Odeh, serta status kriteria MABIMS, Turki/KHGT, dan wujudul hilal.

<!-- contoh:04-hisab-awal-bulan.ts -->
```ts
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
```

Hasil:

```text
Hilal awal Ramadhan 1448 H, Jakarta (tbhHari = 0)
  Ijtimak (geosentris)   Sabtu, 6 Februari 2027 22:56:04 WIB
  Ghurub Matahari        Sabtu, 6 Februari 2027 18:17:31 WIB
  Terbenam Bulan         Sabtu, 6 Februari 2027 18:06:00 WIB
  Umur hilal             -04h 39m
  Tinggi hilal hakiki    -3° 34’ 28” (toposentris, pusat piringan)
  Tinggi hilal mar'i     -2° 52’ 14” (+refraksi, piringan atas)
  Elongasi (geo / topo)  2.18° / 2.95°
  q Odeh                 -9.678
  Kriteria MABIMS        tidak memenuhi
  Kriteria Turki/KHGT    tidak memenuhi
  Wujudul hilal          tidak memenuhi

Hilal awal Ramadhan 1448 H, Jakarta (tbhHari = 1)
  Ijtimak (geosentris)   Sabtu, 6 Februari 2027 22:56:04 WIB
  Ghurub Matahari        Ahad, 7 Februari 2027 18:17:25 WIB
  Terbenam Bulan         Ahad, 7 Februari 2027 18:46:33 WIB
  Umur hilal             19h 21m
  Tinggi hilal hakiki    5° 59’ 02” (toposentris, pusat piringan)
  Tinggi hilal mar'i     6° 26’ 36” (+refraksi, piringan atas)
  Elongasi (geo / topo)  8.93° / 8.15°
  q Odeh                 0.694
  Kriteria MABIMS        memenuhi
  Kriteria Turki/KHGT    memenuhi
  Wujudul hilal          memenuhi
```
<!-- /contoh -->

### Gerhana Matahari & Bulan

Gerhana global, kontak lokal di satu kota, dan daftar gerhana per rentang tahun Hijriah. Parameter `blnH`/`thnH` adalah bulan Hijriah tempat gerhana terjadi (gerhana Matahari selalu di akhir bulan, gerhana Bulan di pertengahan bulan).

<!-- contoh:05-gerhana.ts -->
```ts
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
```

Hasil:

```text
Gerhana Matahari Ramadhan 1445 H (global):
  jenis       Sentral Total
  puncak      Senin, 8 April 2024 18:17:18 UT
  di          25° 17’ 24”N, 104° 08’ 21”W
  magnitudo   1.0566
  totalitas   04m 29s (di titik puncak)
  lebar jalur 198 km

Gerhana Matahari 20 April 2023 dari Jakarta:
  jenis       GERHANA MATAHARI SEBAGIAN
  mulai       09:29:22 WIB
  puncak      10:45:18 WIB (tinggi Matahari 65.9°)
  selesai     12:06:37 WIB
  magnitudo   0.498, tertutup 39.0%

Gerhana Bulan 1447–1448 H (WIB):
  Senin, 8 September 2025    puncak 01:11:46  GERHANA BULAN TOTAL, total 01h 22m
  Selasa, 3 Maret 2026       puncak 18:33:40  GERHANA BULAN TOTAL, total 00h 58m
  Jum'at, 28 Agustus 2026    puncak 11:12:52  GERHANA BULAN SEBAGIAN
  Ahad, 21 Februari 2027     puncak 06:12:52  GERHANA BULAN PENUMBRAL

Gerhana Matahari 1447–1450 H:
  Ahad, 21 September 2025    Non Sentral Sebagian
  Selasa, 17 Februari 2026   Sentral Cincin
  Rabu, 12 Agustus 2026      Sentral Total
  Sabtu, 6 Februari 2027     Sentral Cincin
  Senin, 2 Agustus 2027      Sentral Total
  Rabu, 26 Januari 2028      Sentral Cincin
  Sabtu, 22 Juli 2028        Sentral Total
  Ahad, 14 Januari 2029      Non Sentral Sebagian
```
<!-- /contoh -->

### Posisi Matahari & Bulan

Ringkasan efemeris siap pakai, fungsi posisi tingkat rendah (VSOP87D/ELPMPP02 dan Meeus), serta format sudut/jam.

<!-- contoh:06-posisi-matahari-bulan.ts -->
```ts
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
```

Hasil:

```text
2 Des 2026 06:00 WIB, Jakarta (JD 2461376.4583333335, ΔT 72.48 s)
  Matahari: deklinasi -21° 54’ 47.1”, jarak 0.986039 AU
  Bulan   : RA 11:14:15.6, deklinasi 2° 37’ 24.4”
            jarak 381275 km, iluminasi 42.6%
            tinggi 79.29°, azimut 33.90°
            terbit 00:15, transit 06:24, terbenam 12:35 WIB

Fungsi tingkat rendah:
  bujur ekliptika Matahari (apparent) 249.763035°
  equation of time                   +10m 49.4s
  tinggi Bulan toposentris (htc)     79.2012°
  elongasi Bulan–Matahari (geo)      81.3087°
  deklinasi Matahari Meeus vs VSOP   -21.912953° vs -21.913073°

Format:
  dddms(-6.2088, LINTANG)  6° 12’ 31.68” LS
  dddms(106.8456, BUJUR)   106° 50’ 44.16” BT
  dhhms(17.9333)           17:55:59.88
  dhhm(17.9333)            17:56
```
<!-- /contoh -->

### Rumus tingkat aplikasi (`extras`)

Kriteria visibilitas hilal per titik, peta zona visibilitas global, model Kastner, jarak Vincenty, hari raya & malam Ramadhan, dan fase Bulan.

<!-- contoh:07-extras.ts -->
```ts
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
```

Hasil:

```text
Visibilitas hilal, ghurub 7 Feb 2027, Jakarta:
  tinggi topo 6.07°, mar'i 6.21°, ARCV 6.91°, DAZ 4.30°, W 0.150'
  Odeh   q = 0.682   (≥ 5.65 mata telanjang, ≥ 2.00 alat bantu optik)
  Yallop q = -0.290   (> 0.216 mudah terlihat)
  Maunder  = -3.424   terpenuhi: tidak
  Bruin    = -4.150   terpenuhi: tidak
  SAAO     = optik 0.202, mata -1.695
  MABIMS   = 2.518   terpenuhi: ya
  Turki    = 0.918   terpenuhi: ya

Peta Odeh 1 Ramadhan 1448 H (ghurub 7-2-2027):
  zona A: mata telanjang          poligon 237 titik
  zona B: alat optik, bisa mata   poligon 237 titik
  zona C: alat optik saja         poligon 237 titik
  zona merah: tidak mungkin       poligon 237 titik
  garis ketinggian 0°–5°: 5 garis

Kastner Ramadhan 1448 H, JAKARTA, INDONESIA, Ahad, 7 Februari 2027 M, ghurub 18:17:25:
  langit bersih (k=0.2)   Dm maks 0.64, pertama terlihat -
  langit moderat (k=0.4)  Dm maks -2.95, pertama terlihat -
  langit kotor (k=0.6)    Dm maks -5.85, pertama terlihat -

Jakarta → Bandung: 116.02 km, azimut 132.54°
Hari raya (mabims): 1 Ramadhan 2027-02-08, Idulfitri 2027-03-10, Iduladha 2027-05-17
Hari raya (turki ): 1 Ramadhan 2027-02-08, Idulfitri 2027-03-09, Iduladha 2027-05-16
Malam 7 Feb 2027 sudah Ramadhan? true; malam 6 Feb? false

Fase Bulan Januari–Februari 2027 (WIB):
  08-01-2027 03:24  Bulan Baru (New Moon)
  16-01-2027 03:34  Kuartir Pertama
  22-01-2027 19:17  Bulan Purnama (Full Moon)
  29-01-2027 17:56  Kuartir Akhir
  06-02-2027 22:56  Bulan Baru (New Moon)
  14-02-2027 14:58  Kuartir Pertama
  21-02-2027 06:24  Bulan Purnama (Full Moon)
  28-02-2027 12:16  Kuartir Akhir
```
<!-- /contoh -->

## Ukuran

Bundle sekitar 4,4 MB (±1,3 MB gzip), sebagian besar berupa tabel koefisien VSOP87D/ELPMPP02 yang diperlukan untuk semua perhitungan
posisi Bulan presisi tinggi. Untuk aplikasi web, sebaiknya jalankan perhitungan berat (peta visibilitas, rentang
gerhana) di **Web Worker**.

## Pengembangan

```bash
bun run test              # unduh fixture paritas (dipin di test/fixtures.lock.json) lalu jalankan test
bun run build             # tsdown → dist/ (ESM + CJS + d.ts)
bun run convert-data      # regenerasi src/data dari package Dart di ~/.pub-cache
bun run examples          # jalankan examples/ & perbarui blok contoh di README
bun run fixtures:fetch    # hanya unduh fixture ke test/fixtures/ (--force untuk unduh ulang)
```

Fixture dan generator Dart-nya ada di [PersisLabs/persis-times-fixtures](https://github.com/PersisLabs/persis-times-fixtures).
Untuk menguji dengan fixture lokal, set `PERSIS_TIMES_FIXTURES=<folder>`.

Panduan port & semantik angka Dart vs JS ada di [PORTING.md](PORTING.md). Kejanggalan di kode Dart sengaja
**dipertahankan** demi paritas, dan ditandai `// CATATAN:` di sumber.

### Rilis ke npm

Satu kali publish ke registry npm sudah cukup: npm, pnpm, yarn, dan bun semuanya memasang dari registry yang sama.

1. Naikkan `version` di `package.json` (semver), lalu commit.
2. Push tag: `git tag persis-times-v<versi> && git push origin persis-times-v<versi>`.
3. Workflow `.github/workflows/release-persis-times.yml` akan mencocokkan tag dengan versi, menjalankan typecheck,
   test, dan build (`prepublishOnly`), lalu `npm publish --provenance`. Workflow ini butuh secret repo `NPM_TOKEN`.

Publish manual dari mesin lokal: `npm login`, lalu `npm publish` di folder ini (`bun publish` juga bisa).

## Lisensi

MIT, mengikuti library asli [abusabda/PERSIS-TIMES](https://github.com/abusabda/PERSIS-TIMES).
