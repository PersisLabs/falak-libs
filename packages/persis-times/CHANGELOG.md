# Changelog

Semua perubahan penting pada `@persislabs/persis-times` dicatat di sini.
Format mengikuti [Keep a Changelog](https://keepachangelog.com/id-ID/1.1.0/), versi mengikuti [SemVer](https://semver.org/lang/id/).

## [0.3.0] - 2026-12-05

### Ditambahkan

- Opsi `{koreksi: true}` di `ArahKiblat.rashdulQiblatBulan(tahun, tmZn, opsi)` dan
  `QiblaService.getRashdulBulanRange({..., koreksi})`: rashdul kiblat Bulan pada kulminasi atas. Versi Dart
  (bawaan, tidak berubah) menghitung `jdTransit` 0,5 hari terlalu awal, sehingga waktu dan deklinasinya milik
  kulminasi bawah (sudut waktu Bulan di Makkah ±180°).

## [0.2.0] - 2026-12-05

Perilaku bawaan **tidak berubah** (tetap identik dengan Dart `persis_times` 1.0.47). Ditambahkan opsi koreksi
opt-in untuk lima temuan di [#21](https://github.com/PersisLabs/falak-libs/issues/21).

### Ditambahkan

- `DynamicalTime.setModel("koreksi")`: ΔT memakai koefisien Espenak–Meeus NASA yang benar dan observasi IERS
  1973–2027 (disambung bertahap ke polinomial sampai 2050). Berlaku untuk seluruh library, termasuk kalender,
  hisab, dan gerhana. Versi Dart salah ketik di empat rentang (1800–1860, 1860–1900, 1900–1920, 1986–2005),
  sehingga ΔT 1800–1860 bernilai hingga −70.000 detik. Inilah penyebab panjang bulan 28/31/62/−4 hari di
  1246–1276 H (termasuk kasus 1273 H di semua kriteria). Dengan model koreksi, semua bulan 1–1800 H bernilai
  29–30 hari. Juga `DynamicalTime.model` dan `deltaTKoreksi(jd)`.
- `PrayerMethod.islamicSocietyNorthAmerica15`: ISNA dengan sudut ketetapannya, −15°/−15°.
- Opsi `koreksiTrue` di `HisabAwalBulanService.hitung`: `moonGeo.longitudeTrue`/`latitudeTrue` berisi nilai
  geometris tanpa nutasi, bukan nilai apparent.
- `ArahKiblat.jarakQiblatSphericalRataRata(gLon, gLat, radiusKm?)` dan konstanta `R_RATA_RATA_KM` (6.371,0088 km).

## [0.1.1] - 2026-12-02

### Diperbaiki

- Build sekarang *unbundle* (satu file per modul), sehingga bundler pemakai bisa membuang modul yang tidak
  dipakai. Aplikasi yang hanya memakai `WaktuSalat` turun dari ±4,8 MB menjadi ±150 KB (gzip ±47 KB).
  API dan hasil perhitungan tidak berubah.

## [0.1.0] - 2026-12-02

Rilis pertama. Port TypeScript 1:1 dari library Dart [`persis_times`](https://pub.dev/packages/persis_times) v1.0.47,
mesin hisab aplikasi PERSIS TIMES (Dewan Hisab dan Rukyat PP Persatuan Islam).

### Ditambahkan

- **Posisi benda langit**: Matahari VSOP87D dan Bulan ELPMPP02 (38.326 suku), nutasi & obliquity, ΔT,
  juga versi Meeus (`SunCalculator`, `MoonCalculator`, `NutationCalculator`). `SunService` dan `MoonService`
  untuk ringkasan efemeris.
- **Waktu salat** (`SalatService`): 9 metode bawaan + `PrayerMethod.custom`, ihtiyath per waktu, jadwal harian
  dan rentang tanggal, status lintang tinggi.
- **Kiblat** (`QiblaService`, `ArahKiblat`): arah bola, ellipsoid, dan Vincenty, jarak, bayangan kiblat harian,
  rashdul kiblat dan antipoda Ka'bah.
- **Kalender Hijriah** (`CalendarService`): kriteria MABIMS, Wujudul Hilal, Ummul Qura, dan Turki/KHGT,
  konversi dua arah, kalender aritmetik, hari pasaran, utilitas Julian Day (`JulianDay`).
- **Hisab awal bulan** (`HisabAwalBulanService`): ijtimak, ghurub, data hilal toposentris/geosentris,
  status kriteria; **peta visibilitas hilal** (`PetaVisibilitasService`).
- **Gerhana** (`LunarEclipseService`, `SolarEclipseService`): elemen Besselian, gerhana global dan lokal,
  daftar gerhana per rentang tahun Hijriah.
- **Rumus tingkat aplikasi** (`extras`): kriteria Odeh, Yallop, Maunder, Bruin, SAAO, MABIMS, Turki/KHGT,
  peta zona visibilitas (`computeVisibility`), model Kastner, jarak Vincenty, hari raya & `RamadanHelper`,
  fase Bulan setahun.
- Build ESM + CJS + deklarasi tipe, tanpa dependency runtime; jalan di browser, Node ≥ 18, Bun, Deno, dan worker.
- README dengan 7 contoh siap jalan beserta output aslinya.

### Akurasi

Diuji paritas terhadap package Dart asli dengan 16.000+ kasus (base, astro, meeus, salat, hisab, gerhana
Bulan, gerhana Matahari, extras); hasilnya identik dalam toleransi relatif 1e-9. Kejanggalan perilaku versi
Dart sengaja dipertahankan demi paritas dan ditandai `// CATATAN:` di kode sumber.

### Catatan

- Ukuran bundle ±4,4 MB (±1,3 MB gzip) karena tabel deret VSOP87D/ELPMPP02 ikut dibundel.
- Untuk gerhana Matahari non-sentral, nilai `lebar` jalur bisa sangat besar dan tak bermakna (bayangan tidak
  mengenai Bumi); perlakukan nilai di atas ±1e5 km sebagai tidak terdefinisi.

[0.1.1]: https://github.com/PersisLabs/falak-libs/releases/tag/persis-times-v0.1.1
[0.1.0]: https://github.com/PersisLabs/falak-libs/releases/tag/persis-times-v0.1.0
