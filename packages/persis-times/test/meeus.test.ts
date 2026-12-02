import {test} from "bun:test";

import {MoonCalculator} from "../src/core/astronomy/moon-function-meeus";
import {NutationCalculator} from "../src/core/astronomy/nutation-meeus";
import {SunCalculator} from "../src/core/astronomy/sun-function-meeus";
import {runParity} from "./parity";

test("paritas NutationCalculator, SunCalculator, MoonCalculator (Meeus) dengan Dart", () => {
  const targets: Record<string, any> = {
    nt: new NutationCalculator(),
    sn: new SunCalculator(),
    mn: new MoonCalculator(),
  };
  runParity("meeus", (fn, a) => {
    const [obj, method] = fn.split(".");
    const target = targets[obj];
    // Parameter bernama Dart `{String optResult}` → objek opsi di TS.
    if (method === "sunGeocentricDistance" || method === "moonGeocentricDistance") {
      return target[method](a[0], {optResult: a[1]});
    }
    if (typeof target?.[method] !== "function") throw new Error(`fn tidak dikenal: ${fn}`);
    return target[method](...a);
  });
});
