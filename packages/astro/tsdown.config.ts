import {defineConfig} from "tsdown";

const entry = {
  index: "src/index.ts",
  data: "src/data/index.ts",
};

export default defineConfig([
  {
    // ESM: astronomia tetap dependency eksternal (di-dedupe oleh bundler pemakai).
    entry,
    format: "esm",
    platform: "neutral",
    dts: true,
    clean: true,
    deps: {neverBundle: [/^astronomia/]},
  },
  {
    // CJS: astronomia dibundel dari sumber ESM-nya. File .cjs milik astronomia memakai
    // `exports.default` + `__esModule`, yang salah terbaca oleh interop Node di build CJS
    // (data VSOP87/ELP menjadi `{default: ...}`).
    entry,
    format: "cjs",
    platform: "neutral",
    dts: true,
    clean: false,
    deps: {alwaysBundle: [/^astronomia/]},
  },
]);
