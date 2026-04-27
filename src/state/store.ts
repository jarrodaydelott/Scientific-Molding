import type { AppProjectFile, TabId } from "../types/project.js";
import { createEmptyProjectFile } from "../schema/defaults.js";
import { migrateState } from "../schema/migrateState.js";

export type Listener = () => void;

export interface FileIoBinding {
  fileName: string | null;
  /** Writable handle when user picked a file (Chromium). */
  fileHandle: FileSystemFileHandle | null;
}

export class AppStore {
  private data: AppProjectFile;
  private dirty = false;
  private listeners = new Set<Listener>();
  activeTab: TabId = "start";
  io: FileIoBinding = { fileName: null, fileHandle: null };

  constructor() {
    this.data = createEmptyProjectFile();
  }

  subscribe(fn: Listener): () => void {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  private emit(): void {
    for (const fn of this.listeners) fn();
  }

  getState(): AppProjectFile {
    return this.data;
  }

  isDirty(): boolean {
    return this.dirty;
  }

  setActiveTab(tab: TabId): void {
    this.activeTab = tab;
    this.emit();
  }

  patch(mutator: (draft: AppProjectFile) => void): void {
    mutator(this.data);
    this.dirty = true;
    this.emit();
  }

  replaceAll(next: AppProjectFile, options?: { clean?: boolean; io?: Partial<FileIoBinding> }): void {
    this.data = next;
    if (options?.io) {
      const nextIo = { ...this.io };
      if (options.io.fileName !== undefined) nextIo.fileName = options.io.fileName;
      if (options.io.fileHandle !== undefined) nextIo.fileHandle = options.io.fileHandle;
      this.io = nextIo;
    }
    if (options?.clean) {
      this.dirty = false;
    } else {
      this.dirty = true;
    }
    this.emit();
  }

  loadFromParsedJson(raw: unknown, io?: Partial<FileIoBinding>): { legacyCosmeticMerged: boolean } {
    const { file, legacyCosmeticMerged } = migrateState(raw);
    this.replaceAll(file, {
      clean: true,
      io: {
        fileName: io?.fileName,
        fileHandle: io?.fileHandle,
      },
    });
    return { legacyCosmeticMerged };
  }

  newProject(): void {
    this.data = createEmptyProjectFile();
    this.io = { fileName: null, fileHandle: null };
    this.dirty = false;
    this.activeTab = "start";
    this.emit();
  }

  markSaved(io?: Partial<FileIoBinding>): void {
    this.dirty = false;
    if (io) this.io = { ...this.io, ...io };
    this.emit();
  }

  serialize(): string {
    return JSON.stringify(this.data, null, 2);
  }
}
