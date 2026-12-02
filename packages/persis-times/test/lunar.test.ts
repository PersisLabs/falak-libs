import {test} from "bun:test";

import {TimeScale} from "../src/core/astronomy/time-scale";
import type {EclipseEphemerisBody} from "../src/model/helper-eclipse/helper-eclipse";
import type {LunarBesselianResult} from "../src/model/lunar-eclipse/lunar-besselian-result";
import type {LunarEclipseGlobalResult} from "../src/model/lunar-eclipse/lunar-eclipse-global-result";
import type {LunarEclipseGlobalSummary} from "../src/model/lunar-eclipse/lunar-eclipse-global-range-result";
import type {LunarEclipseLocalResult} from "../src/model/lunar-eclipse/lunar-eclipse-local-result";
import type {LunarEclipseLocalSummary} from "../src/model/lunar-eclipse/lunar-eclipse-local-range-result";
import {LunarEclipseService} from "../src/service/lunar-eclipse-service";
import {runParity} from "./parity";

// Serialisasi eksplisit, cermin dari generator/bin/gen_lunar.dart di repo persis-times-fixtures (undefined → null).
const n = <T>(v: T | null | undefined): T | null => (v === undefined ? null : v);

const serBody = (b: EclipseEphemerisBody | null | undefined) =>
  b == null ? null : {ra: n(b.ra), dec: n(b.dec), sd: n(b.sd), hp: n(b.hp)};

const serBessel = (b: LunarBesselianResult | null | undefined) =>
  b == null
    ? null
    : {
        jde: b.jde,
        deltaT: b.deltaT,
        t0: b.t0,
        x: b.x,
        y: b.y,
        d: b.d,
        f1: b.f1,
        f2: b.f2,
        sm: b.sm,
        mu: b.mu,
        hp: b.hp,
        dm: b.dm,
        isValid: b.isValid,
      };

const NUM_GLOBAL = [
  "p1", "u1", "u2", "mx", "u3", "u4", "p4",
  "durasiPenumbral", "durasiUmbral", "durasiTotal",
  "magnitudePenumbral", "magnitudeUmbral", "radiusPenumbral", "radiusUmbral",
] as const;
const NUM_LOCAL = [
  ...NUM_GLOBAL,
  "azmP1", "azmU1", "azmU2", "azmMx", "azmU3", "azmU4", "azmP4",
  "altP1", "altU1", "altU2", "altMx", "altU3", "altU4", "altP4",
  "deltaT",
] as const;

function pick(o: object, keys: readonly string[]): Record<string, unknown> {
  const r: Record<string, unknown> = {};
  for (const k of keys) r[k] = n((o as Record<string, unknown>)[k]);
  return r;
}

const serGlobal = (r: LunarEclipseGlobalResult | null) =>
  r === null
    ? null
    : {
        isValid: r.isValid,
        ...pick(r, NUM_GLOBAL),
        besselian: serBessel(r.besselian),
        sun: serBody(r.sun),
        moon: serBody(r.moon),
        jenis: r.jenis,
      };

const serLocal = (r: LunarEclipseLocalResult | null) =>
  r === null
    ? null
    : {
        isValid: r.isValid,
        ada: r.ada,
        ...pick(r, NUM_LOCAL),
        besselian: {jde: n(r.besselian?.jde)},
        sun: serBody(r.sun),
        moon: serBody(r.moon),
        jenis: r.jenis,
      };

const serGlobalSummary = (r: LunarEclipseGlobalSummary) => ({
  tahunHijri: r.tahunHijri,
  bulanHijri: r.bulanHijri,
  ...pick(r, ["p1", "u1", "u2", "mx", "u3", "u4", "p4", "durasiPenumbral", "durasiUmbral", "durasiTotal"]),
  besselian: serBessel(r.besselian),
  sun: serBody(r.sun),
  moon: serBody(r.moon),
  jenis: r.jenis,
});

const serLocalSummary = (r: LunarEclipseLocalSummary) => ({
  tahunHijri: r.tahunHijri,
  bulanHijri: r.bulanHijri,
  ...pick(r, NUM_LOCAL),
  besselianJde: n(r.besselian?.jde),
  sunData: serBody(r.sunData),
  moonData: serBody(r.moonData),
  jenis: r.jenis,
});

test("paritas LunarEclipseService dengan Dart", () => {
  const svc = new LunarEclipseService();
  runParity("lunar", (fn, a) => {
    switch (fn) {
      case "lBesselian":
        return serBessel(svc.lBesselian(a[0], a[1]));
      case "lunarEclipseGlobal":
        return serGlobal(svc.lunarEclipseGlobal(a[0]));
      case "lunarEclipseLocal":
        return serLocal(svc.lunarEclipseLocal(a[0]));
      case "lunarEclipseGlobalRangeHijri":
        return svc.lunarEclipseGlobalRangeHijri(a[0]).map(serGlobalSummary);
      case "lunarEclipseLocalRangeHijri":
        return svc
          .lunarEclipseLocalRangeHijri({...a[0], timeScale: a[0].timeScale as TimeScale})
          .map(serLocalSummary);
      default:
        throw new Error(`fn tidak dikenal: ${fn}`);
    }
  });
}, 300_000);
