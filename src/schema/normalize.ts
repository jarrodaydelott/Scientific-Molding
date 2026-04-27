import type { AppProjectFile } from "../types/project.js";
import {
  createEmptyProjectFile,
  emptyCosmeticDoe,
  emptyMachineDatabase,
  emptyProjectSlice,
  emptyStudies,
  emptySummary,
} from "./defaults.js";

/** Deep-merge loaded file with defaults so missing keys never break the UI. */
export function normalizeAppFile(f: AppProjectFile): AppProjectFile {
  const e = createEmptyProjectFile();
  const cosmetic = {
    ...emptyCosmeticDoe(),
    ...f.studies?.cosmeticDoe,
    inputs: { ...emptyCosmeticDoe().inputs, ...f.studies?.cosmeticDoe?.inputs },
  };
  return {
    schemaVersion: f.schemaVersion,
    project: {
      ...emptyProjectSlice(),
      ...f.project,
      start: { ...e.project.start, ...f.project?.start },
    },
    machineDatabase: {
      ...emptyMachineDatabase(),
      ...f.machineDatabase,
      rows: Array.isArray(f.machineDatabase?.rows) ? f.machineDatabase.rows : [],
    },
    studies: {
      viscosity: { ...e.studies.viscosity, ...f.studies?.viscosity },
      cavityBalance: { ...e.studies.cavityBalance, ...f.studies?.cavityBalance },
      gateFreeze: { ...e.studies.gateFreeze, ...f.studies?.gateFreeze },
      pressureDrop: { ...e.studies.pressureDrop, ...f.studies?.pressureDrop },
      cosmeticDoe: cosmetic,
    },
    summary: { ...emptySummary(), ...f.summary },
  };
}
