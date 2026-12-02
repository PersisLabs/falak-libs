/**
 * Port `SolarBesselianResult` (persis_times/lib/src/model/solar_eclipse/solar_besselian_result.dart).
 * Elemen Besselian gerhana Matahari: koefisien polinom derajat 4 (indeks 0..4) terhadap t (jam dari t0).
 */
export class SolarBesselianResult {
  readonly jde: number | null;
  readonly deltaT: number | null;
  readonly t0: number | null;

  readonly x: number[] | null;
  readonly y: number[] | null;
  readonly d: number[] | null;
  readonly mu: number[] | null;
  readonly l1: number[] | null;
  readonly l2: number[] | null;

  readonly tanf1: number | null;
  readonly tanf2: number | null;

  constructor(
    o: {
      jde?: number | null;
      deltaT?: number | null;
      t0?: number | null;
      x?: number[] | null;
      y?: number[] | null;
      d?: number[] | null;
      mu?: number[] | null;
      l1?: number[] | null;
      l2?: number[] | null;
      tanf1?: number | null;
      tanf2?: number | null;
    } = {},
  ) {
    this.jde = o.jde ?? null;
    this.deltaT = o.deltaT ?? null;
    this.t0 = o.t0 ?? null;
    this.x = o.x ?? null;
    this.y = o.y ?? null;
    this.d = o.d ?? null;
    this.mu = o.mu ?? null;
    this.l1 = o.l1 ?? null;
    this.l2 = o.l2 ?? null;
    this.tanf1 = o.tanf1 ?? null;
    this.tanf2 = o.tanf2 ?? null;
  }

  /** Valid bila jde dan semua koefisien (x, y, d, mu, l1, l2) tidak null. */
  get isValid(): boolean {
    return (
      this.jde !== null &&
      this.x !== null &&
      this.y !== null &&
      this.d !== null &&
      this.mu !== null &&
      this.l1 !== null &&
      this.l2 !== null
    );
  }
}
