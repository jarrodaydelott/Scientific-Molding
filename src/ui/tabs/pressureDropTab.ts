import { el, textarea } from "../forms.js";
import type { UiContext } from "../context.js";

export function renderPressureDropTab(root: HTMLElement, ctx: UiContext): void {
  const { store } = ctx;
  root.replaceChildren();
  const s = store.getState().studies.pressureDrop;
  const panel = el("section", "panel");
  const h = el("h2");
  h.textContent = "Pressure drop";
  panel.appendChild(h);
  const grid = el("div", "form-grid");
  const add = (label: string, node: HTMLElement) => {
    grid.appendChild(Object.assign(el("label"), { textContent: label }));
    grid.appendChild(node);
  };
  const patch = (fn: (x: typeof s) => void) => {
    store.patch((d) => fn(d.studies.pressureDrop));
  };
  add("Objective", textarea(s.objective, (v) => patch((x) => { x.objective = v; })));
  add("Equipment notes", textarea(s.equipmentNotes, (v) => patch((x) => { x.equipmentNotes = v; })));
  add("Flow path segments (nozzle / sprue / runner / gate)", textarea(s.pathSegmentsNotes, (v) => patch((x) => { x.pathSegmentsNotes = v; })));
  add("Limiting segment", textarea(s.limitingSegment, (v) => patch((x) => { x.limitingSegment = v; })));
  add("Max in-cavity vs machine pressure", textarea(s.maxInCavityVsMachineNotes, (v) => patch((x) => { x.maxInCavityVsMachineNotes = v; })));
  add("Conclusion", textarea(s.conclusion, (v) => patch((x) => { x.conclusion = v; })));
  add("Recommended parameters", textarea(s.recommendedParameters, (v) => patch((x) => { x.recommendedParameters = v; })));
  panel.appendChild(grid);
  root.appendChild(panel);
}
