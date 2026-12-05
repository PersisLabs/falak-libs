/** Port `PrayerMethod` (persis_times/lib/src/core/prayer/prayer_method.dart). */
export class PrayerMethod {
  readonly name: string;
  readonly hmSubuh: number;
  readonly hmIsya: number;
  readonly isCustom: boolean;

  /** Jika tidak null, Isya = Magrib + menit ini (hmIsya diabaikan). */
  readonly isyaMenitSetelahMagrib: number | null;

  /** Jika tidak null, dipakai menggantikan nilai di atas saat bulan Ramadan. */
  readonly isyaMenitSetelahMagribRamadan: number | null;

  private constructor(
    name: string,
    hmSubuh: number,
    hmIsya: number,
    {
      isCustom = false,
      isyaMenitSetelahMagrib = null,
      isyaMenitSetelahMagribRamadan = null,
    }: {
      isCustom?: boolean;
      isyaMenitSetelahMagrib?: number | null;
      isyaMenitSetelahMagribRamadan?: number | null;
    } = {},
  ) {
    this.name = name;
    this.hmSubuh = hmSubuh;
    this.hmIsya = hmIsya;
    this.isCustom = isCustom;
    this.isyaMenitSetelahMagrib = isyaMenitSetelahMagrib;
    this.isyaMenitSetelahMagribRamadan = isyaMenitSetelahMagribRamadan;
  }

  /** True bila Isya dihitung dari interval setelah Magrib, bukan dari sudut. */
  get isyaBerbasisInterval(): boolean {
    return this.isyaMenitSetelahMagrib !== null;
  }

  // 🔹 Metode bawaan
  static readonly persatuanIslam = new PrayerMethod("Persatuan Islam", -20.0, -18.0);
  static readonly kemenagRI = new PrayerMethod("Kemenag RI", -20.0, -18.0);
  static readonly nahdlatulUlama = new PrayerMethod("Nahdlatul Ulama", -20.0, -18.0);
  static readonly muhammadiyah = new PrayerMethod("Muhammadiyah", -18.0, -18.0);
  static readonly egyptianGeneralAuthority = new PrayerMethod("Egyptian General Authority of Survey", -19.5, -17.5);
  static readonly islamicSocietyNorthAmerica = new PrayerMethod("Islamic Society of North America", -18.0, -18.0);
  /**
   * ISNA dengan sudut ketetapannya, Subuh −15° dan Isya −15° (juga dipakai praytimes.org dan Adhan).
   * Tidak termasuk `predefined`: entri `islamicSocietyNorthAmerica` (−18°/−18°) dipertahankan agar identik dengan Dart.
   */
  static readonly islamicSocietyNorthAmerica15 = new PrayerMethod("Islamic Society of North America (15°)", -15.0, -15.0);
  static readonly muslimWorldLeague = new PrayerMethod("Muslim World League", -18.0, -17.0);
  static readonly universityIslamicScienceKarachi = new PrayerMethod(
    "University of Islamic Science, Karachi",
    -18.0,
    -18.0,
  );

  /** Ummul Qura: Subuh -18.5°, Isya 90 menit (120 menit saat Ramadan) setelah Magrib. */
  static readonly ummulQura = new PrayerMethod(
    "Ummul Qura",
    -18.5,
    -18.0, // pengisi saja, tidak dipakai karena Isya berbasis interval
    {isyaMenitSetelahMagrib: 90, isyaMenitSetelahMagribRamadan: 120},
  );

  /** Pabrik metode kustom. */
  static custom(name: string, hmSubuh: number, hmIsya: number): PrayerMethod {
    return new PrayerMethod(name, hmSubuh, hmIsya, {isCustom: true});
  }

  /** Cari metode bawaan berdasarkan nama (tidak peka huruf besar/kecil). */
  static fromName(name: string): PrayerMethod | null {
    const lower = name.toLowerCase();
    for (const method of PrayerMethod.predefined) {
      if (method.name.toLowerCase() === lower) return method;
    }
    return null;
  }

  /** Daftar semua metode bawaan. */
  static readonly predefined: readonly PrayerMethod[] = [
    PrayerMethod.persatuanIslam,
    PrayerMethod.kemenagRI,
    PrayerMethod.nahdlatulUlama,
    PrayerMethod.muhammadiyah,
    PrayerMethod.egyptianGeneralAuthority,
    PrayerMethod.islamicSocietyNorthAmerica,
    PrayerMethod.muslimWorldLeague,
    PrayerMethod.universityIslamicScienceKarachi,
    PrayerMethod.ummulQura,
  ];
}
