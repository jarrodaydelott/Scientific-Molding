import { describe, expect, it } from "vitest";
import { computeCosmeticDoeV11 } from "./cosmeticDoeV11.js";
import type { CosmeticDoeInputs } from "../types/project.js";

function baseInput(partial: Partial<CosmeticDoeInputs> = {}): CosmeticDoeInputs {
  return {
    nomMold: 100,
    minMold: 90,
    maxMold: 110,
    nomMelt: 500,
    minMelt: 490,
    maxMelt: 510,
    nomFill: 2.0,
    minFill: 1.5,
    maxFill: 2.5,
    nomPack: 800,
    failHighPack: 1200,
    failLowPack: 600,
    defectHighPack: "",
    notesHighPack: "",
    defectLowPack: "",
    notesLowPack: "",
    nomCool: 12,
    failLowCool: 8,
    defectLowCool: "",
    notesLowCool: "",
    ...partial,
  };
}

describe("computeCosmeticDoeV11", () => {
  it("A/B mold melt: low=min, high=max, nominal=user nominal", () => {
    const o = computeCosmeticDoeV11(baseInput());
    expect(o.doeLowMold).toBe(90);
    expect(o.sciNomMold).toBe(100);
    expect(o.doeHighMold).toBe(110);
    expect(o.doeLowMelt).toBe(490);
    expect(o.sciNomMelt).toBe(500);
    expect(o.doeHighMelt).toBe(510);
  });

  it("C fill: 10% buffer inward when max > min", () => {
    const o = computeCosmeticDoeV11(baseInput({ minFill: 1.5, maxFill: 2.5, nomFill: 2.0 }));
    expect(o.doeLowFill).toBe(1.6);
    expect(o.doeHighFill).toBe(2.4);
    expect(o.sciNomFill).toBe(2.0);
  });

  it("D pack: 10% integer buffer when fail high > low", () => {
    const o = computeCosmeticDoeV11(
      baseInput({ failLowPack: 600, failHighPack: 1200, nomPack: 800 }),
    );
    expect(o.doeLowPack).toBe(660);
    expect(o.doeHighPack).toBe(1140);
    expect(o.sciNomPack).toBe(900);
  });

  it("E cool: Option A midpoint when failLowCool > 0 and nom > fail", () => {
    const o = computeCosmeticDoeV11(
      baseInput({ nomCool: 12, failLowCool: 8 }),
    );
    const cBuf = Math.max(12 * 0.1, 1.0);
    expect(o.doeLowCool).toBe(Number((8 + cBuf).toFixed(1)));
    expect(o.doeHighCool).toBe(12);
    expect(o.sciNomCool).toBe(Number(((8 + cBuf + 12) / 2).toFixed(1)));
  });

  it("robustness: >=15% spread vs sci nom pack is robust", () => {
    const o = computeCosmeticDoeV11(
      baseInput({ failLowPack: 0, failHighPack: 2000, nomPack: 100 }),
    );
    expect(o.sciNomPack).toBeGreaterThan(0);
    expect(o.doeHighPack).toBeGreaterThan(0);
    expect(o.robustness.tier).toBe("robust");
  });

  it("shift fill: 2% threshold when nomFill nonzero", () => {
    const o = computeCosmeticDoeV11(
      baseInput({ nomFill: 1.0, minFill: 1.0, maxFill: 3.0 }),
    );
    expect(o.shiftFlags.fill).toBe(true);
  });
});
