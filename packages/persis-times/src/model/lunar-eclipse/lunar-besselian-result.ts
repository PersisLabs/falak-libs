/** Port `LunarBesselianResult` (persis_times/lib/src/model/lunar_eclipse/lunar_besselian_result.dart). Elemen Besselian gerhana Bulan. */
export class LunarBesselianResult {
  readonly jde: number;
  readonly deltaT: number;
  readonly t0: number;

  readonly x: number[];
  readonly y: number[];
  readonly d: number[];

  readonly f1: number[];
  readonly f2: number[];
  readonly sm: number[];

  readonly mu: number[];

  readonly hp: number[];
  readonly dm: number[];

  constructor(o: {
    jde: number;
    deltaT: number;
    t0: number;
    x: number[];
    y: number[];
    d: number[];
    f1: number[];
    f2: number[];
    hp: number[];
    dm: number[];
    sm: number[];
    mu: number[];
  }) {
    this.jde = o.jde;
    this.deltaT = o.deltaT;
    this.t0 = o.t0;
    this.x = o.x;
    this.y = o.y;
    this.d = o.d;
    this.f1 = o.f1;
    this.f2 = o.f2;
    this.hp = o.hp;
    this.dm = o.dm;
    this.sm = o.sm;
    this.mu = o.mu;
  }

  /** Valid bila koefisien x, y, f1, f2, sm masing-masing 5 dan jde/deltaT/t0 bukan NaN. */
  get isValid(): boolean {
    return (
      this.x.length === 5 &&
      this.y.length === 5 &&
      this.f1.length === 5 &&
      this.f2.length === 5 &&
      this.sm.length === 5 &&
      !Number.isNaN(this.jde) &&
      !Number.isNaN(this.deltaT) &&
      !Number.isNaN(this.t0)
    );
  }
}
