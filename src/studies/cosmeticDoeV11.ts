import type { CosmeticDoeInputs, CosmeticDoeOutputs, RobustnessTier } from "../types/project.js";

function round2(n: number): number {
  return Number(n.toFixed(2));
}

function round1(n: number): number {
  return Number(n.toFixed(1));
}

function robustnessMessage(tier: RobustnessTier, pSpread: number, pPercent: number): string {
  if (tier === "robust")
    return `Pack window <strong>ROBUST</strong> (spread ${pSpread} psi, ${pPercent.toFixed(1)}% of nominal).`;
  if (tier === "marginal")
    return `Pack window <strong>MARGINAL</strong> (spread ${pSpread} psi, ${pPercent.toFixed(1)}% of nominal).`;
  if (tier === "fragile")
    return `Pack window <strong>FRAGILE</strong> (spread ${pSpread} psi, ${pPercent.toFixed(1)}% of nominal).`;
  return "";
}

export function computeCosmeticDoeV11(inputs: CosmeticDoeInputs): CosmeticDoeOutputs {
  const {
    nomMold,
    minMold,
    maxMold,
    nomMelt,
    minMelt,
    maxMelt,
    nomFill,
    minFill,
    maxFill,
    nomPack,
    failHighPack,
    failLowPack,
    nomCool,
    failLowCool,
  } = inputs;

  const doeLowMold = minMold;
  const doeHighMold = maxMold;
  const sciNomMold = nomMold;

  const doeLowMelt = minMelt;
  const doeHighMelt = maxMelt;
  const sciNomMelt = nomMelt;

  let doeLowFill = minFill;
  let doeHighFill = maxFill;
  let sciNomFill = nomFill;
  if (maxFill > minFill) {
    const fSpan = maxFill - minFill;
    const fBuf = fSpan * 0.1;
    doeLowFill = round2(minFill + fBuf);
    doeHighFill = round2(maxFill - fBuf);
    sciNomFill = round2((doeLowFill + doeHighFill) / 2);
  }

  let doeLowPack = 0;
  let doeHighPack = 0;
  let sciNomPack = nomPack;
  let packWindowError: string | undefined;
  if (failHighPack > failLowPack) {
    const pSpan = failHighPack - failLowPack;
    const pBuf = Math.round(pSpan * 0.1);
    doeLowPack = failLowPack + pBuf;
    doeHighPack = failHighPack - pBuf;
    sciNomPack = Math.round((doeLowPack + doeHighPack) / 2);
  } else {
    doeLowPack = 0;
    doeHighPack = 0;
    sciNomPack = nomPack;
    if (!(failHighPack === failLowPack && failHighPack === 0)) {
      packWindowError = "Pack failure limits invalid: fail high must exceed fail low for DOE window.";
    }
  }

  let doeLowCool = 0;
  let doeHighCool = nomCool;
  let sciNomCool = nomCool;
  if (failLowCool > 0 && nomCool > failLowCool) {
    const cBuf = Math.max(nomCool * 0.1, 1.0);
    doeLowCool = round1(failLowCool + cBuf);
    doeHighCool = nomCool;
    sciNomCool = round1((doeLowCool + doeHighCool) / 2);
  } else {
    doeLowCool = 0;
    doeHighCool = nomCool;
    sciNomCool = nomCool;
  }

  let spreadPsi = 0;
  let percentOfNominal = 0;
  let tier: RobustnessTier = null;
  let messageHtml = "";
  if (sciNomPack > 0 && doeHighPack > 0) {
    spreadPsi = doeHighPack - doeLowPack;
    percentOfNominal = (spreadPsi / sciNomPack) * 100;
    if (percentOfNominal >= 15) tier = "robust";
    else if (percentOfNominal >= 10) tier = "marginal";
    else tier = "fragile";
    messageHtml = robustnessMessage(tier, spreadPsi, percentOfNominal);
  }

  const shiftFill =
    nomFill !== 0 && Math.abs(sciNomFill - nomFill) > nomFill * 0.02;
  const shiftPack =
    nomPack !== 0 && Math.abs(sciNomPack - nomPack) > nomPack * 0.02;
  const shiftCool = sciNomCool !== nomCool;

  return {
    doeLowMold,
    sciNomMold,
    doeHighMold,
    doeLowMelt,
    sciNomMelt,
    doeHighMelt,
    doeLowFill,
    sciNomFill,
    doeHighFill,
    doeLowPack,
    sciNomPack,
    doeHighPack,
    doeLowCool,
    sciNomCool,
    doeHighCool,
    robustness: { spreadPsi, percentOfNominal, tier, messageHtml },
    shiftFlags: { fill: shiftFill, pack: shiftPack, cool: shiftCool },
    packWindowError,
  };
}

/** Legacy-compatible CSV: factor rows + observed failure / notes columns. */
export function buildCosmeticDoeCsv(inputs: CosmeticDoeInputs, outputs: CosmeticDoeOutputs): string {
  const lines: string[] = [];
  lines.push("Factor,DOE Low (-1),DOE Nominal (0),DOE High (+1),Observed Failure,Operator Notes");
  const row = (
    name: string,
    low: number,
    nom: number,
    high: number,
    fail: string,
    notes: string,
  ) => {
    lines.push(
      [name, low, nom, high, escapeCsv(fail), escapeCsv(notes)].join(","),
    );
  };
  row("A Mold °F", outputs.doeLowMold, outputs.sciNomMold, outputs.doeHighMold, "", "");
  row("B Melt °F", outputs.doeLowMelt, outputs.sciNomMelt, outputs.doeHighMelt, "", "");
  row("C Fill in/sec", outputs.doeLowFill, outputs.sciNomFill, outputs.doeHighFill, "", "");
  row(
    "D Pack psi",
    outputs.doeLowPack,
    outputs.sciNomPack,
    outputs.doeHighPack,
    `${inputs.defectHighPack} / ${inputs.defectLowPack}`.trim(),
    `${inputs.notesHighPack} | ${inputs.notesLowPack}`.trim(),
  );
  row(
    "E Cool sec",
    outputs.doeLowCool,
    outputs.sciNomCool,
    outputs.doeHighCool,
    inputs.defectLowCool,
    inputs.notesLowCool,
  );
  return lines.join("\r\n");
}

function escapeCsv(s: string): string {
  if (s.includes(",") || s.includes('"') || s.includes("\n")) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}
