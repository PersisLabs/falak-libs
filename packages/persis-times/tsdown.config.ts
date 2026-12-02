import {defineConfig} from "tsdown";

export default defineConfig({
  entry: {index: "src/index.ts"},
  format: ["esm", "cjs"],
  platform: "neutral",
  dts: true,
  clean: true,
  // Tabel koefisien VSOP87D/ELPMPP02 mendominasi ukuran; minify memangkas spasi   clean: true, nama.
  minify: true,
  unbundle: true,
});
