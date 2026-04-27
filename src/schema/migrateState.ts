import { CURRENT_SCHEMA_VERSION } from "../types/project.js";
import type { AppProjectFile } from "../types/project.js";
import {
  createEmptyProjectFile,
  emptyCosmeticDoe,
  emptyMachineDatabase,
  emptyProjectSlice,
  emptyStudies,
  emptySummary,
} from "./defaults.js";
import { normalizeAppFile } from "./normalize.js";

function isRecord(x: unknown): x is Record<string, unknown> {
  return typeof x === "object" && x !== null && !Array.isArray(x);
}

/** Detect legacy standalone Cosmetic v1.1 JSON (no workbook schemaVersion). */
export function isLegacyCosmeticJsonRoot(data: unknown): boolean {
  if (!isRecord(data)) return false;
  if ("schemaVersion" in data) return false;
  return (
    typeof data.nomMold === "number" &&
    typeof data.failHighPack === "number" &&
    typeof data.failLowPack === "number"
  );
}

/** Merge legacy cosmetic keys into `studies.cosmeticDoe.inputs`. */
export function legacyCosmeticJsonToInputs(data: Record<string, unknown>): AppProjectFile["studies"]["cosmeticDoe"]["inputs"] {
  const num = (k: string, d = 0) => {
    const v = data[k];
    return typeof v === "number" && !Number.isNaN(v) ? v : d;
  };
  const str = (k: string) => {
    const v = data[k];
    return typeof v === "string" ? v : "";
  };
  return {
    nomMold: num("nomMold"),
    minMold: num("minMold"),
    maxMold: num("maxMold"),
    nomMelt: num("nomMelt"),
    minMelt: num("minMelt"),
    maxMelt: num("maxMelt"),
    nomFill: num("nomFill"),
    minFill: num("minFill"),
    maxFill: num("maxFill"),
    nomPack: num("nomPack"),
    failHighPack: num("failHighPack"),
    failLowPack: num("failLowPack"),
    defectHighPack: str("defectHighPack"),
    notesHighPack: str("notesHighPack"),
    defectLowPack: str("defectLowPack"),
    notesLowPack: str("notesLowPack"),
    nomCool: num("nomCool"),
    failLowCool: num("failLowCool"),
    defectLowCool: str("defectLowCool"),
    notesLowCool: str("notesLowCool"),
  };
}

/**
 * Normalize parsed JSON to current `AppProjectFile`.
 * - Bumps `schemaVersion` through known migrations.
 * - Returns `{ file, legacyCosmeticMerged }` when root was legacy cosmetic only.
 */
export function migrateState(raw: unknown): {
  file: AppProjectFile;
  legacyCosmeticMerged: boolean;
} {
  if (isLegacyCosmeticJsonRoot(raw)) {
    const base = createEmptyProjectFile();
    base.studies.cosmeticDoe = {
      ...emptyCosmeticDoe(),
      inputs: legacyCosmeticJsonToInputs(raw as Record<string, unknown>),
    };
    return { file: normalizeAppFile(base), legacyCosmeticMerged: true };
  }

  if (!isRecord(raw)) {
    throw new Error("Invalid project file: expected a JSON object.");
  }

  const version =
    typeof raw.schemaVersion === "number" && raw.schemaVersion >= 1
      ? Math.floor(raw.schemaVersion)
      : 0;

  if (version > CURRENT_SCHEMA_VERSION) {
    throw new Error(
      `This file requires schema v${version}. Please update the workbook app.`,
    );
  }

  let file: AppProjectFile;

  if (version === 0) {
    file = createEmptyProjectFile();
    if (isRecord(raw.project)) {
      file.project = { ...emptyProjectSlice(), ...raw.project } as AppProjectFile["project"];
    }
    if (isRecord(raw.machineDatabase)) {
      file.machineDatabase = {
        ...emptyMachineDatabase(),
        ...raw.machineDatabase,
      } as AppProjectFile["machineDatabase"];
    }
    if (isRecord(raw.studies)) {
      file.studies = { ...emptyStudies(), ...raw.studies } as AppProjectFile["studies"];
    }
    if (isRecord(raw.summary)) {
      file.summary = { ...emptySummary(), ...raw.summary } as AppProjectFile["summary"];
    }
  } else {
    file = raw as unknown as AppProjectFile;
  }

  if (file.schemaVersion < CURRENT_SCHEMA_VERSION) {
    for (let v = file.schemaVersion; v < CURRENT_SCHEMA_VERSION; v++) {
      file = migrateOneStep(file, v);
    }
  }

  file.schemaVersion = CURRENT_SCHEMA_VERSION;
  return { file: normalizeAppFile(file), legacyCosmeticMerged: false };
}

function migrateOneStep(file: AppProjectFile, fromVersion: number): AppProjectFile {
  if (fromVersion >= CURRENT_SCHEMA_VERSION) return file;
  // Placeholder for future migrations (e.g. v1 -> v2).
  const next = structuredClone(file);
  next.schemaVersion = fromVersion + 1;
  return next;
}
