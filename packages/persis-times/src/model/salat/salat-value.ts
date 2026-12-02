import {SalatStatus} from "./salat-status";

/** Port `SalatValue` (persis_times/lib/src/model/salat/salat_value.dart). */
export class SalatValue {
  /** Jam desimal waktu lokal; `null` bila tidak ada waktu. */
  readonly time: number | null;
  readonly status: SalatStatus;

  constructor({time, status}: {time: number | null; status: SalatStatus}) {
    this.time = time;
    this.status = status;
  }

  get isNormal(): boolean {
    return this.status === SalatStatus.normal;
  }
}
