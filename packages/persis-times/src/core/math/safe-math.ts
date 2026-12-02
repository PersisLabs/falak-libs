/** Port `SafeMath` (persis_times/lib/src/core/math/safe_math.dart). */
export class SafeMath {
  static sqrt(value: number): number {
    if (value < 0 || !Number.isFinite(value)) return 0.0;
    return Math.sqrt(value);
  }

  static asin(value: number): number {
    if (!Number.isFinite(value)) return 0.0;
    if (value > 1.0) value = 1.0;
    if (value < -1.0) value = -1.0;
    return Math.asin(value);
  }

  static acos(value: number): number {
    if (!Number.isFinite(value)) return 0.0;
    if (value > 1.0) value = 1.0;
    if (value < -1.0) value = -1.0;
    return Math.acos(value);
  }

  static safeDiv(a: number, b: number, {fallback = 0.0}: {fallback?: number} = {}): number {
    if (!Number.isFinite(a) || !Number.isFinite(b) || b === 0) return fallback;
    const result = a / b;
    return Number.isFinite(result) ? result : fallback;
  }

  static clamp(value: number, min: number, max: number): number {
    if (!Number.isFinite(value)) return min;
    return value < min ? min : value > max ? max : value;
  }

  static isValid(value: number | null | undefined): value is number {
    return value !== null && value !== undefined && Number.isFinite(value);
  }
}
