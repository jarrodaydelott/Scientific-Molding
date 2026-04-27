# System patterns

## State

- Single in-memory **`AppProjectFile`** held by `AppStore` (`src/state/store.ts`).
- Mutations use **`store.patch(draft => void)`**; full reload uses **`store.replaceAll`** (Open).
- **Dirty** flag set on every patch; cleared on successful Save / Open / New.

## Schema

- **`schemaVersion`** at JSON root; **`migrateState()`** in `src/schema/migrateState.ts` normalizes unknown/partial files and bumps versions.
- **`normalizeAppFile()`** fills missing nested keys so UI never reads `undefined`.

## Tabs

- Registry: **`src/tabs/registry.ts`** exports `TAB_REGISTRY: { id, label, render }[]`.
- Add a study: create `src/ui/tabs/<name>Tab.ts` + `src/studies/<engine>.ts` (pure logic) + register one descriptor.

## File I/O

- **`src/io/fileIO.ts`** abstracts **File System Access** vs **download** / **`<input type=file>`**.
- JSON only for workbook save; legacy cosmetic standalone JSON merges on open.

## Styling

- Tokens and layout in **`src/theme.css`**. Print: hide `.no-print`; Summary content is print-friendly when that tab is active.
