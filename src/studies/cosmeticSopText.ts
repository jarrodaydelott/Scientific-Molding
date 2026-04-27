/**
 * Operator SOP — Challenge Protocol (Cosmetic Window & DOE v1.1).
 * Wording follows the legacy tool structure (Phases 1–3B); revise centrally if SOP changes.
 */
export const COSMETIC_SOP_HTML = `
<p><strong>Purpose.</strong> Establish a coded cosmetic window (factors A–E) using observed failure limits, then generate −1 / 0 / +1 DOE levels for trials on engineered / filled resins.</p>
<p><strong>Phase 1 — Baseline.</strong> Run the press at documented scientific nominal mold temperature, melt temperature, fill rate, pack pressure, and cooling time. Stabilize cavity conditions before any challenges.</p>
<p><strong>Phase 2 — One-factor challenges.</strong> For each factor, move only that factor toward the observed cosmetic failure while holding others at nominal. Record the defect mode (pack high/low, cool low, etc.) and operator notes in the inputs table.</p>
<p><strong>Phase 3A — Pack window.</strong> Document high-pack and low-pack failure pressures and associated defects. These define factor D limits for DOE generation.</p>
<p><strong>Phase 3B — Cooling.</strong> Document lowest acceptable cool time before short-shot or eject issues (factor E). Note CT scan / dimensional sampling requirements per your validation plan.</p>
<p><strong>Action.</strong> Enter scientific nominal (0) and observed min/max (or failure limits), then click <em>Generate DOE Boundaries</em>. Export CSV for Minitab / plant systems as needed.</p>
`.trim();
