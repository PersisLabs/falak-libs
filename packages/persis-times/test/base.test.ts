import {test} from "bun:test";

import {DynamicalTime} from "../src/core/astronomy/dynamical-time";
import {JulianDay} from "../src/core/astronomy/julian-day";
import {MathFunction} from "../src/core/math/math-utils";
import {runParity} from "./parity";

test("paritas JulianDay, DynamicalTime, MathFunction dengan Dart", () => {
  const jd = new JulianDay();
  const dt = new DynamicalTime();
  const mf = new MathFunction();
  runParity("base", (fn, a) => {
    switch (fn) {
      case "kmjd":
        return jd.kmjd(a[0], a[1], a[2], a[3], a[4]);
      case "jdkm":
        return jd.jdkm(a[0], a[1], a[2]);
      case "deltaT":
        return dt.deltaT(a[0]);
      case "deltaT2":
        return dt.deltaT2(a[0]);
      case "jdkh":
        return jd.jdkh(a[0], a[1], a[2], a[3], a[4]);
      case "khcjdn":
        return jd.khcjdn(a[0], a[1], a[2], a[3], a[4]);
      case "cjdnkh":
        return jd.cjdnkh(a[0], {optResult: a[1]});
      case "dhhms":
        return mf.dhhms(a[0], {optResult: a[1], secDecPlaces: a[2], posNegSign: a[3]});
      case "dhhm":
        return mf.dhhm(a[0], {optResult: a[1], minDecPlaces: a[2], posNegSign: a[3]});
      case "dddms":
        return mf.dddms(a[0], {optResult: a[1], sdp: a[2], posNegSign: a[3]});
      case "dddms2":
        return mf.dddms2(a[0], {optResult: a[1], sdp: a[2], posNegSign: a[3]});
      case "roundTo":
        return mf.roundTo(a[0], {place: a[1]});
      case "mod":
        return mf.mod(a[0], a[1]);
      case "trunc":
        return mf.trunc(a[0], a[1]);
      case "roundUp":
        return mf.roundUp(a[0], a[1]);
      case "interp5":
        return mf.interp5(a[0], a[1], a[2], a[3], a[4], a[5]);
      case "interp5Angle":
        return mf.interp5Angle(a[0], a[1], a[2], a[3], a[4], a[5]);
    }
    throw new Error(`fn tidak dikenal: ${fn}`);
  });
});
