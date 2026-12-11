// Convert a dose (mg) + solution strength (mg/mL) into the volume to draw.
// Units are U-100 insulin syringe units: 100 units = 1 mL.

export const UNITS_PER_ML = 100

// Zepbound single-dose vials are 0.5 mL each (2.5mg -> 5 mg/mL ... 15mg -> 30 mg/mL);
// 10 and 20 mg/mL are also the common compounded strengths.
export const COMMON_STRENGTHS_MG_PER_ML = [5, 10, 15, 20, 25, 30]

export interface DrawVolume {
  ml: number;
  units: number;
}

export function computeDrawVolume(amountMg: number, strengthMgPerMl: number | undefined): DrawVolume | null {
  if (strengthMgPerMl == null) return null
  if (!Number.isFinite(amountMg) || !Number.isFinite(strengthMgPerMl)) return null
  if (amountMg <= 0 || strengthMgPerMl <= 0) return null
  const ml = amountMg / strengthMgPerMl
  return { ml, units: ml * UNITS_PER_ML }
}

function trim(n: number, decimals: number): string {
  return String(Number(n.toFixed(decimals)))
}

/** Units to the nearest 0.1 (e.g. "25", "8.3"). */
export function formatUnits(units: number): string {
  return trim(units, 1)
}

/** mL to the nearest 0.001 (e.g. "0.25", "0.083"). */
export function formatMl(ml: number): string {
  return trim(ml, 3)
}
