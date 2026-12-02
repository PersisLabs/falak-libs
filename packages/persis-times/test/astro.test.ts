import {test} from "bun:test";

import {MoonDistance} from "../src/core/astronomy/moon-distance";
import {MoonFunction} from "../src/core/astronomy/moon-function";
import {MoonLatitude} from "../src/core/astronomy/moon-latitude";
import {MoonLongitude} from "../src/core/astronomy/moon-longitude";
import {NutationAndObliquity} from "../src/core/astronomy/nutation";
import {SunFunction} from "../src/core/astronomy/sun-function";
import {runParity} from "./parity";

test("paritas Nutation, SunFunction, MoonLongitude/Latitude/Distance, MoonFunction dengan Dart", () => {
  const objs: Record<string, any> = {
    nt: new NutationAndObliquity(),
    sn: new SunFunction(),
    ml: new MoonLongitude(),
    mb: new MoonLatitude(),
    md: new MoonDistance(),
    mn: new MoonFunction(),
  };
  // Semua method publik memakai parameter posisi, jadi cukup dispatch generik "obj.method".
  runParity("astro", (fn, a) => {
    const [o, m] = fn.split(".");
    const obj = objs[o!];
    if (!obj || typeof obj[m!] !== "function") throw new Error(`fn tidak dikenal: ${fn}`);
    return obj[m!](...a);
  });
}, 120_000);
