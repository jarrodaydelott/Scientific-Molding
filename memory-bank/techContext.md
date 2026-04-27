# Tech context

## Tooling

- **TypeScript** (no emit for dev; esbuild transpiles in build).
- **esbuild** bundles `src/main.ts` for the browser (`format: iife`, `platform: browser`).
- **Vitest** for unit tests (`npm test`).
- **SheetJS** community build via npm package **`xlsx`**, imported from `src/import/excelImport.ts` (bundled into the single HTML).

## Build

- **`npm run build`** → `node scripts/build-single-html.mjs` → **`dist/ScientificMolding.html`** with inlined `<style>` + `<script>`.
- **`npm run dev`** → esbuild watch + `servedir=dist` + `dist/index.html` referencing `dev-bundle.js` / `dev-bundle.css`.

## Quirks

- Inline `</style>` inside CSS text must be escaped in HTML builders (handled in `build-single-html.mjs`).
- Safari/Firefox may lack `showSaveFilePicker`; download fallback is expected.
