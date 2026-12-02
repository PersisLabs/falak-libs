# Panduan port Dart → TypeScript

Package ini adalah port 1:1 dari package Dart [`persis_times`](https://pub.dev/packages/persis_times) **v1.0.47**
(sumber: `~/.pub-cache/hosted/pub.dev/persis_times-1.0.47/lib/src`). Tujuannya: angka yang keluar dari
TypeScript **identik** dengan aplikasi Flutter PERSIS TIMES.

## Struktur

| Dart (`lib/src/...`)                   | TypeScript (`src/...`)                 |
|----------------------------------------|----------------------------------------|
| `core/astronomy/sun_function.dart`     | `core/astronomy/sun-function.ts`       |
| `service/salat_service.dart`           | `service/salat-service.ts`             |
| `model/salat/salat_value.dart`         | `model/salat/salat-value.ts`           |
| `data/moon_data_l001.dart`             | `data/moon-data-l001.ts` (generated)   |

Nama file: snake_case → kebab-case. Import relatif **tanpa** ekstensi (`import {X} from "../math/math-utils"`).
Data koefisien di-generate oleh `bun scripts/convert-data.ts` (jangan diedit manual); pakai sebagai
`MoonDataL001.elpMpp02MtL0` persis seperti di Dart.

## Aturan API

- Nama class, method, field, dan enum **sama persis** dengan Dart (Dart sudah camelCase).
- Parameter posisi opsional Dart `[double x = 0.0]` → parameter opsional TS `x = 0.0`.
- Parameter bernama Dart `{int hCalE = 2}` → objek opsi terakhir `{hCalE = 2}: {hCalE?: number} = {}`.
- Method `_private` Dart → `private` TS (nama tanpa underscore boleh). Field/konstanta `static const` → `static readonly`.
- `dynamic` → union yang sesuai (mis. `string | number`).
- Model yang hanya berisi field → `export interface`; model dengan getter/method → `export class` yang
  konstruktornya menerima satu objek (`new SalatValue({time, status})`).
- Enum Dart → `export enum X { a = "a", ... }` (nilai string = `name` Dart) atau union string literal + konstanta;
  getter extension (`.label`) jadi fungsi helper.
- Record Dart `({double a, double b})` → objek `{a: number; b: number}`.
- Komentar dokumentasi: Bahasa Indonesia, singkat; pertahankan rujukan rumus (Meeus, dsb.) bila ada.

## Semantik angka — WAJIB (lihat `src/core/dart.ts`)

| Dart                         | TypeScript                                  |
|------------------------------|---------------------------------------------|
| `a % b` (num)                | `dmod(a, b)` — Euclidean, selalu ≥ 0        |
| `a.remainder(b)`             | `a % b`                                     |
| `x.round()` / `roundToDouble`| `dround(x)` — .5 menjauhi nol               |
| `a ~/ b`                     | `idiv(a, b)`                                |
| `x.toInt()`, `truncate()`    | `Math.trunc(x)`                             |
| `x.floor()`, `floorToDouble` | `Math.floor(x)`                             |
| `x.toStringAsFixed(n)`       | `x.toFixed(n)`                              |
| `"$x"` / `x.toString()` untuk **double** | `dstr(x)` (`2.0` bukan `2`)     |
| `"$i"` untuk **int**         | `String(i)` / template biasa                |
| `int.parse` / `double.parse` | `Number.parseInt(s, 10)` / `Number.parseFloat(s)` |
| `x.isNaN`, `x.isInfinite`, `x.isFinite` | `Number.isNaN`, `!Number.isFinite && !isNaN`, `Number.isFinite` |
| `math.pow`, `math.sqrt`, ... | `Math.pow`, `Math.sqrt`, ...                |
| `x.abs()`, `x.sign`          | `Math.abs(x)`, `Math.sign(x)`               |
| `list.length`, `list.add`    | `.length`, `.push`                          |
| `DateTime`                   | pertahankan semantik; hati-hati zona waktu (Dart `DateTime(y,m,d)` = lokal) |

**Jangan** "merapikan" rumus: urutan operasi floating-point harus sama agar hasil bit-identik.
Jangan memperbaiki bug Dart — paritas lebih penting; catat kejanggalan sebagai komentar `// CATATAN:`.

## Uji paritas

1. Fixture & generator Dart ada di repo terpisah
   [PersisLabs/persis-times-fixtures](https://github.com/PersisLabs/persis-times-fixtures) (dipakai bersama semua
   port bahasa lain). Generatornya `generator/bin/gen_<area>.dart`, memakai helper `kase()` dan `writeFixture()`.
   Model Dart tidak punya `toJson`, jadi serialisasi field **eksplisit** ke `Map`. Jaga ukuran fixture < ~1,5 MB.
   Versi yang dipakai di sini dipin di `test/fixtures.lock.json`; `bun run fixtures:fetch` mengunduh dan
   memverifikasi sha256-nya ke `test/fixtures/`.
   Saat menambah kasus: ubah generator di repo fixture, jalankan `./generate.sh`, lalu uji di sini dengan
   `PERSIS_TIMES_FIXTURES=<repo-fixture>/fixtures bun test`. Setelah fixture dirilis, perbarui lockfile.
2. Test TS: `test/<area>.test.ts` memakai `runParity(area, dispatch)` dari `test/parity.ts`
   (bandingkan rekursif; angka dengan toleransi relatif 1e-9; string harus sama persis).
3. `bun test test/<area>.test.ts` harus lolos. Contoh lengkap: `gen_base.dart` + `test/base.test.ts`.
