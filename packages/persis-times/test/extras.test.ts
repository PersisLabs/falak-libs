import {test} from "bun:test";

import {
  bisect,
  bisectAltLine,
  bisectIjtimakTopo,
  bisectMoonAlt0,
  bisectSunset00UT,
  bruin,
  calcFajarNZUTC,
  calcSunset,
  computeVisibility,
  ghurub00UTCode,
  maunder,
  qOdeh,
  qYallop,
  saao,
  sunsetValues,
  astroUntukAkurasi,
} from "../src/extras/visibility-engine";
import {
  KastnerCalculator,
  KastnerMode,
  KastnerObserver,
  KastnerOptics,
  gabungkanKata,
  lokasiUntukJudul,
} from "../src/extras/kastner";
import {hitungJarakKm, parseKoordinat, vincentyLokasi1} from "../src/extras/vincenty";
import {
  batasZonaOdeh,
  computeKurvaVisib,
  dazPadaTinggi,
  fromMari,
  memenuhiMabims364G,
  odehQ,
  refsFor,
  toMari,
  zonaOdeh,
} from "../src/extras/kurva-visib";
import {RamadanHelper, cjdnAwalBulan, hitungHariRaya} from "../src/extras/hari-raya";
import {faseBulanSetahun} from "../src/extras/fase-bulan";
import {buildContactCircles, splitAtAntimeridian} from "../src/extras/gerhana-bulan-peta";
import {runParity} from "./parity";

const astro = {meeus: astroUntukAkurasi("Akurasi Sedang"), vsop: astroUntukAkurasi("Akurasi Tinggi")};
const sn = (a: string) => (a === "meeus" ? astro.meeus.sn : astro.vsop.sn);
const mo = (a: string) => (a === "meeus" ? astro.meeus.mo : astro.vsop.mo);
const num = (v: unknown): number | null =>
  v === null ? null : v === "NaN" ? NaN : v === "Infinity" ? Infinity : v === "-Infinity" ? -Infinity : (v as number);

const ramadan = new Map<string, RamadanHelper>();

function dispatch(fn: string, a: any[]): unknown {
  switch (fn) {
    // ── visibility engine ──
    case "ve.qOdeh":
      return qOdeh(a[0], a[1]);
    case "ve.qYallop":
      return qYallop(a[0], a[1]);
    case "ve.bruin":
      return bruin(a[0], a[1]);
    case "ve.maunder":
      return maunder(a[0], a[1]);
    case "ve.saao":
      return saao(a[0], a[1]);
    case "ve.bisectLinear": {
      const [k, c, thr, lim] = a;
      return bisect((lon) => (lon > lim ? -Infinity : lon * k + c), thr);
    }
    case "ve.calcSunset":
      return calcSunset(a[0], a[1], a[2], a[3], a[4], sn(a[5]));
    case "ve.sunsetValues":
      return sunsetValues(a[0], a[1], a[2], a[3], a[4], a[5], sn(a[6]), mo(a[6]));
    case "ve.ghurub00UTCode":
      return ghurub00UTCode(a[0], a[1], a[2], a[3], a[4], sn(a[5]));
    case "ve.bisectMoonAlt0":
      return bisectMoonAlt0(a[0], a[1], a[2], a[3], sn(a[4]), mo(a[4]));
    case "ve.bisectIjtimakTopo":
      return bisectIjtimakTopo(a[0], a[1], a[2], a[3], a[4], a[5], sn(a[6]), mo(a[6]));
    case "ve.bisectAltLine":
      return bisectAltLine(a[0], a[1], a[2], a[3], a[4], sn(a[5]), mo(a[5]));
    case "ve.bisectSunset00UT":
      return bisectSunset00UT(a[0], a[1], a[2], a[3], sn(a[4]));
    case "ve.calcFajarNZUTC":
      return calcFajarNZUTC(a[0], a[1], sn(a[2]));
    case "ve.computeVisibility":
      return computeVisibility(a[0]);

    // ── Kastner ──
    case "ks.hitung": {
      const p = a[0];
      const r = KastnerCalculator.hitung({
        blnH: p.blnH,
        thnH: p.thnH,
        tambahHari: p.tambahHari,
        jumlahMenit: p.jumlahMenit,
        mode: p.mode as KastnerMode,
        obs: new KastnerObserver(p.obs),
        sky: new KastnerOptics(p.sky),
        hilal: new KastnerOptics(p.hilal),
      });
      return {...r, csv: r.toCsv()};
    }
    case "ks.optics": {
      const o = new KastnerOptics(a[0]);
      return {ft: o.ft, de: o.de, dm: o.dm, fp: o.fp, fa: o.fa, fm: o.fm, fr: o.fr};
    }
    case "ks.gabungkanKata":
      return gabungkanKata(a[0]);
    case "ks.lokasiUntukJudul":
      return lokasiUntukJudul(a[0]);

    // ── Vincenty ──
    case "vc.vincentyLokasi1":
      return vincentyLokasi1(a[0], a[1], a[2], a[3], a[4]);
    case "vc.hitungKm":
      return hitungJarakKm(a[0], a[1], a[2], a[3]);
    case "vc.parseKoordinat":
      return parseKoordinat(a[0]);

    // ── Kurva visib ──
    case "kv.toMari":
      return toMari(a[0]);
    case "kv.fromMari":
      return fromMari(a[0]);
    case "kv.odehQ":
      return odehQ(a[0], a[1], a[2], a[3]);
    case "kv.dazAt":
      return dazPadaTinggi(a[0], a[1], a[2]);
    case "kv.odeh":
      return batasZonaOdeh(a[0], a[1], a[2], a[3]);
    case "kv.compute": {
      const r = computeKurvaVisib(a[0]);
      return {
        ...r,
        zones: r.points.map(zonaOdeh),
        mabims364G: r.points.map(memenuhiMabims364G),
        refs: refsFor(r.points),
      };
    }

    // ── Hari raya ──
    case "hr.hitungHariRaya":
      return hitungHariRaya(a[0], {tahun: a[1], bulan: a[2], tanggal: a[3]});
    case "hr.cjdnAwalBulan":
      return cjdnAwalBulan(a[0], a[1], a[2]);
    case "hr.isRamadanMalam": {
      const key = a[3] as string;
      if (!ramadan.has(key)) ramadan.set(key, new RamadanHelper());
      return ramadan.get(key)!.isRamadanMalam(a[0], a[1], a[2], key);
    }

    // ── Fase Bulan ──
    case "mp.computeYearEvents":
      return faseBulanSetahun(a[0], a[1]).map(({tahun, bulan, tanggal, hour, kind}) => ({
        tahun,
        bulan,
        tanggal,
        hour,
        kind,
      }));

    // ── Lingkaran kontak gerhana Bulan ──
    case "le.buildContactCircles": {
      const contacts = a[0] as Record<string, unknown>;
      return buildContactCircles((k) => num(contacts[k] ?? null)).map((c) => ({
        key: c.key,
        n: c.points.length,
        points: c.points.filter((_, i) => i % 45 === 0),
        segments: splitAtAntimeridian(c.points).map((s) => s.length),
      }));
    }
    default:
      throw new Error(`fn tidak dikenal: ${fn}`);
  }
}

test("paritas extras (rumus level aplikasi) dengan Dart", () => {
  runParity("extras", dispatch);
}, 600_000);
