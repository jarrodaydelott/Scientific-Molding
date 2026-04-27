# Progress

| Area | Status |
|------|--------|
| Single HTML build | `npm run build` emits `dist/ScientificMolding.html` |
| JSON schema / migrate | v1 + legacy cosmetic root detection |
| File I/O | Open, Save, Save As + dirty + beforeunload |
| Start | Two-column header, machine import, REV A preset, snapshot |
| Studies | All tabs present; Cosmetic engine + CSV + SOP |
| Summary | Aggregation, DOE sub-table, conflict hints, trace fields |
| Tests | `cosmeticDoeV11` golden-style unit tests |

**Last verified build:** run locally after `npm install` with `npm run build` and `npm test`.

## Not yet in scope

- Autosave to `localStorage`
- PDF export beyond browser print
- Deep validation / Zod schemas
