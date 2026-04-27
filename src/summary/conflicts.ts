/** Lightweight hints when study recommendations may disagree (MVP heuristics). */

function firstNumberInText(s: string): number | null {
  const m = s.match(/-?\d+(\.\d+)?/);
  if (!m) return null;
  const n = Number(m[0]);
  return Number.isFinite(n) ? n : null;
}

export interface ConflictHint {
  id: string;
  message: string;
}

export function computeConflictHints(input: {
  gateHoldPressure: string;
  cosmeticNominalPackPsi: number | null;
  viscosityPackNotes: string;
}): ConflictHint[] {
  const hints: ConflictHint[] = [];
  const g = firstNumberInText(input.gateHoldPressure);
  const c = input.cosmeticNominalPackPsi;
  if (g != null && c != null && Math.abs(g - c) > Math.max(50, c * 0.05)) {
    hints.push({
      id: "pack-gate-vs-cosmetic",
      message: `Gate freeze hold pressure (${g} psi) differs materially from cosmetic DOE nominal pack (${c} psi). Align in Summary or document rationale.`,
    });
  }
  const v = firstNumberInText(input.viscosityPackNotes);
  if (v != null && c != null && Math.abs(v - c) > Math.max(50, c * 0.05)) {
    hints.push({
      id: "pack-viscosity-vs-cosmetic",
      message: `Viscosity notes reference ~${v} psi while cosmetic nominal pack is ${c} psi — verify intended setpoint.`,
    });
  }
  return hints;
}
