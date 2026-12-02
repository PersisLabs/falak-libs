/** Port `SalatStatus` (persis_times/lib/src/model/salat/salat_status.dart). */
export enum SalatStatus {
  /** Waktu terhitung normal. */
  normal = "normal",
  /** Matahari selalu di atas ufuk (tidak terbenam/terbit). */
  up = "up",
  /** Matahari selalu di bawah ufuk. */
  down = "down",
  /** Langit tidak pernah cukup gelap (fajar/syafak tidak hilang). */
  bright = "bright",
  /** Matahari tidak pernah mencapai ketinggian yang diminta (selalu gelap). */
  dark = "dark",
  /** Tidak dapat dihitung karena waktu acuannya tidak normal. */
  invalid = "invalid",
}

/** Port extension `SalatStatusExtension.label` — hanya nama enum. */
export function salatStatusLabel(status: SalatStatus): string {
  return status;
}
