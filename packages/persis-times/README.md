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
1.0.47 di Dart (`tools/parity`), lalu output TypeScript dibandingkan kasus per kasus. Total lebih dari 15.000
kasus, dan untuk modul astronomi inti hasilnya **identik bit per bit**.

## Konvensi

- Bujur **timur positif**, lintang **utara positif**, dalam derajat desimal.
- `tmZn` = zona waktu dalam jam (WIB = 7, WITA = 8, WIT = 9).
- `elev` = ketinggian tempat (meter), `pres` = tekanan udara (mbar), `temp` = suhu (°C).
- `jd` = Julian Day (UT), `deltaT` = ΔT dalam detik (`new DynamicalTime().deltaT(jd)`).
- Nama class dan method **sama dengan versi Dart**. Parameter bernama di Dart (`{required int blnH, ...}`) menjadi
  satu objek opsi, misalnya `service.hitung({blnH, thnH, ...})`.
- Waktu dikembalikan sebagai **jam desimal** lokal. Format dengan `new MathFunction().dhhm(jam)` → `"11:41"`,
  `dhhms(jam)` → `"11:41:07.12"`, sudut dengan `dddms(derajat)` → `"295° 09’ 06.258”"`.

## Contoh

### Waktu salat

```ts
import {MathFunction, PrayerMethod, SalatService} from "@persislabs/persis-times";

const mf = new MathFunction();
const r = new SalatService().waktuSalatHarian({
  tglM: 2, blnM: 12, thnM: 2026,
  gLon: 106.8456, gLat: -6.2088, elev: 8, tmZn: 7,
  prayerMethod: PrayerMethod.persatuanIslam, // atau kemenagRI, muhammadiyah, ummulQura, PrayerMethod.custom(...)
});

for (const [nama, v] of Object.entries(r)) {
  console.log(nama, v.isNormal ? mf.dhhm(v.time!) : v.status);
}
// subuh 04:03, syuruk 05:27, duha 05:42, zuhur 11:41, asar 15:07, magrib 17:56, isya 19:11, nisfuLail 22:59
```

Jadwal per rentang tanggal: `new SalatService().getSalatRange({tglAwal, blnAwal, thnAwal, tglAkhir, ...})`.
Di lintang tinggi, `status` bisa `up`, `down`, `bright`, `dark`, atau `invalid` (lihat `SalatStatus`).

### Arah kiblat & rashdul kiblat

```ts
import {QiblaService} from "@persislabs/persis-times";

const q = new QiblaService().getQibla({tglM: 2, blnM: 12, thnM: 2026, gLon: 106.8456, gLat: -6.2088, tmZn: 7});
q.arahSpherical;   // 295.1517… (derajat dari utara searah jarum jam)
q.arahVincenty;    // 295.0247…
q.jarakVincentyKm; // 7922.24
q.bayangan1;       // jam desimal saat bayangan tongkat searah kiblat
q.rashdul1.jd;     // rashdul kiblat (Matahari di atas Ka'bah)
```

Lebih rendah: `new ArahKiblat().arahQiblaVincenty(gLon, gLat, "PtoQ")`, `rashdulQiblat(thn, tmZn, opt)`,
`rashdulQiblatBulan(thn, tmZn)`.

### Kalender Hijriah & awal bulan

```ts
import {CalendarService, HisabAwalBulanService, JulianDay} from "@persislabs/persis-times";

const cal = new CalendarService();
cal.serviceKalenderHijriahMABIMS(2, 12, 2026); // "Rabu, 2 Desember 2026 M | 22 Jumadal Akhirah 1448 H"
// juga serviceKalenderHijriahWH (Wujudul Hilal), ...UQ (Ummul Qura), ...TURKI (KHGT)

const jd = new JulianDay();
jd.jdkm(cal.abqMabims(9, 1448), 7);             // "Senin, 8 Februari 2027" → 1 Ramadhan 1448 H

const hisab = new HisabAwalBulanService().hitung({
  blnH: 9, thnH: 1448, gLon: 106.8456, gLat: -6.2088, tmZn: 7,
  elev: 8, pres: 1010, temp: 10, tbhHari: 0, optKriteria: 1,
});
hisab.geojdIjtimak;        // JD ijtimak geosentris
hisab.hilal;               // tinggi, elongasi, umur, lama hilal, ...
hisab.imkanMabimsStatus;   // status kriteria MABIMS
```

Konversi aritmetik (urfi): `jd.kmjd(tgl, bln, thn)`, `jd.jdkm(jd)`, `jd.jdkh(jd, tmZn, 2, 2)`, `jd.khcjdn(...)`.

### Gerhana

```ts
import {JulianDay, LunarEclipseService, SolarEclipseService} from "@persislabs/persis-times";

const g = new SolarEclipseService().solarEclipseGlobal({blnH: 9, thnH: 1445});
g?.jenis;                          // "Sentral Total"
new JulianDay().jdkm(g!.mxUT!);    // "Senin, 8 April 2024"

new SolarEclipseService().solarEclipseLocal({
  blnH: 9, thnH: 1445, gLon: -96.8, gLat: 32.78, elev: 140, pres: 1010, temp: 20, tmZn: -5,
});
new LunarEclipseService().lunarEclipseGlobalRangeHijri({tahunAwalH: 1446, tahunAkhirH: 1450});
```

### Posisi Matahari & Bulan

```ts
import {DynamicalTime, JulianDay, MoonFunction, SunFunction, MoonService} from "@persislabs/persis-times";

const jd = new JulianDay().kmjd(2, 12, 2026, 19.0, 7);     // 2 Des 2026 pukul 19.00 WIB
const dT = new DynamicalTime().deltaT(jd);
const moon = new MoonFunction();
moon.moonTopocentricAltitude(jd, dT, 106.8456, -6.2088, 8, 1010, 10, "htc");
moon.moonTopocentricDiskIlluminatedFraction(jd, dT, 106.8456, -6.2088, 8);
new SunFunction().sunGeocentricDeclination(jd, dT);

// Ringkasan lengkap (geo & topo, terbit/transit/terbenam):
new MoonService().calculate({/* tgl, lokasi, ... */} as any);
```

Versi Meeus (lebih ringan): `SunCalculator`, `MoonCalculator`, `NutationCalculator`.

### Rumus tingkat aplikasi (`extras`)

Lihat [`src/extras`](src/extras): kriteria visibilitas hilal, peta zona visibilitas global, model Kastner, jarak
Vincenty antar dua titik, tanggal hari raya, deteksi malam Ramadan, dan fase Bulan setahun.

## Ukuran

Bundle sekitar 4,4 MB (±1,3 MB gzip), sebagian besar berupa tabel koefisien VSOP87D/ELPMPP02 yang diperlukan untuk semua perhitungan
posisi Bulan presisi tinggi. Untuk aplikasi web, sebaiknya jalankan perhitungan berat (peta visibilitas, rentang
gerhana) di **Web Worker**.

## Pengembangan

```bash
bun test                  # uji paritas (pakai fixture yang sudah di-commit)
bun run build             # tsdown → dist/ (ESM + CJS + d.ts)
bun run convert-data      # regenerasi src/data dari package Dart di ~/.pub-cache
bun run fixtures          # regenerasi fixture (butuh Dart SDK): jalankan tiap tools/parity/bin/gen_*.dart
```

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
