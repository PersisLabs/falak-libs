# falak-libs

Monorepo library JavaScript/TypeScript untuk hisab & rukyat, dipakai oleh aplikasi [Falak](https://falak.persis.or.id).

| Package | Isi |
|---|---|
| [`@persislabs/falak-astro`](packages/astro) | Waktu shalat, kalender Hijriah & kriteria hilal, posisi matahari/bulan, gerhana matahari, konversi Julian Day |
| [`@persislabs/persis-times`](packages/persis-times) | Port TS library hisab PERSIS TIMES (VSOP87D + ELPMPP02): waktu salat, kiblat & rashdul kiblat, kalender Hijriah (MABIMS/WH/UQ/KHGT), hisab awal bulan, peta visibilitas hilal, gerhana Bulan & Matahari, kriteria Odeh/Yallop/Kastner |

## Instalasi

Package diterbitkan ke registry npm, jadi bisa dipasang dengan package manager apa pun:

```bash
npm install @persislabs/persis-times     # atau: pnpm add / yarn add / bun add
npm install @persislabs/falak-astro
```

Berjalan di Node 18+, Bun, Deno (`npm:@persislabs/persis-times`), dan browser (ESM/CJS, dengan deklarasi tipe TypeScript).

## Cara pakai

Konvensi singkat:

- Koordinat dalam derajat: lintang utara positif, **bujur timur positif**.
- persis-times: zona waktu `tmZn` dalam jam (WIB = 7); waktu berupa jam desimal, format dengan `MathFunction` (`dhhm`, `dhhms`, `dddms`).
- falak-astro: zona waktu dalam menit (WIB = 420); waktu berupa `Date`/Julian Day UT, sudut dalam radian (kalikan `R2D`).

Semua contoh di bawah dijalankan sungguhan (`bun examples/<file>.ts`). Blok **Hasil** adalah output aslinya, diperbarui dengan `bun run examples` dan dicek oleh test.

### `@persislabs/persis-times`

<!-- contoh:02-persis-times.ts -->
```ts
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
```

Hasil:

```text
Waktu salat Jakarta, 2 Desember 2026 (Persatuan Islam):
  subuh     04:03
  syuruk    05:27
  duha      05:42
  zuhur     11:41
  asar      15:07
  magrib    17:56
  isya      19:11
  nisfuLail 22:59

Kiblat Jakarta: 295° 01’ 28.85” dari utara, jarak 7922.2 km

Rabu, 2 Desember 2026 M | 22 Jumadal Akhirah 1448 H
1 Ramadhan 1448 H (MABIMS): Senin, 8 Februari 2027
1 Syawal 1448 H   (MABIMS): Rabu, 10 Maret 2027

Ijtimak Ramadhan 1448 H: Sabtu, 6 Februari 2027 22:56:04 WIB
Ghurub Ahad, 7 Februari 2027: tinggi hilal 5° 59’ 02”, elongasi 8.93°
MABIMS memenuhi, Turki/KHGT memenuhi, wujudul hilal memenuhi

Gerhana Senin, 8 April 2024: Sentral Total, magnitudo 1.0566, totalitas 04m 29s
```
<!-- /contoh -->

Contoh lengkap (metode salat, rashdul kiblat, 4 kriteria kalender, gerhana Bulan/Matahari lokal, kriteria Odeh/Yallop/Kastner, peta visibilitas, fase Bulan) ada di [README persis-times](packages/persis-times/README.md#cara-pakai).

### `@persislabs/falak-astro`

<!-- contoh:01-falak-astro.ts -->
```ts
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
```

Hasil:

```text
Waktu shalat Bojongsoang, 2 Desember 2026 (WIB):
  subuh    04:01
  terbit   05:19
  dhuha    05:46
  dzuhur   11:38
  ashar    15:04
  maghrib  17:59
  isya     19:09
  tengah   22:58
  pertiga  00:38

2 Desember 2026 = 22 Jumadil Akhir 1448 H

Konjungsi Ramadhan 1448 H: 2027-02-06 22:56 WIB
  maghrib +0 hari: tinggi -3.13°, elongasi 2.18°
  maghrib +1 hari: tinggi 6.23°, elongasi 8.93°
```
<!-- /contoh -->

Contoh lain (posisi Matahari & Bulan, gerhana, data kota) ada di [README falak-astro](packages/astro/README.md).

## Development

Butuh [Bun](https://bun.sh) 1.3 atau lebih baru.

```bash
bun install          # pasang dependency semua package
bun run build        # build semua package (tsdown: ESM + CJS + .d.ts)
bun run typecheck    # type check semua package
bun test             # jalankan test
bun run examples     # jalankan examples/ dan perbarui blok "Hasil" di README ini
```

Setiap package ada di `packages/<nama>` dan di-build dengan [tsdown](https://tsdown.dev).

## Alur kontribusi

1. Buat GitHub issue terlebih dahulu.
2. Satu commit untuk satu task.
3. Format pesan commit: `#<issue> | @<user> | type(scope): pesan <emoji>`.
