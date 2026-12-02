# Changelog

Semua perubahan penting pada `@persislabs/persis-times` dicatat di sini.
Format mengikuti [Keep a Changelog](https://keepachangelog.com/id-ID/1.1.0/), versi mengikuti [SemVer](https://semver.org/lang/id/).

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
