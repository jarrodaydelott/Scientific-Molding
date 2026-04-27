import { el, numberInput, textarea } from "../forms.js";
import type { UiContext } from "../context.js";

export function renderCavityBalanceTab(root: HTMLElement, ctx: UiContext): void {
  const { store } = ctx;
  root.replaceChildren();
  const s = store.getState().studies.cavityBalance;
  const panel = el("section", "panel");
  const h = el("h2");
  h.textContent = "Cavity balance";
  panel.appendChild(h);
  const grid = el("div", "form-grid");
  const add = (label: string, node: HTMLElement) => {
    grid.appendChild(Object.assign(el("label"), { textContent: label }));
    grid.appendChild(node);
  };
  const patch = (fn: (x: typeof s) => void) => {
    store.patch((d) => fn(d.studies.cavityBalance));
  };
  add("Objective", textarea(s.objective, (v) => patch((x) => { x.objective = v; })));
  add("Equipment notes", textarea(s.equipmentNotes, (v) => patch((x) => { x.equipmentNotes = v; })));
  add("Natural vs thermal balance", textarea(s.naturalVsThermalNotes, (v) => patch((x) => { x.naturalVsThermalNotes = v; })));
  add("Cavity pressure or part weight / cavity", textarea(s.cavityPressureOrWeightNotes, (v) => patch((x) => { x.cavityPressureOrWeightNotes = v; })));
  add(
    "Fill time balance %",
    numberInput(s.fillTimeBalancePct, (v) => patch((x) => { x.fillTimeBalancePct = v; })),
  );
  add("Tip temperature log (target / tolerance)", textarea(s.tipTemperatureLog, (v) => patch((x) => { x.tipTemperatureLog = v; })));
  add("Conclusion", textarea(s.conclusion, (v) => patch((x) => { x.conclusion = v; })));
  add("Recommended parameters", textarea(s.recommendedParameters, (v) => patch((x) => { x.recommendedParameters = v; })));
  panel.appendChild(grid);
  root.appendChild(panel);
}
