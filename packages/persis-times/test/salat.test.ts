import {test} from "bun:test";

import {PrayerMethod} from "../src/core/prayer/prayer-method";
import {WaktuSalat} from "../src/core/prayer/waktu-salat";
import type {SalatDailyResult} from "../src/model/salat/salat-daily-result";
import {salatStatusLabel} from "../src/model/salat/salat-status";
import type {SalatValue} from "../src/model/salat/salat-value";
import {CalendarService} from "../src/service/calendar-service";
import {MoonService} from "../src/service/moon-service";
import {SalatService} from "../src/service/salat-service";
import {SunService} from "../src/service/sun-service";
import {runParity} from "./parity";

// Serialisasi eksplisit, sama dengan generator/bin/gen_salat.dart di repo persis-times-fixtures.
const pmJson = (p: PrayerMethod | null) =>
  p === null
    ? {null: true}
    : {
        name: p.name,
        hmSubuh: p.hmSubuh,
        hmIsya: p.hmIsya,
        isCustom: p.isCustom,
        isyaMenitSetelahMagrib: p.isyaMenitSetelahMagrib,
        isyaMenitSetelahMagribRamadan: p.isyaMenitSetelahMagribRamadan,
        isyaBerbasisInterval: p.isyaBerbasisInterval,
      };

const svJson = (v: SalatValue) => ({
  time: v.time,
  status: v.status,
  label: salatStatusLabel(v.status),
  isNormal: v.isNormal,
});

const dailyJson = (r: SalatDailyResult) =>
  Object.fromEntries(Object.entries(r).map(([k, v]) => [k, svJson(v as SalatValue)]));

/** Argumen metode di fixture: nama predefined atau `{custom: [nama, hmSubuh, hmIsya]}`. */
function pm(spec: unknown): PrayerMethod {
  if (typeof spec === "string") {
    const p = PrayerMethod.fromName(spec);
    if (!p) throw new Error(`metode tidak dikenal: ${spec}`);
    return p;
  }
  const [n, s, i] = (spec as {custom: [string, number, number]}).custom;
  return PrayerMethod.custom(n, s, i);
}

test("paritas PrayerMethod, WaktuSalat, SalatService, CalendarService, SunService, MoonService dengan Dart", () => {
  const ws = new WaktuSalat();
  const svc = new SalatService();
  const cal = new CalendarService();
  const sun = new SunService();
  const moon = new MoonService();

  runParity("salat", (fn, a) => {
    switch (fn) {
      case "pm.predefined":
        return PrayerMethod.predefined.map(pmJson);
      case "pm.fromName":
        return pmJson(PrayerMethod.fromName(a[0]));
      case "pm.custom":
        return pmJson(PrayerMethod.custom(a[0], a[1], a[2]));
      case "ws.nisfuLail": {
        const [tg, bl, th, lon, lat, el, tz, p] = a;
        return svJson(ws.nisfuLail(tg, bl, th, lon, lat, el, tz, {prayerMethod: pm(p)}));
      }
      case "ws.ihtiyathShalat":
        return ws.ihtiyathShalat(a[0], a[1]);
      case "svc.waktuSalatHarian":
        return dailyJson(svc.waktuSalatHarian({...a[0], prayerMethod: pm(a[0].prayerMethod)}));
      case "svc.getSalatRange":
        return svc.getSalatRange({...a[0], prayerMethod: pm(a[0].prayerMethod)});
      case "cal.namaBulanHijriah":
        return cal.namaBulanHijriah;
      case "sun.calculate":
        return sun.calculate(a[0]);
      case "moon.calculate":
        return moon.calculate(a[0]);
    }
    const [o, m] = fn.split(".");
    if (o === "ws") return svJson((ws as any)[m!](...a));
    if (o === "cal") return (cal as any)[m!](...a);
    throw new Error(`fn tidak dikenal: ${fn}`);
  });
}, 600_000);
