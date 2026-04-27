import { el, textarea } from "../forms.js";
import type { UiContext } from "../context.js";

export function renderGateFreezeTab(root: HTMLElement, ctx: UiContext): void {
  const { store } = ctx;
  root.replaceChildren();
  const s = store.getState().studies.gateFreeze;
  const panel = el("section", "panel");
  const h = el("h2");
  h.textContent = "Gate freeze";
  panel.appendChild(h);
  const grid = el("div", "form-grid");
  const add = (label: string, node: HTMLElement) => {
    grid.appendChild(Object.assign(el("label"), { textContent: label }));
    grid.appendChild(node);
  };
  const patch = (fn: (x: typeof s) => void) => {
    store.patch((d) => fn(d.studies.gateFreeze));
  };
  add("Objective", textarea(s.objective, (v) => patch((x) => { x.objective = v; })));
  add("Equipment notes", textarea(s.equipmentNotes, (v) => patch((x) => { x.equipmentNotes = v; })));
  add("Gate seal / time study", textarea(s.gateSealTimesNotes, (v) => patch((x) => { x.gateSealTimesNotes = v; })));
  add("Cushion", textarea(s.cushionNotes, (v) => patch((x) => { x.cushionNotes = v; })));
  add("Pack contribution", textarea(s.packContributionNotes, (v) => patch((x) => { x.packContributionNotes = v; })));
  add("Conclusion", textarea(s.conclusion, (v) => patch((x) => { x.conclusion = v; })));
  add("Recommended hold pressure", textarea(s.recommendedHoldPressure, (v) => patch((x) => { x.recommendedHoldPressure = v; })));
  add("Recommended hold time", textarea(s.recommendedHoldTime, (v) => patch((x) => { x.recommendedHoldTime = v; })));
  panel.appendChild(grid);
  root.appendChild(panel);
}
