# Project brief

## Product

**Scientific Molding Workbook** — a browser-based workbook for medical / tight-tolerance injection molding. Deliverable is a **single self-contained HTML** file (no CDN) that runs offline and includes Excel/CSV parsing for the machine database.

## Users

Process engineers and technicians capturing scientific molding studies (viscosity, cavity balance, gate freeze, pressure drop, cosmetic DOE) and consolidating recommendations on a **Summary** sheet suitable for print / PDF.

## Constraints

- One bundled **`dist/ScientificMolding.html`** from `npm run build`.
- **Versioned JSON** project persistence with Open / Save / Save As and unsaved-change protection.
- **Light mode** UI with manufacturing clarity.
