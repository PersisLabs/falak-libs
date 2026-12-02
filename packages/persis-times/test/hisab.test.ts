import {test} from "bun:test";

import {ArahKiblat} from "../src/core/qibla/arah-kiblat";
import {HisabAwalBulanService} from "../src/service/hisab-awal-bulan-service";
import {PetaVisibilitasService} from "../src/service/peta-visibilitas-service";
import {QiblaService} from "../src/service/qibla-service";
import {runParity} from "./parity";

test("paritas ArahKiblat, QiblaService, HisabAwalBulanService, PetaVisibilitasService dengan Dart", () => {
  const objs: Record<string, any> = {
    ak: new ArahKiblat(),
    qs: new QiblaService(),
    hs: new HisabAwalBulanService(),
    pv: new PetaVisibilitasService(),
  };
  // ArahKiblat memakai parameter posisi; service memakai satu objek opsi (parameter bernama Dart) di args[0].
  runParity("hisab", (fn, a) => {
    const [o, m] = fn.split(".");
    const obj = objs[o!];
    if (!obj || typeof obj[m!] !== "function") throw new Error(`fn tidak dikenal: ${fn}`);
    return obj[m!](...a);
  });
}, 300_000);
