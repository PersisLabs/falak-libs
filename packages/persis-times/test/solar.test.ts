import {test} from "bun:test";

import {TimeScale} from "../src/core/astronomy/time-scale";
import type {SolarBesselianResult} from "../src/model/solar-eclipse/solar-besselian-result";
import {SolarEclipseService} from "../src/service/solar-eclipse-service";
import {markDegenerate, runParity} from "./parity";

// Daftar field model, sama dengan serialisasi eksplisit di generator/bin/gen_solar.dart (repo persis-times-fixtures).
const GLOBAL_KEYS = [
  "ada", "keterangan", "besselian", "p1TD", "u1TD", "c1TD", "u2TD", "p2TD", "mxTD", "p3TD", "u3TD", "c2TD",
  "u4TD", "p4TD", "p1UT", "u1UT", "c1UT", "u2UT", "p2UT", "mxUT", "p3UT", "u3UT", "c2UT", "u4UT", "p4UT",
  "lonP1", "lonU1", "lonC1", "lonU2", "lonP2", "lonMx", "lonP3", "lonU3", "lonC2", "lonU4", "lonP4", "latP1",
  "latU1", "latC1", "latU2", "latP2", "latMx", "latP3", "latU3", "latC2", "latU4", "latP4", "azmP1", "azmU1",
  "azmC1", "azmU2", "azmP2", "azmMx", "azmP3", "azmU3", "azmC2", "azmU4", "azmP4", "altP1", "altU1", "altC1",
  "altU2", "altP2", "altMx", "altP3", "altU3", "altC2", "altU4", "altP4", "magnitude", "jenis",
  "durasiTotalitas", "lebar", "sunEphemeris", "moonEphemeris",
];
const GLOBAL_SUM_KEYS = [
  "tahunHijri", "bulanHijri", "p1TD", "u1TD", "c1TD", "u2TD", "p2TD", "mxTD", "p3TD", "u3TD", "c2TD", "u4TD",
  "p4TD", "p1UT", "u1UT", "c1UT", "u2UT", "p2UT", "mxUT", "p3UT", "u3UT", "c2UT", "u4UT", "p4UT", "lonP1",
  "lonU1", "lonC1", "lonU2", "lonP2", "lonMx", "lonP3", "lonU3", "lonC2", "lonU4", "lonP4", "latP1", "latU1",
  "latC1", "latU2", "latP2", "latMx", "latP3", "latU3", "latC2", "latU4", "latP4", "azmP1", "azmU1", "azmC1",
  "azmU2", "azmP2", "azmMx", "azmP3", "azmU3", "azmC2", "azmU4", "azmP4", "altP1", "altU1", "altC1", "altU2",
  "altP2", "altMx", "altP3", "altU3", "altC2", "altU4", "altP4", "magnitude", "durasiTotalitas", "lebar",
  "jenis", "besselian", "sunEphemeris", "moonEphemeris",
];
const LOCAL_KEYS = [
  "ada", "keterangan", "besselian", "u1TD", "u2TD", "mxTD", "u3TD", "u4TD", "u1UT", "u2UT", "mxUT", "u3UT",
  "u4UT", "altU1", "altU2", "altMx", "altU3", "altU4", "azmU1", "azmU2", "azmMx", "azmU3", "azmU4",
  "sunEphemeris", "moonEphemeris", "magnitude", "obscuration", "jenis", "durasiGerhana", "durasiTotalitas",
];
const LOCAL_SUM_KEYS = [
  "tahunHijri", "bulanHijri", "u1TD", "u2TD", "mxTD", "u3TD", "u4TD", "u1UT", "u2UT", "mxUT", "u3UT", "u4UT",
  "altU1", "altU2", "altMx", "altU3", "altU4", "azmU1", "azmU2", "azmMx", "azmU3", "azmU4", "magnitude",
  "obscuration", "durasiTotalitas", "durasiGerhana", "sunEphemeris", "moonEphemeris", "besselian", "jenis",
];
const EPH_KEYS = ["ra", "dec", "sd", "hp"];

/** Serialisasi Besselian sama dengan gen_solar.dart (termasuk getter isValid). */
function besselJson(b: SolarBesselianResult | null | undefined): unknown {
  if (b == null) return null;
  return {
    jde: b.jde,
    deltaT: b.deltaT,
    t0: b.t0,
    x: b.x,
    y: b.y,
    d: b.d,
    mu: b.mu,
    l1: b.l1,
    l2: b.l2,
    tanf1: b.tanf1,
    tanf2: b.tanf2,
    isValid: b.isValid,
  };
}

/**
 * Model hasil berupa objek literal; field opsional yang tidak diisi (undefined) dijadikan null
 * seperti nilai default konstruktor Dart.
 */
function toJson(r: object | null | undefined, keys: string[]): unknown {
  if (r == null) return null;
  const src = r as Record<string, unknown>;
  const o: Record<string, unknown> = {};
  for (const k of keys) {
    const v = src[k] ?? null;
    if (k === "besselian") o[k] = besselJson(v as SolarBesselianResult | null);
    else if (k === "sunEphemeris" || k === "moonEphemeris") o[k] = toJson(v as object | null, EPH_KEYS);
    else o[k] = v;
  }
  return o;
}

test("paritas SolarEclipseService (gerhana Matahari) dengan Dart", () => {
  const s = new SolarEclipseService();
  const ts = (n: string) => TimeScale[n as keyof typeof TimeScale];

  runParity("solar", (fn, a) => {
    switch (fn) {
      case "sBesselian":
        return besselJson(s.sBesselian(a[0], a[1]));
      case "solarEclipseGlobal":
        return toJson(s.solarEclipseGlobal({blnH: a[0], thnH: a[1]}), GLOBAL_KEYS);
      case "solarEclipseLocal":
        return toJson(
          s.solarEclipseLocal({blnH: a[0], thnH: a[1], gLon: a[2], gLat: a[3], elev: a[4], pres: a[5], temp: a[6], tmZn: a[7]}),
          LOCAL_KEYS,
        );
      case "solarEclipseGlobalRangeHijri":
        return s
          .solarEclipseGlobalRangeHijri({tahunAwalH: a[0], tahunAkhirH: a[1], timeScale: ts(a[2])})
          .map((r) => toJson(r, GLOBAL_SUM_KEYS));
      case "solarEclipseLocalRangeHijri":
        return s
          .solarEclipseLocalRangeHijri({
            tahunAwalH: a[0],
            tahunAkhirH: a[1],
            gLon: a[2],
            gLat: a[3],
            elev: a[4],
            pres: a[5],
            temp: a[6],
            tmZn: a[7],
            timeScale: ts(a[8]),
          })
          .map((r) => toJson(r, LOCAL_SUM_KEYS));
      default:
        throw new Error(`fn tidak dikenal: ${fn}`);
    }
  }, undefined, {
    // Gerhana non-sentral (mis. cincin non-sentral 29 April 2014): sumbu bayangan tidak mengenai Bumi,
    // sehingga `lebar` jalur tidak terdefinisi dan Dart menghasilkan angka ~1e17–1e18 dari pembagian
    // mendekati nol. Nilainya berbeda antara libm macOS dan Linux, jadi dibandingkan sebagai penanda saja.
    canonical: markDegenerate("lebar", (v) => Math.abs(v) > 1e5),
  });
}, 300_000);
