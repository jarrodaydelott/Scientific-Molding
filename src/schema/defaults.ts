import type {
  AppProjectFile,
  CosmeticDoeInputs,
  CosmeticDoeStudy,
  MachineDatabaseState,
  ProjectSlice,
  StartFields,
  StudiesState,
  SummaryState,
} from "../types/project.js";

export function emptyStartFields(): StartFields {
  return {
    partName: "",
    itemNumber: "",
    rev: "",
    customer: "",
    baseNumber: "",
    toolNumber: "",
    machineNumber: "",
    toolSize: "",
    machClamp: "",
    tonnage: null,
    sampleDate: "",
    personSampling: "",
    aptyxMaterialNumber: "",
    materialDescription: "",
    materialLotNumber: "",
    partWeightGr: null,
    runnerWeightGr: null,
    machineShotSizeCm3: null,
    meltDensityGPerCm3: null,
  };
}

export function emptyProjectSlice(): ProjectSlice {
  return {
    name: "Untitled project",
    start: emptyStartFields(),
    machineSnapshot: null,
  };
}

export function emptyMachineDatabase(): MachineDatabaseState {
  return {
    rows: [],
    selectedKey: null,
    sourceFileName: null,
    customColumnMap: null,
  };
}

function defaultCosmeticInputs(): CosmeticDoeInputs {
  return {
    nomMold: 0,
    minMold: 0,
    maxMold: 0,
    nomMelt: 0,
    minMelt: 0,
    maxMelt: 0,
    nomFill: 0,
    minFill: 0,
    maxFill: 0,
    nomPack: 0,
    failHighPack: 0,
    failLowPack: 0,
    defectHighPack: "",
    notesHighPack: "",
    defectLowPack: "",
    notesLowPack: "",
    nomCool: 0,
    failLowCool: 0,
    defectLowCool: "",
    notesLowCool: "",
  };
}

export function emptyCosmeticDoe(): CosmeticDoeStudy {
  return {
    inputs: defaultCosmeticInputs(),
    outputs: null,
  };
}

export function emptyStudies(): StudiesState {
  return {
    viscosity: {
      objective: "",
      equipmentNotes: "",
      fillSegmentsNotes: "",
      meltActualsNotes: "",
      shotSizeTransferNotes: "",
      shearSensitivityNotes: "",
      sensingNotes: "",
      dataNotes: "",
      conclusion: "",
      recommendedParameters: "",
    },
    cavityBalance: {
      objective: "",
      equipmentNotes: "",
      naturalVsThermalNotes: "",
      cavityPressureOrWeightNotes: "",
      fillTimeBalancePct: null,
      tipTemperatureLog: "",
      conclusion: "",
      recommendedParameters: "",
    },
    gateFreeze: {
      objective: "",
      equipmentNotes: "",
      gateSealTimesNotes: "",
      cushionNotes: "",
      packContributionNotes: "",
      conclusion: "",
      recommendedHoldPressure: "",
      recommendedHoldTime: "",
    },
    pressureDrop: {
      objective: "",
      equipmentNotes: "",
      pathSegmentsNotes: "",
      limitingSegment: "",
      maxInCavityVsMachineNotes: "",
      conclusion: "",
      recommendedParameters: "",
    },
    cosmeticDoe: emptyCosmeticDoe(),
  };
}

export function emptySummary(): SummaryState {
  return {
    regulatoryNotes: "",
    changeControlId: "",
    iqOqPqRef: "",
    dryerNotes: "",
    moistureNotes: "",
    dimensionLslUsl: "",
    sampleN: null,
    cpkPpkNotes: "",
    coolingThermalNotes: "",
    manualConflictResolution: "",
  };
}

export function createEmptyProjectFile(): AppProjectFile {
  return {
    schemaVersion: 1,
    project: emptyProjectSlice(),
    machineDatabase: emptyMachineDatabase(),
    studies: emptyStudies(),
    summary: emptySummary(),
  };
}
