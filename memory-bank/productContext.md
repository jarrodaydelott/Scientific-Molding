# Product context

## Domain

Workflow aligns with common **scientific molding** progression (rheology → balance → gate behavior → pressure loss → cosmetic window → consolidation), informed by **Bozzelli / RJG** style thinking: decoupled molding, fill/pack/cool separation, alarm/window language on Summary.

## Aptyx machine database

Users import a machine master **.xlsx** or **.csv** (e.g. Machine database REV A). The app provides a **header preset** for known columns (`Machine_num`, `Barrel Volume_cm³`, `Clamp_Tonnage`, etc.) and optional **custom JSON column map** (re-import after edits).

## Cosmetic DOE v1.1

The **Cosmetic / DOE** tab implements the legacy **Cosmetic Window & DOE Limit Generator v1.1** rules as a **pure engine** (`computeCosmeticDoeV11`) plus SOP panel, CSV export, and migration of standalone legacy cosmetic JSON into `studies.cosmeticDoe`.
