import type { AppStore } from "../state/store.js";

declare function showOpenFilePicker(options?: object): Promise<FileSystemFileHandle[]>;
declare function showSaveFilePicker(options?: object): Promise<FileSystemFileHandle>;

declare global {
  interface Window {
    showOpenFilePicker?: typeof showOpenFilePicker;
    showSaveFilePicker?: typeof showSaveFilePicker;
  }
}

const JSON_TYPES = [
  {
    description: "Scientific Molding project",
    accept: { "application/json": [".json"] },
  },
];

export function supportsOpenFilePicker(): boolean {
  return typeof window.showOpenFilePicker === "function";
}

export function supportsSaveFilePicker(): boolean {
  return typeof window.showSaveFilePicker === "function";
}

async function writeToHandle(handle: FileSystemFileHandle, text: string): Promise<void> {
  const writable = await handle.createWritable();
  await writable.write(text);
  await writable.close();
}

export async function openProjectJson(store: AppStore): Promise<void> {
  if (supportsOpenFilePicker()) {
    try {
      const [handle] = await window.showOpenFilePicker!({
        multiple: false,
        types: JSON_TYPES,
      });
      const file = await handle.getFile();
      const text = await file.text();
      const raw = JSON.parse(text) as unknown;
      const { legacyCosmeticMerged } = store.loadFromParsedJson(raw, {
        fileName: file.name,
        fileHandle: handle,
      });
      if (legacyCosmeticMerged) {
        alert(
          "Legacy Cosmetic v1.1 JSON was merged into this workbook under studies.cosmeticDoe.inputs. Save as a workbook .json to preserve.",
        );
      }
      return;
    } catch (e) {
      if ((e as Error).name === "AbortError") return;
      throw e;
    }
  }

  await new Promise<void>((resolve, reject) => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = ".json,application/json";
    input.onchange = async () => {
      const file = input.files?.[0];
      if (!file) {
        resolve();
        return;
      }
      try {
        const text = await file.text();
        const { legacyCosmeticMerged } = store.loadFromParsedJson(JSON.parse(text) as unknown, {
          fileName: file.name,
          fileHandle: null,
        });
        if (legacyCosmeticMerged) {
          alert(
            "Legacy Cosmetic v1.1 JSON was merged into this workbook under studies.cosmeticDoe.inputs. Save as a workbook .json to preserve.",
          );
        }
        resolve();
      } catch (err) {
        reject(err);
      }
    };
    input.oncancel = () => resolve();
    input.click();
  });
}

export async function saveProject(store: AppStore): Promise<void> {
  const text = store.serialize();
  const name =
    store.io.fileName ??
    `${sanitizeFileStem(store.getState().project.name)}.json`;

  if (supportsSaveFilePicker() && store.io.fileHandle) {
    try {
      await writeToHandle(store.io.fileHandle, text);
      store.markSaved({ fileName: name });
      return;
    } catch {
      /* fall through to Save As */
    }
  }

  if (supportsSaveFilePicker()) {
    try {
      const handle = await window.showSaveFilePicker!({
        suggestedName: name,
        types: JSON_TYPES,
      });
      await writeToHandle(handle, text);
      store.markSaved({ fileName: handle.name, fileHandle: handle });
      return;
    } catch (e) {
      if ((e as Error).name === "AbortError") return;
    }
  }

  downloadBlob(name, text, "application/json");
  store.markSaved({ fileName: name, fileHandle: null });
}

export async function saveProjectAs(store: AppStore): Promise<void> {
  const text = store.serialize();
  const suggested = `${sanitizeFileStem(store.getState().project.name)}.json`;

  if (supportsSaveFilePicker()) {
    try {
      const handle = await window.showSaveFilePicker!({
        suggestedName: suggested,
        types: JSON_TYPES,
      });
      await writeToHandle(handle, text);
      store.markSaved({ fileName: handle.name, fileHandle: handle });
      return;
    } catch (e) {
      if ((e as Error).name === "AbortError") return;
    }
  }

  downloadBlob(suggested, text, "application/json");
  store.markSaved({ fileName: suggested, fileHandle: null });
}

function downloadBlob(filename: string, text: string, mime: string): void {
  const blob = new Blob([text], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

function sanitizeFileStem(name: string): string {
  const t = name.trim() || "project";
  return t.replace(/[<>:"/\\|?*]+/g, "_").slice(0, 120);
}
