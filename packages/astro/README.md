# @persislabs/falak-astro

Library hisab & rukyat untuk JavaScript/TypeScript: waktu shalat, kalender Hijriah & kriteria hilal, posisi matahari & bulan, dan gerhana matahari. Berjalan di Node, Bun, Deno, dan browser tanpa API eksternal.

Dipakai oleh aplikasi [Falak](https://falak.persis.or.id). Perhitungannya berbasis teori VSOP87 (matahari) dan ELP/MPP02 (bulan) lewat [astronomia](https://github.com/commenthol/astronomia).

## Instalasi

```bash
bun add @persislabs/falak-astro
# atau: npm install @persislabs/falak-astro
```

## Contoh

### Waktu shalat

```ts
import {prayerTimes} from "@persislabs/falak-astro";

const bojongsoang = {lat: -6.981637, lon: 107.636571, height: 665}; // bujur timur positif

const times = prayerTimes({year: 2026, month: 12, day: 2}, bojongsoang, {
  alt_subuh: -20, // altitude matahari waktu subuh (°)
  alt_isya: -18,
  alt_ashar: 1, // 1 = Jumhur, 2 = Hanafi
  subuh: 2, // koreksi (ihtiyat) dalam menit
  maghrib: 2,
});

for (const t of times) {
  console.log(t.name, new Date(t.time)); // subuh, terbit, dhuha, dzuhur, ashar, maghrib, isya, tengah, pertiga
}
```

### Tanggal Hijriah

```ts
import {hijriDate} from "@persislabs/falak-astro";

const jakarta = {lat: -6.170167, lon: 106.831};
const criteria = {alt: 3, elongation: 6.4}; // contoh: kriteria MABIMS

hijriDate(new Date("2025-06-27T03:00:00Z"), jakarta, criteria, 420);
// → { year: 1447, month: 1, day: 1, monthName: "Muharram" }
```

`criteria` menerima `alt` (°), `elongation` (°), `age` (jam), `method_alt` (`g` geosentris, `t` toposentris, `a` apparent, `au`/`al` apparent piringan atas/bawah), dan `method_elongation` (`g`/`t`).

### Data hilal saat maghrib

```ts
import {Globe, Hilal, jdToDate, R2D} from "@persislabs/falak-astro";

const hilal = Hilal.create(1447, 9); // Ramadhan 1447
console.log("Konjungsi:", jdToDate(hilal.conjunction));

const obs = hilal.calc(Globe.fromLoc({lat: -6.17, lon: 106.83}), 0, {alt: "a"});
console.log("Tinggi hilal:", obs.alt * R2D, "Elongasi:", obs.elongation * R2D);
```

### Posisi matahari & bulan

```ts
import {createMoon, Globe, R2D, Solar, strToJD} from "@persislabs/falak-astro";

const jd = strToJD("2026-12-02 11:00:00") as number; // UT
const g = Globe.fromLoc({lat: -6.17, lon: 106.83});

const sun = new Solar().calc(jd, g);
const moon = createMoon().calc(jd, g);
console.log(sun.alt! * R2D, moon.alt! * R2D, moon.fraction);
```

### Gerhana matahari

```ts
import {Eclipse, solarEclipsesInDecade} from "@persislabs/falak-astro";

solarEclipsesInDecade(2020).map((e) => e.date); // ["2020-06-21", ..., "2024-04-08", ...]

const eclipse = new Eclipse("2024-04-08");
eclipse.info().x; // koefisien elemen Besselian x(t)
eclipse.calc(0); // elemen Besselian pada T0
```

### Data kota & zona waktu

Data kota dipisah ke entry `/data` karena ukurannya besar:

```ts
import {INDONESIA_CITIES, nearestCity, TIMEZONES} from "@persislabs/falak-astro/data";

nearestCity(-6.98, 107.63)?.name; // "Bandung, JAWA BARAT"
```

## Konvensi

- Lokasi (`GeoLocation`) dalam derajat: lintang utara positif, **bujur timur positif**, ketinggian dalam meter.
- `Globe` adalah koordinat internal (radian, bujur **barat** positif); buat dengan `Globe.fromLoc(location)`.
- Waktu dalam Julian Day **UT**; konversi dengan `dateToJD`, `jdToDate`, `strToJD`.
- Sudut hasil perhitungan dalam radian; kalikan `R2D` untuk derajat.

## Build

Dibangun dengan [tsdown](https://tsdown.dev): ESM (`astronomia` sebagai dependency) dan CJS (`astronomia` ikut dibundel), masing-masing dengan deklarasi tipe.

## Kredit

Algoritma dan kode perhitungan berasal dari [Horison/Hijriah](https://github.com/hendisantika/hijriah) karya [MDMunir](https://github.com/mdmunir); hak cipta kode asli tetap milik penulisnya.
