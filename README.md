# Scientific Molding Workbook

Single-file **offline** workbook for scientific injection molding studies (Start → studies → Summary). UI targets **light mode**, medical / tight-tolerance traceability, and **versioned JSON** project files.

## Clone and build

```bash
git clone https://github.com/jarrodaydelott/Scientific-Molding.git
cd Scientific-Molding
npm install
npm run build
```

Open **`dist/ScientificMolding.html`** in Chrome or Edge (recommended) for full **File System Access** save/reopen. Other browsers fall back to download / legacy file picker.

## Development

Fast iteration without inlining the full HTML:

```bash
npm install
npm run dev
```

Then open `http://127.0.0.1:8000/` (or the URL esbuild prints). The dev server serves `dist/` with `dev-bundle.js` and `dev-bundle.css`.

## Tests

```bash
npm test
```

## Project layout

- `src/` — TypeScript modules: schema/migration, store, file I/O, Excel import, study engines (`studies/cosmeticDoeV11.ts`), UI tabs, theme.
- `scripts/build-single-html.mjs` — **esbuild** bundles `src/main.ts` (includes **SheetJS `xlsx`** from npm), inlines CSS + JS into **`dist/ScientificMolding.html`** (no CDN).
- `memory-bank/` — durable product/tech notes for humans and agents.

## Machine database

The canonical Aptyx workbook path is **local / OneDrive** (not in this repo). Use **Start → Import** to load any `.xlsx` or `.csv`; the **Aptyx REV A** preset maps expected columns. Re-import after editing a custom column map JSON.

## License

Dependencies include [SheetJS Community Edition](https://sheetjs.com/) (`xlsx` on npm). Retain upstream license terms when redistributing the bundled HTML.
