/** Tab identifiers — extend registry when adding studies. */
export type TabId =
  | "start"
  | "viscosity"
  | "cavityBalance"
  | "gateFreeze"
  | "pressureDrop"
  | "cosmeticDoe"
  | "summary";

export const CURRENT_SCHEMA_VERSION = 1 as const;

/** Project header + shot fields (persist under `project.start`). */
export interface StartFields {
  partName: string;
  itemNumber: string;
  rev: string;
  customer: string;
  baseNumber: string;
  toolNumber: string;
  machineNumber: string;
  toolSize: string;
  machClamp: string;
  tonnage: number | null;
  sampleDate: string;
  personSampling: string;
  aptyxMaterialNumber: string;
  materialDescription: string;
  materialLotNumber: string;
  partWeightGr: number | null;
  runnerWeightGr: number | null;
  machineShotSizeCm3: number | null;
  meltDensityGPerCm3: number | null;
}

export interface ProjectSlice {
  name: string;
  start: StartFields;
  /** Frozen trace of selected machine row at apply time. */
  machineSnapshot: Record<string, unknown> | null;
}

export interface MachineDatabaseState {
  rows: Record<string, string>[];
  /** Stable join key value (e.g. Machine_num). */
  selectedKey: string | null;
  sourceFileName: string | null;
  /** Header row keys as detected; values are logical field ids for preset. */
  customColumnMap: Record<string, string> | null;
}

export interface ViscosityStudy {
  objective: string;
  equipmentNotes: string;
  fillSegmentsNotes: string;
  meltActualsNotes: string;
  shotSizeTransferNotes: string;
  shearSensitivityNotes: string;
  sensingNotes: string;
  dataNotes: string;
  conclusion: string;
  recommendedParameters: string;
}

export interface CavityBalanceStudy {
  objective: string;
  equipmentNotes: string;
  naturalVsThermalNotes: string;
  cavityPressureOrWeightNotes: string;
  fillTimeBalancePct: number | null;
  tipTemperatureLog: string;
  conclusion: string;
  recommendedParameters: string;
}

export interface GateFreezeStudy {
  objective: string;
  equipmentNotes: string;
  gateSealTimesNotes: string;
  cushionNotes: string;
  packContributionNotes: string;
  conclusion: string;
  recommendedHoldPressure: string;
  recommendedHoldTime: string;
}

export interface PressureDropStudy {
  objective: string;
  equipmentNotes: string;
  pathSegmentsNotes: string;
  limitingSegment: string;
  maxInCavityVsMachineNotes: string;
  conclusion: string;
  recommendedParameters: string;
}

/** Cosmetic DOE v1.1 inputs (mirrors legacy JSON). */
export interface CosmeticDoeInputs {
  nomMold: number;
  minMold: number;
  maxMold: number;
  nomMelt: number;
  minMelt: number;
  maxMelt: number;
  nomFill: number;
  minFill: number;
  maxFill: number;
  nomPack: number;
  failHighPack: number;
  failLowPack: number;
  defectHighPack: string;
  notesHighPack: string;
  defectLowPack: string;
  notesLowPack: string;
  nomCool: number;
  failLowCool: number;
  defectLowCool: string;
  notesLowCool: string;
}

export type RobustnessTier = "robust" | "marginal" | "fragile" | null;

export interface CosmeticDoeOutputs {
  doeLowMold: number;
  sciNomMold: number;
  doeHighMold: number;
  doeLowMelt: number;
  sciNomMelt: number;
  doeHighMelt: number;
  doeLowFill: number;
  sciNomFill: number;
  doeHighFill: number;
  doeLowPack: number;
  sciNomPack: number;
  doeHighPack: number;
  doeLowCool: number;
  sciNomCool: number;
  doeHighCool: number;
  robustness: {
    spreadPsi: number;
    percentOfNominal: number;
    tier: RobustnessTier;
    messageHtml: string;
  };
  shiftFlags: {
    fill: boolean;
    pack: boolean;
    cool: boolean;
  };
  packWindowError?: string;
}

export interface CosmeticDoeStudy {
  inputs: CosmeticDoeInputs;
  outputs: CosmeticDoeOutputs | null;
}

export interface StudiesState {
  viscosity: ViscosityStudy;
  cavityBalance: CavityBalanceStudy;
  gateFreeze: GateFreezeStudy;
  pressureDrop: PressureDropStudy;
  cosmeticDoe: CosmeticDoeStudy;
}

export interface SummaryState {
  /** Freeform consolidation / trace. */
  regulatoryNotes: string;
  changeControlId: string;
  iqOqPqRef: string;
  dryerNotes: string;
  moistureNotes: string;
  dimensionLslUsl: string;
  sampleN: number | null;
  cpkPpkNotes: string;
  coolingThermalNotes: string;
  manualConflictResolution: string;
}

export interface AppProjectFile {
  schemaVersion: number;
  project: ProjectSlice;
  machineDatabase: MachineDatabaseState;
  studies: StudiesState;
  summary: SummaryState;
}
