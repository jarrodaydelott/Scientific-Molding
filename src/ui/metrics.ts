/** Total shot weight (g) from part + runner; null if inputs incomplete. */
export function computeTotalWeightGr(
  partWeightGr: number | null,
  runnerWeightGr: number | null,
): number | null {
  if (partWeightGr == null || runnerWeightGr == null) return null;
  if (Number.isNaN(partWeightGr) || Number.isNaN(runnerWeightGr)) return null;
  return partWeightGr + runnerWeightGr;
}

/**
 * % of barrel = (shot volume cm³) / (machine shot size cm³) × 100,
 * shot volume = total weight (g) / melt density (g/cm³).
 */
export function computeBarrelCapacityPercent(params: {
  totalWeightGr: number | null;
  machineShotSizeCm3: number | null;
  meltDensityGPerCm3: number | null;
}): { percent: number | null; hint: string | null } {
  const { totalWeightGr, machineShotSizeCm3, meltDensityGPerCm3 } = params;
  if (meltDensityGPerCm3 == null || meltDensityGPerCm3 <= 0) {
    return { percent: null, hint: "Enter melt density to compute %" };
  }
  if (totalWeightGr == null || machineShotSizeCm3 == null) {
    return { percent: null, hint: null };
  }
  if (machineShotSizeCm3 <= 0) {
    return { percent: null, hint: "Machine shot size must be > 0" };
  }
  const shotVol = totalWeightGr / meltDensityGPerCm3;
  const raw = (shotVol / machineShotSizeCm3) * 100;
  const clamped = Math.min(200, Math.max(0, raw));
  return { percent: clamped, hint: null };
}
