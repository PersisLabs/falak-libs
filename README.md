# falak-libs

Monorepo library JavaScript/TypeScript untuk hisab & rukyat, dipakai oleh aplikasi [Falak](https://falak.persis.or.id).

| Package | Isi |
|---|---|
| [`@persislabs/falak-astro`](packages/astro) | Waktu shalat, kalender Hijriah & kriteria hilal, posisi matahari/bulan, gerhana matahari, konversi Julian Day |
| [`@persislabs/persis-times`](packages/persis-times) | Port TS library hisab PERSIS TIMES (VSOP87D + ELPMPP02): waktu salat, kiblat & rashdul kiblat, kalender Hijriah (MABIMS/WH/UQ/KHGT), hisab awal bulan, peta visibilitas hilal, gerhana Bulan & Matahari, kriteria Odeh/Yallop/Kastner |

## Development

Butuh [Bun](https://bun.sh) 1.3 atau lebih baru.

```bash
bun install          # pasang dependency semua package
bun run build        # build semua package (tsdown: ESM + CJS + .d.ts)
bun run typecheck    # type check semua package
bun test             # jalankan test
```

Setiap package ada di `packages/<nama>` dan di-build dengan [tsdown](https://tsdown.dev).

## Alur kontribusi

1. Buat GitHub issue terlebih dahulu.
2. Satu commit untuk satu task.
3. Format pesan commit: `#<issue> | @<user> | type(scope): pesan <emoji>`.
