import { el, textarea } from "../forms.js";
import type { UiContext } from "../context.js";

export function renderViscosityTab(root: HTMLElement, ctx: UiContext): void {
  const { store } = ctx;
  root.replaceChildren();
  const s = store.getState().studies.viscosity;
  const panel = el("section", "panel");
  const h = el("h2");
  h.textContent = "Viscosity & linearity";
  panel.appendChild(h);
  const grid = el("div", "form-grid");
  const add = (label: string, node: HTMLElement) => {
    const l = el("label");
    l.textContent = label;
    grid.appendChild(l);
    grid.appendChild(node);
  };
  const patch = (fn: (x: typeof s) => void) => {
    store.patch((d) => fn(d.studies.viscosity));
  };
  add("Objective", textarea(s.objective, (v) => patch((x) => { x.objective = v; })));
  add("Equipment notes", textarea(s.equipmentNotes, (v) => patch((x) => { x.equipmentNotes = v; })));
  add("Fill-only segments / velocity steps", textarea(s.fillSegmentsNotes, (v) => patch((x) => { x.fillSegmentsNotes = v; })));
  add("Melt actuals (vs barrel setpoints)", textarea(s.meltActualsNotes, (v) => patch((x) => { x.meltActualsNotes = v; })));
  add("Shot size / transfer position", textarea(s.shotSizeTransferNotes, (v) => patch((x) => { x.shotSizeTransferNotes = v; })));
  add("Shear sensitivity notes", textarea(s.shearSensitivityNotes, (v) => patch((x) => { x.shearSensitivityNotes = v; })));
  add("Hydraulic vs in-cavity sensing", textarea(s.sensingNotes, (v) => patch((x) => { x.sensingNotes = v; })));
  add("Data / observations", textarea(s.dataNotes, (v) => patch((x) => { x.dataNotes = v; })));
  add("Conclusion", textarea(s.conclusion, (v) => patch((x) => { x.conclusion = v; })));
  add("Recommended parameters", textarea(s.recommendedParameters, (v) => patch((x) => { x.recommendedParameters = v; })));
  panel.appendChild(grid);
  root.appendChild(panel);
}
